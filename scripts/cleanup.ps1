<#
.SYNOPSIS
  Free disk space after an iteration: preview stills, temp frames and throwaway renders.

.DESCRIPTION
  Lists what would be deleted and how much space it frees. Nothing is deleted without -Apply,
  and deleted files skip the Recycle Bin (it would not free space).

  Every iteration: HyperFrames preview stills (.hyperframes\artifacts\snapshots, .hyperframes\thumb-out)
  in the drop's projects, and every _temp\ and no-audio\ folder under renders\<brand>\<drop>.
  -Final (once the video is approved): also every iteration-N folder except the latest, and choices\.

  Never touched: raw\, media\, refs\, sfx\, project source, library\, the latest iteration's deliverables.

.EXAMPLE
  .\scripts\cleanup.ps1 -Path videos\pyro\2026-11-04-aventador-geisha
  .\scripts\cleanup.ps1 -Path videos\pyro\2026-11-04-aventador-geisha -Apply
  .\scripts\cleanup.ps1 -Path videos\pyro\2026-11-04-aventador-geisha -Final -Apply
#>
param(
  [Parameter(Mandatory)][string]$Path,
  [switch]$Final,
  [switch]$Apply
)

. (Join-Path $PSScriptRoot "_common.ps1")

$dropDir = Resolve-DropPath $Path
$dropName = Split-Path $dropDir -Leaf
$brandId = Split-Path (Split-Path $dropDir -Parent) -Leaf
$rendersRoot = Join-Path $RepoRoot "renders"
$renderDir = Join-Path $rendersRoot "$brandId\$dropName"

$targets = [Collections.Generic.List[string]]::new()

foreach ($project in Get-ChildItem $dropDir -Directory) {
  foreach ($sub in ".hyperframes\artifacts\snapshots", ".hyperframes\thumb-out") {
    $dir = Join-Path $project.FullName $sub
    if (Test-Path $dir) { $targets.Add($dir) }
  }
}

if (Test-Path $renderDir) {
  Get-ChildItem $renderDir -Directory -Recurse |
    Where-Object { $_.Name -in "_temp", "no-audio" } |
    ForEach-Object { $targets.Add($_.FullName) }

  if ($Final) {
    $iterations = @(Get-ChildItem $renderDir -Directory |
      Where-Object { $_.Name -match '^iteration-(\d+)$' } |
      Sort-Object { [int]($_.Name -replace '^iteration-', '') })
    if ($iterations.Count -gt 1) {
      $iterations[0..($iterations.Count - 2)] | ForEach-Object { $targets.Add($_.FullName) }
    }
    $choices = Join-Path $renderDir "choices"
    if (Test-Path $choices) { $targets.Add($choices) }
  }
}

# Drop nested targets already covered by a parent target, and re-check every path stays inside the repo areas.
$unique = @($targets | Sort-Object -Unique | Where-Object {
  $candidate = $_
  -not ($targets | Where-Object { $_ -ne $candidate -and $candidate.StartsWith("$_\", [StringComparison]::OrdinalIgnoreCase) })
})
foreach ($t in $unique) {
  if ($t.StartsWith($dropDir, [StringComparison]::OrdinalIgnoreCase)) { [void](Assert-UnderPath $t $dropDir) }
  else { [void](Assert-UnderPath $t $renderDir) }
}

if (-not $unique.Count) {
  Write-Host "Nothing to clean in $dropName."
  return
}

$total = 0L
foreach ($t in $unique) {
  # An empty folder gives Measure-Object no input, and its result then has no Sum (an error under strict mode).
  $files = @(Get-ChildItem $t -File -Recurse -Force -ErrorAction Stop)
  $bytes = if ($files.Count) { ($files | Measure-Object Length -Sum).Sum } else { 0L }
  $total += $bytes
  Write-Host ("{0,9:N1} MB  {1}" -f ($bytes / 1MB), $t.Substring($RepoRoot.Length + 1))
}
Write-Host ("{0,9:N1} MB  total" -f ($total / 1MB))

if (-not $Apply) {
  Write-Host "Dry run: nothing deleted. Add -Apply to delete these."
  return
}

foreach ($t in $unique) { Remove-Item -LiteralPath $t -Recurse -Force -ErrorAction Stop }
Write-Host ("Deleted {0} folder(s), freed {1:N1} MB." -f $unique.Count, ($total / 1MB))
