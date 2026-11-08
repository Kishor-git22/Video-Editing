<#
.SYNOPSIS
  Start a new FiveM drop: copies the chosen templates into videos/<brand>/<date>-<slug>/ with the brand applied.

.EXAMPLE
  .\scripts\new-video.ps1 -Brand pyro -Slug lambo-sto
  .\scripts\new-video.ps1 -Brand kickstore -Slug police-mlo -Formats showcase,thumbnail
#>
param(
  [Parameter(Mandatory)][string]$Brand,
  [Parameter(Mandatory)][string]$Slug,
  [ValidateSet("showcase", "short", "thumbnail")]
  [string[]]$Formats = @("showcase", "short", "thumbnail")
)

. (Join-Path $PSScriptRoot "_common.ps1")

Assert-Slug $Slug "Slug"
$brandInfo = Get-Brand $Brand

$videosRoot = Join-Path $RepoRoot "videos"
$dropDir = Assert-UnderPath (Join-Path $videosRoot "$Brand\$(Get-Date -Format 'yyyy-MM-dd')-$Slug") $videosRoot
if (Test-Path $dropDir) { throw "'$dropDir' already exists; pick another slug." }

foreach ($format in $Formats) {
  Copy-Template $format $brandInfo (Join-Path $dropDir $format)
}

New-Item -ItemType Directory -Force (Join-Path $dropDir "raw\music") | Out-Null
$brief = [IO.File]::ReadAllText((Join-Path $RepoRoot "templates\brief.md"))
$brief = $brief.Replace("{{slug}}", $Slug).Replace("{{brand}}", $brandInfo.name).Replace("{{date}}", (Get-Date -Format 'yyyy-MM-dd'))
[IO.File]::WriteAllText((Join-Path $dropDir "brief.md"), $brief)

Write-Host "Created $dropDir"
if (Test-Path (Join-Path $RepoRoot "renders\$Brand\bumpers\endscreen.mp4") -PathType Leaf) {
  Write-Host "End screen (generic, any video): renders\$Brand\bumpers\endscreen.mp4. Use it as the last shot; -WithBumpers still appends the older bumpers\outro.mp4."
} else {
  Write-Host "End screen: none rendered for $Brand yet (renders\$Brand\bumpers\endscreen.mp4 is missing)."
}
Write-Host "Next (see docs\PIPELINE.md):"
Write-Host "  1. Put Rockstar Editor clips and screenshots in raw\, licensed music in raw\music\"
Write-Host "  2. Fill in brief.md"
Write-Host "  3. Prepare the footage: .\scripts\ingest.ps1 -Path $dropDir"
Write-Host "  4. Ask Claude to edit it (shot list in EDIT.md), then preview: cd <format>; npm run dev"
Write-Host "  5. Render: .\scripts\render.ps1 -Path $dropDir -WithBumpers"
Write-Host "  6. Check:  .\scripts\qc.ps1 -Path renders\$Brand\$(Split-Path $dropDir -Leaf)"
