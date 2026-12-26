Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

$script:RepoRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$script:SlugPattern = '^[a-z0-9]+(-[a-z0-9]+)*$'
$script:TemplateMap = [ordered]@{
  showcase  = "showcase-16x9"
  short     = "short-9x16"
  explainer = "explainer-vox-9x16"
  thumbnail = "thumbnail"
  intro     = "intro-bumper"
  outro     = "outro-bumper"
}
$script:CopyExclude = @("node_modules", ".hyperframes", "renders")
$script:TemplateLogo = "logo.png"
$script:FootageSelectors = @("#footage", "#shot")
$script:VideosRoot = Join-Path $script:RepoRoot "videos"

function Assert-Slug([string]$Value, [string]$Name) {
  if ($Value.Length -gt 60 -or $Value -notmatch $script:SlugPattern) {
    throw "$Name '$Value' is invalid: use lowercase letters, digits and single dashes (max 60 chars)."
  }
}

function Assert-UnderPath([string]$Path, [string]$Parent) {
  $full = [IO.Path]::GetFullPath($Path)
  $base = [IO.Path]::GetFullPath($Parent).TrimEnd('\') + '\'
  if (-not $full.StartsWith($base, [StringComparison]::OrdinalIgnoreCase)) {
    throw "Refusing to use '$full': it is outside '$base'."
  }
  return $full
}

function Get-Brand([string]$Id) {
  Assert-Slug $Id "Brand"
  $dir = Join-Path $script:RepoRoot "brands\$Id"
  if (-not (Test-Path (Join-Path $dir "brand.json"))) {
    $known = (Get-ChildItem (Join-Path $script:RepoRoot "brands") -Directory).Name -join ", "
    throw "Unknown brand '$Id'. Known brands: $known"
  }
  $brand = Get-Content (Join-Path $dir "brand.json") -Raw | ConvertFrom-Json
  $brand | Add-Member -NotePropertyName Dir -NotePropertyValue $dir
  $brand | Add-Member -NotePropertyName LogoFile -NotePropertyValue (Resolve-BrandLogo $brand $dir)
  return $brand
}

function Resolve-BrandLogo($Brand, [string]$Dir) {
  # brand.json "logo" wins; otherwise logo.png, then logo.svg, so a new logo can just be dropped in.
  $candidates = if ($Brand.PSObject.Properties["logo"]) { @([string]$Brand.logo) } else { @("logo.png", "logo.svg") }
  foreach ($name in $candidates) {
    if ($name -notmatch '^[a-z0-9]+([_-][a-z0-9]+)*\.(png|svg)$') {
      throw "Brand '$($Brand.id)' logo '$name' is invalid: use a plain .png or .svg file name."
    }
    $path = Assert-UnderPath (Join-Path $Dir $name) $Dir
    if (Test-Path $path -PathType Leaf) { return $name }
  }
  throw "Brand '$($Brand.id)' has no logo file ($($candidates -join ' or ')) in $Dir."
}

function ConvertTo-AttrJsonString([string]$Value) {
  # JSON-escape, then HTML-escape so the value is safe inside a single-quoted attribute.
  $json = ConvertTo-Json $Value -Compress
  return $json.Replace("&", "&amp;").Replace("<", "&lt;").Replace(">", "&gt;").Replace("'", "&#39;")
}

function Set-HostValue([string]$Html, [string]$Key, [string]$Value) {
  $pattern = '"' + [regex]::Escape($Key) + '":"(?:[^"\\]|\\.)*"'
  $replacement = '"' + $Key + '":' + (ConvertTo-AttrJsonString $Value)
  return [regex]::Replace($Html, $pattern, { param($m) $replacement })
}

function Copy-Template([string]$TemplateKey, $Brand, [string]$Dest) {
  $tplDir = Join-Path $script:RepoRoot ("templates\" + $script:TemplateMap[$TemplateKey])
  if (Test-Path $Dest) { throw "'$Dest' already exists; pick another slug." }
  New-Item -ItemType Directory -Force $Dest | Out-Null

  Get-ChildItem $tplDir -Force | Where-Object { $script:CopyExclude -notcontains $_.Name } |
    ForEach-Object { Copy-Item $_.FullName (Join-Path $Dest $_.Name) -Recurse -Force }

  # The template ships the default brand's files; clear them so another brand's drop has no stray logo.
  $brandAssets = Join-Path $Dest "assets\brand"
  if (Test-Path $brandAssets) { Remove-Item $brandAssets -Recurse -Force }
  New-Item -ItemType Directory -Force $brandAssets | Out-Null
  Get-ChildItem $Brand.Dir -File | ForEach-Object { Copy-Item $_.FullName $brandAssets -Force }

  $indexPath = Join-Path $Dest "index.html"
  $html = [IO.File]::ReadAllText($indexPath)
  $tokenBlock = '(?s)(<style id="brand-tokens">\r?\n).*?(</style>)'
  if (-not [regex]::IsMatch($html, $tokenBlock)) { throw "Template '$TemplateKey' has no <style id=""brand-tokens""> block." }
  $brandCss = [IO.File]::ReadAllText((Join-Path $Brand.Dir "brand.css"))
  $html = [regex]::Replace($html, $tokenBlock, { param($m) $m.Groups[1].Value + $brandCss + "    " + $m.Groups[2].Value }, 1)
  $html = Set-HostValue $html "handle" $Brand.handle
  $html = Set-HostValue $html "storeUrl" $Brand.storeUrl
  $html = Set-HostValue $html "wordmark" $Brand.wordmark
  [IO.File]::WriteAllText($indexPath, $html)

  if ($Brand.LogoFile -ne $script:TemplateLogo) {
    Get-ChildItem $Dest -Recurse -Filter *.html | ForEach-Object {
      $text = [IO.File]::ReadAllText($_.FullName)
      if ($text.Contains("assets/brand/$($script:TemplateLogo)")) {
        [IO.File]::WriteAllText($_.FullName, $text.Replace("assets/brand/$($script:TemplateLogo)", "assets/brand/$($Brand.LogoFile)"))
      }
    }
  }

  $metaPath = Join-Path $Dest "meta.json"
  $meta = Get-Content $metaPath -Raw | ConvertFrom-Json
  $meta.id = "$($Brand.id)-$TemplateKey"
  $meta.name = Split-Path (Split-Path $Dest -Parent) -Leaf
  $meta | ConvertTo-Json | Set-Content $metaPath -Encoding utf8

  Set-BrandLook $Dest $Brand
}

function Set-BrandLook([string]$ProjectDir, $Brand, [string[]]$Selectors = $script:FootageSelectors) {
  # Grades go through the HyperFrames CLI (it validates the payload), never hand-written attributes.
  $look = Join-Path $Brand.Dir "look.json"
  if (-not (Test-Path $look -PathType Leaf)) { return }
  $html = [IO.File]::ReadAllText((Join-Path $ProjectDir "index.html"))
  $pin = Get-HyperframesPin $ProjectDir
  foreach ($selector in $Selectors) {
    if ($selector -notmatch '^#[a-z][a-z0-9-]*$') { throw "Selector '$selector' must be a plain #id." }
    if (-not $html.Contains('id="' + $selector.Substring(1) + '"')) { continue }
    Push-Location $ProjectDir
    try {
      Invoke-Native { npx --yes $pin media-treatment --project . --file index.html --selector $selector --grading $look --apply --json | Out-Null } "Applying the $($Brand.id) look to $selector"
    } finally { Pop-Location }
  }
}

function Resolve-DropPath([string]$Path) {
  # A drop is exactly videos\<brand>\<drop>; anything else is refused.
  if (-not (Test-Path $Path -PathType Container)) { throw "'$Path' is not a folder." }
  $full = Assert-UnderPath (Resolve-Path $Path).Path $script:VideosRoot
  $brandDir = Split-Path $full -Parent
  if ([IO.Path]::GetFullPath((Split-Path $brandDir -Parent)) -ne [IO.Path]::GetFullPath($script:VideosRoot)) {
    throw "'$full' is not a drop folder (expected videos\<brand>\<drop>)."
  }
  return $full.TrimEnd('\')
}

function Get-HyperframesPin([string]$ProjectDir) {
  $pkg = Get-Content (Join-Path $ProjectDir "package.json") -Raw | ConvertFrom-Json
  if ($pkg.scripts.render -match 'hyperframes@([0-9.]+)') { return "hyperframes@$($Matches[1])" }
  return "hyperframes"
}

function Invoke-Native([scriptblock]$Block, [string]$What) {
  # Native tools log progress to stderr; under "Stop" PowerShell 5.1 would treat that as fatal.
  # Failure is decided by the exit code instead.
  $previous = $ErrorActionPreference
  $ErrorActionPreference = "Continue"
  try { & $Block } finally { $ErrorActionPreference = $previous }
  if ($LASTEXITCODE -ne 0) { throw "$What failed (exit $LASTEXITCODE)." }
}

function Assert-Tool([string]$Name) {
  if (-not (Get-Command $Name -ErrorAction SilentlyContinue)) {
    throw "'$Name' is not on PATH. Install FFmpeg (winget install Gyan.FFmpeg) and open a new terminal."
  }
}
