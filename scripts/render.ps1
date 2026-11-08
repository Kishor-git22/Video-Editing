<#
.SYNOPSIS
  Render a drop (showcase MP4, short MP4, thumbnail PNG) or a brand's intro/outro bumpers into renders/.

.EXAMPLE
  .\scripts\render.ps1 -Path videos\pyro\2026-11-04-lambo-sto
  .\scripts\render.ps1 -Path videos\pyro\2026-11-04-lambo-sto -WithBumpers
  .\scripts\render.ps1 -Bumpers -Brand pyro
#>
[CmdletBinding(DefaultParameterSetName = "Drop")]
param(
  [Parameter(Mandatory, ParameterSetName = "Drop")][string]$Path,
  [Parameter(ParameterSetName = "Drop")][switch]$WithBumpers,
  [Parameter(Mandatory, ParameterSetName = "Bumpers")][switch]$Bumpers,
  [Parameter(Mandatory, ParameterSetName = "Bumpers")][string]$Brand,
  [ValidateSet("draft", "looks", "delivery")][string]$Quality = "delivery"
)

. (Join-Path $PSScriptRoot "_common.ps1")
Assert-Tool "ffmpeg"
Assert-Tool "ffprobe"

$videosRoot = Join-Path $RepoRoot "videos"
$rendersRoot = Join-Path $RepoRoot "renders"

function Invoke-Render([string]$ProjectDir, [string]$OutFile) {
  New-Item -ItemType Directory -Force (Split-Path $OutFile -Parent) | Out-Null
  $pin = Get-HyperframesPin $ProjectDir
  Push-Location $ProjectDir
  try {
    Invoke-Native { npx --yes $pin render --output $OutFile --quality $Quality } "Render of $ProjectDir"
  } finally { Pop-Location }
}

function Invoke-Thumbnail([string]$ProjectDir, [string]$OutFile) {
  $tmp = Join-Path $ProjectDir ".hyperframes\thumb-out"
  if (Test-Path $tmp) { Remove-Item $tmp -Recurse -Force }
  $pin = Get-HyperframesPin $ProjectDir
  Push-Location $ProjectDir
  try {
    Invoke-Native { npx --yes $pin snapshot --at 0 --no-end --keep --output $tmp } "Thumbnail snapshot of $ProjectDir"
  } finally { Pop-Location }
  New-Item -ItemType Directory -Force (Split-Path $OutFile -Parent) | Out-Null
  $frame = Join-Path $tmp "at-0s.png"
  Invoke-Native { ffmpeg -hide_banner -loglevel error -y -i $frame -vf "scale=1280:720:flags=lanczos" $OutFile } "Resizing the thumbnail"
  if ((Get-Item $OutFile).Length -gt 2MB) { Write-Warning "$OutFile is over YouTube's 2 MB thumbnail limit." }
}

function Test-HasAudio([string]$File) {
  $streams = ffprobe -v error -select_streams a -show_entries stream=index -of csv=p=0 $File
  return [bool]$streams
}

function Get-Duration([string]$File) {
  $value = ffprobe -v error -show_entries format=duration -of csv=p=0 $File
  return [double]::Parse($value, [Globalization.CultureInfo]::InvariantCulture)
}

function Join-WithBumpers([string]$Intro, [string]$Main, [string]$Outro, [string]$OutFile) {
  # Silent clips get a generated silent track of the same length so all three concat cleanly.
  $inputs = @($Intro, $Main, $Outro)
  $ffArgs = @("-hide_banner", "-loglevel", "error", "-y")
  foreach ($f in $inputs) { $ffArgs += @("-i", $f) }
  $filters = @()
  $pairs = ""
  for ($i = 0; $i -lt 3; $i++) {
    $filters += "[${i}:v]scale=1920:1080,fps=30,format=yuv420p,setsar=1[v$i]"
    if (Test-HasAudio $inputs[$i]) {
      $filters += "[${i}:a]aresample=48000,aformat=channel_layouts=stereo[a$i]"
    } else {
      $seconds = (Get-Duration $inputs[$i]).ToString([Globalization.CultureInfo]::InvariantCulture)
      $filters += "anullsrc=r=48000:cl=stereo,atrim=duration=$seconds[a$i]"
    }
    $pairs += "[v$i][a$i]"
  }
  $filters += "${pairs}concat=n=3:v=1:a=1[v][a]"
  $ffArgs += @("-filter_complex", ($filters -join ";"), "-map", "[v]", "-map", "[a]",
    "-c:v", "libx264", "-crf", "16", "-preset", "slow", "-c:a", "aac", "-b:a", "192k", $OutFile)
  Invoke-Native { ffmpeg @ffArgs } "Joining bumpers"
}

if ($PSCmdlet.ParameterSetName -eq "Bumpers") {
  $brandInfo = Get-Brand $Brand
  $bumperDir = Assert-UnderPath (Join-Path $videosRoot "$Brand\_bumpers") $videosRoot
  foreach ($kind in "intro", "outro") {
    $dir = Join-Path $bumperDir $kind
    if (-not (Test-Path $dir)) { Copy-Template $kind $brandInfo $dir }
    Invoke-Render $dir (Join-Path $rendersRoot "$Brand\bumpers\$kind.mp4")
  }
  Write-Host "Bumpers rendered to renders\$Brand\bumpers\"
  return
}

$dropDir = Assert-UnderPath (Resolve-Path $Path).Path $videosRoot
$brandId = Split-Path (Split-Path $dropDir -Parent) -Leaf
$dropName = Split-Path $dropDir -Leaf
$outDir = Join-Path $rendersRoot "$brandId\$dropName"

$showcase = Join-Path $dropDir "showcase"
if (Test-Path $showcase) {
  $main = Join-Path $outDir "showcase.mp4"
  Invoke-Render $showcase $main
  if ($WithBumpers) {
    $intro = Join-Path $rendersRoot "$brandId\bumpers\intro.mp4"
    # The generic end screen replaces the old outro, which names a handle. Brands without one yet keep their outro.
    $outro = Join-Path $rendersRoot "$brandId\bumpers\endscreen.mp4"
    if (-not (Test-Path $outro)) { $outro = Join-Path $rendersRoot "$brandId\bumpers\outro.mp4" }
    if (-not ((Test-Path $intro) -and (Test-Path $outro))) {
      throw "Bumpers for '$brandId' are missing. Run: .\scripts\render.ps1 -Bumpers -Brand $brandId"
    }
    Join-WithBumpers $intro $main $outro (Join-Path $outDir "showcase-full.mp4")
  }
}

$short = Join-Path $dropDir "short"
if (Test-Path $short) { Invoke-Render $short (Join-Path $outDir "short.mp4") }

$thumb = Join-Path $dropDir "thumbnail"
if (Test-Path $thumb) { Invoke-Thumbnail $thumb (Join-Path $outDir "thumbnail.png") }

Write-Host "Done: $outDir"
