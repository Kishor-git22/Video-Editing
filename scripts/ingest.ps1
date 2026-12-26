<#
.SYNOPSIS
  Prepare a drop's raw recordings for editing: conform clips (constant frame rate, a keyframe every
  half second), find the shots, make timestamped contact sheets, and link the media into each format.

.DESCRIPTION
  Reads videos\<brand>\<drop>\raw\ (clips and screenshots) and raw\music\ (licensed music).
  Writes media\ (clips, stills, music, sheets, index.json) and links the results into
  showcase\ and short\ (assets\footage, assets\audio) and thumbnail\ (stills only).
  Re-running only processes new or changed files unless -Force is given.

.EXAMPLE
  .\scripts\ingest.ps1 -Path videos\pyro\2026-11-04-lambo-sto
  .\scripts\ingest.ps1 -Path videos\pyro\2026-11-04-lambo-sto -Fps 30 -Force
#>
param(
  [Parameter(Mandatory)][string]$Path,
  [ValidateSet(30, 60)][int]$Fps = 60,
  [ValidateRange(0.1, 0.9)][double]$SceneThreshold = 0.35,
  [switch]$Force
)

. (Join-Path $PSScriptRoot "_common.ps1")
Assert-Tool "ffmpeg"
Assert-Tool "ffprobe"

$VideoExt = @(".mp4", ".mov", ".mkv", ".avi", ".webm", ".m4v")
$ImageExt = @(".png", ".jpg", ".jpeg", ".bmp", ".webp", ".tif", ".tiff")
$MusicExt = @(".mp3", ".wav", ".m4a", ".aac", ".ogg", ".flac")
$MaxClipHeight = 1440
$MaxStillWidth = 3840
$SheetTiles = 40
$SheetColumns = 5
$MinShotGap = 0.5
$MinPsnr = 30
$Invariant = [Globalization.CultureInfo]::InvariantCulture

$dropDir = Resolve-DropPath $Path
$rawDir = Join-Path $dropDir "raw"
if (-not (Test-Path $rawDir)) { throw "No raw folder in $dropDir. Put the Rockstar Editor clips and screenshots in raw\." }
$mediaDir = Join-Path $dropDir "media"
$workDir = Join-Path $mediaDir ".work"
foreach ($sub in "clips", "stills", "music", "sheets", ".work") {
  New-Item -ItemType Directory -Force (Join-Path $mediaDir $sub) | Out-Null
}
$indexPath = Join-Path $mediaDir "index.json"

function Format-Num([double]$Value) { return [Math]::Round($Value, 3).ToString($Invariant) }

function Get-RelativeSource([string]$File) {
  return $File.Substring($dropDir.Length + 1).Replace('\', '/')
}

function Get-MediaInfo([string]$File) {
  $json = Invoke-Native { ffprobe -v error -show_entries "format=duration:stream=codec_type,width,height" -of json $File } "Reading $File"
  $info = ($json -join "`n") | ConvertFrom-Json
  $video = @($info.streams | Where-Object { $_.codec_type -eq "video" }) | Select-Object -First 1
  $duration = 0.0
  if ($info.format.PSObject.Properties["duration"]) {
    [void][double]::TryParse([string]$info.format.duration, [Globalization.NumberStyles]::Float, $Invariant, [ref]$duration)
  }
  return [pscustomobject]@{
    Duration = $duration
    Width    = if ($video) { [int]$video.width } else { 0 }
    Height   = if ($video) { [int]$video.height } else { 0 }
    HasAudio = [bool](@($info.streams | Where-Object { $_.codec_type -eq "audio" }).Count)
  }
}

function Test-Stale([string]$Source, [string]$Output) {
  if ($Force -or -not (Test-Path $Output)) { return $true }
  return (Get-Item $Source).LastWriteTimeUtc -gt (Get-Item $Output).LastWriteTimeUtc
}

# Keep ids stable across runs: reuse the id a source had last time, then give new sources fresh ids.
$previousIds = @{}
if (Test-Path $indexPath) {
  $old = Get-Content $indexPath -Raw | ConvertFrom-Json
  foreach ($group in "clips", "stills", "music") {
    if ($old.PSObject.Properties[$group]) { foreach ($item in @($old.$group)) { $previousIds[$item.source] = $item.id } }
  }
}

$rawFiles = @(Get-ChildItem $rawDir -Recurse -File | Sort-Object FullName)
$musicDir = Join-Path $rawDir "music"
$sources = foreach ($file in $rawFiles) {
  $ext = $file.Extension.ToLowerInvariant()
  $inMusic = $file.FullName.StartsWith($musicDir + '\', [StringComparison]::OrdinalIgnoreCase)
  $kind = $null
  if ($inMusic -and $MusicExt -contains $ext) { $kind = "music" }
  elseif (-not $inMusic -and $VideoExt -contains $ext) { $kind = "clip" }
  elseif (-not $inMusic -and $ImageExt -contains $ext) { $kind = "still" }
  if ($kind) { [pscustomobject]@{ File = $file; Kind = $kind; Source = Get-RelativeSource $file.FullName } }
  else { Write-Warning "Skipping $(Get-RelativeSource $file.FullName): not a clip, screenshot, or music in raw\music\." }
}
$sources = @($sources)
if (-not $sources.Count) { throw "raw\ has no clips or screenshots yet." }

$usedIds = New-Object 'System.Collections.Generic.HashSet[string]'
foreach ($s in $sources) { if ($previousIds.ContainsKey($s.Source)) { [void]$usedIds.Add($previousIds[$s.Source]) } }
foreach ($s in $sources) {
  if ($previousIds.ContainsKey($s.Source)) { $s | Add-Member -NotePropertyName Id -NotePropertyValue $previousIds[$s.Source]; continue }
  $base = ($s.File.BaseName.ToLowerInvariant() -replace '[^a-z0-9]+', '-').Trim('-')
  if ($base.Length -gt 40) { $base = $base.Substring(0, 40).Trim('-') }
  if (-not $base) { $base = $s.Kind }
  $id = $base; $n = 2
  while (-not $usedIds.Add($id)) { $id = "$base-$n"; $n++ }
  $s | Add-Member -NotePropertyName Id -NotePropertyValue $id
}

$fontFile = Join-Path $workDir "sheet-font.ttf"
if (-not (Test-Path $fontFile)) {
  $systemFont = @("$env:WINDIR\Fonts\arial.ttf", "$env:WINDIR\Fonts\segoeui.ttf") | Where-Object { Test-Path $_ } | Select-Object -First 1
  if ($systemFont) { Copy-Item $systemFont $fontFile }
  else { Write-Warning "No Arial or Segoe UI font found; contact sheets will have no timestamps." }
}
# Relative names inside filters avoid escaping Windows drive colons; ffmpeg runs from the work folder.
$label = if (Test-Path $fontFile) { ",drawtext=fontfile=sheet-font.ttf:text='{0}':x=8:y=8:fontsize=20:fontcolor=white:box=1:boxcolor=black@0.6:boxborderw=6" } else { "" }

function Invoke-ConformClip($Item, [string]$Output) {
  # GPU only: NVIDIA decode, libplacebo scale, Vulkan encode.
  $vf = "fps=$Fps,format=nv12,hwupload,libplacebo=w='round(iw*min(1,$MaxClipHeight/ih)/2)*2':h='trunc(min($MaxClipHeight,ih)/2)*2':downscaler=lanczos:format=nv12"
  $gop = [int]($Fps / 2)
  $src = $Item.File.FullName
  # The projects hard-link $Output, so only a checked clip may replace it.
  $temp = Join-Path $workDir "$($Item.Id).mp4"
  try {
    Invoke-Native {
      ffmpeg -hide_banner -loglevel error -y -init_hw_device vulkan=vk -filter_hw_device vk -hwaccel cuda `
        -i $src -map 0:v:0 -map "0:a:0?" -vf $vf -fps_mode cfr `
        -c:v h264_vulkan -qp 16 -g $gop -content rendered `
        -c:a aac -b:a 192k -ar 48000 -ac 2 -movflags +faststart $temp
    } "Conforming $($Item.Source)"
    Assert-ClipMatchesSource $src $temp
    Move-Item $temp $Output -Force
  } finally {
    if (Test-Path $temp) { Remove-Item $temp -Force }
  }
}

function Assert-ClipMatchesSource([string]$Source, [string]$Clip) {
  # h264_vulkan can write a broken picture without an error (about 10 dB), so compare every frame.
  $size = Get-MediaInfo $Clip
  $graph = "[0:v:0]fps=$Fps,scale=$($size.Width):$($size.Height):flags=lanczos,format=yuv420p[a];[1:v:0]format=yuv420p[b];[a][b]psnr=shortest=1"
  $log = Invoke-Native {
    ffmpeg -hide_banner -nostats -hwaccel cuda -i $Source -hwaccel cuda -i $Clip -lavfi $graph -f null - 2>&1
  } "Checking $Clip"
  if (($log -join "`n") -notmatch 'PSNR.* min:(inf|[0-9.]+)') { throw "No quality result for $Clip." }
  if ($Matches[1] -ne "inf" -and [double]::Parse($Matches[1], $Invariant) -lt $MinPsnr) {
    throw "$Clip doesn't match its source (PSNR $($Matches[1]) dB, need $MinPsnr)."
  }
}

function Get-Shots([string]$Clip, [double]$Duration) {
  $scenesFile = "scenes-$([guid]::NewGuid().ToString('N')).txt"
  $threshold = $SceneThreshold.ToString($Invariant)
  Push-Location $workDir
  try {
    Invoke-Native {
      ffmpeg -hide_banner -loglevel error -i $Clip -an -vf "scale=480:-2,select='gt(scene,$threshold)',metadata=mode=print:file=$scenesFile" -f null -
    } "Finding shots in $Clip"
    $cuts = @()
    if (Test-Path $scenesFile) {
      foreach ($line in [IO.File]::ReadAllLines((Join-Path $workDir $scenesFile))) {
        if ($line -match 'pts_time:([0-9.]+)') {
          $t = [double]::Parse($Matches[1], $Invariant)
          $last = if ($cuts.Count) { $cuts[-1] } else { 0.0 }
          if ($t - $last -ge $MinShotGap -and $Duration - $t -ge $MinShotGap) { $cuts += $t }
        }
      }
      Remove-Item $scenesFile -Force
    }
  } finally { Pop-Location }
  $bounds = @(0.0) + $cuts + @($Duration)
  $shots = @()
  for ($i = 0; $i -lt $bounds.Count - 1; $i++) {
    $shots += [pscustomobject]@{ start = [Math]::Round($bounds[$i], 3); end = [Math]::Round($bounds[$i + 1], 3) }
  }
  return , $shots
}

function New-ClipSheet([string]$Clip, [double]$Duration, [string]$Output) {
  $interval = [Math]::Max(1, [Math]::Ceiling($Duration / $SheetTiles))
  $count = [Math]::Floor($Duration / $interval) + 1
  $rows = [Math]::Max(1, [Math]::Ceiling($count / $SheetColumns))
  $text = $label -f '%{pts\:hms}'
  $vf = "select='isnan(prev_selected_t)+gte(t-prev_selected_t,$interval)',scale=384:-2$text,tile=${SheetColumns}x${rows}:padding=4:margin=4:color=0x111111"
  Push-Location $workDir
  try {
    Invoke-Native { ffmpeg -hide_banner -loglevel error -y -i $Clip -an -vf $vf -fps_mode vfr -frames:v 1 -q:v 3 $Output } "Making the contact sheet for $Clip"
  } finally { Pop-Location }
  return $interval
}

$clips = @(); $stills = @(); $music = @()

foreach ($item in @($sources | Where-Object Kind -eq "clip")) {
  $out = Join-Path $mediaDir "clips\$($item.Id).mp4"
  $sheet = Join-Path $mediaDir "sheets\$($item.Id).jpg"
  if (Test-Stale $item.File.FullName $out) {
    Write-Host "Conforming $($item.Source) -> media\clips\$($item.Id).mp4 ($Fps fps)"
    Invoke-ConformClip $item $out
  }
  $info = Get-MediaInfo $out
  $shots = Get-Shots $out $info.Duration
  $interval = New-ClipSheet $out $info.Duration $sheet
  $clips += [pscustomobject]@{
    id = $item.Id; source = $item.Source; file = "media/clips/$($item.Id).mp4"
    duration = [Math]::Round($info.Duration, 3); width = $info.Width; height = $info.Height; fps = $Fps
    hasAudio = $info.HasAudio; shots = $shots; sheet = "media/sheets/$($item.Id).jpg"; sheetInterval = $interval
  }
}

foreach ($item in @($sources | Where-Object Kind -eq "still")) {
  $out = Join-Path $mediaDir "stills\$($item.Id).jpg"
  if (Test-Stale $item.File.FullName $out) {
    $src = $item.File.FullName
    Invoke-Native { ffmpeg -hide_banner -loglevel error -y -i $src -frames:v 1 -vf "scale='min($MaxStillWidth,iw)':-2:flags=lanczos" -q:v 2 $out } "Converting $($item.Source)"
  }
  $info = Get-MediaInfo $out
  $stills += [pscustomobject]@{ id = $item.Id; source = $item.Source; file = "media/stills/$($item.Id).jpg"; width = $info.Width; height = $info.Height }
}

if ($stills.Count) {
  Get-ChildItem $workDir -Filter "still-*.png" | Remove-Item -Force
  for ($i = 0; $i -lt $stills.Count; $i++) {
    $src = Join-Path $dropDir $stills[$i].file
    $thumb = "still-{0:D3}.png" -f $i
    $vf = "scale=384:216:force_original_aspect_ratio=decrease,pad=384:216:(ow-iw)/2:(oh-ih)/2:color=0x111111" + ($label -f $stills[$i].id)
    Push-Location $workDir
    try { Invoke-Native { ffmpeg -hide_banner -loglevel error -y -i $src -frames:v 1 -vf $vf $thumb } "Labelling $($stills[$i].id)" }
    finally { Pop-Location }
  }
  $rows = [Math]::Ceiling($stills.Count / $SheetColumns)
  $stillSheet = Join-Path $mediaDir "sheets\stills.jpg"
  Push-Location $workDir
  try {
    Invoke-Native { ffmpeg -hide_banner -loglevel error -y -framerate 1 -i "still-%03d.png" -vf "tile=${SheetColumns}x${rows}:padding=4:margin=4:color=0x111111" -frames:v 1 -q:v 3 $stillSheet } "Making the stills contact sheet"
  } finally { Pop-Location }
}

foreach ($item in @($sources | Where-Object Kind -eq "music")) {
  $out = Join-Path $mediaDir ("music\" + $item.Id + $item.File.Extension.ToLowerInvariant())
  if (Test-Stale $item.File.FullName $out) { Copy-Item $item.File.FullName $out -Force }
  $info = Get-MediaInfo $out
  $music += [pscustomobject]@{ id = $item.Id; source = $item.Source; file = "media/music/" + (Split-Path $out -Leaf); duration = [Math]::Round($info.Duration, 3) }
}

$index = [pscustomobject]@{ fps = $Fps; clips = $clips; stills = $stills; music = $music }
[IO.File]::WriteAllText($indexPath, ($index | ConvertTo-Json -Depth 6))

function Set-MediaLink([string]$Target, [string]$LinkPath) {
  # Hard links share the bytes, so each format sees the same files without extra disk use.
  if (Test-Path $LinkPath) { Remove-Item $LinkPath -Force }
  try { New-Item -ItemType HardLink -Path $LinkPath -Target $Target -ErrorAction Stop | Out-Null }
  catch {
    Write-Warning "Could not hard-link $(Split-Path $LinkPath -Leaf) ($($_.Exception.Message)); copying it instead."
    Copy-Item $Target $LinkPath -Force
  }
}

foreach ($format in "showcase", "short", "thumbnail") {
  $projectDir = Join-Path $dropDir $format
  if (-not (Test-Path (Join-Path $projectDir "index.html"))) { continue }
  $footageDir = Join-Path $projectDir "assets\footage"
  New-Item -ItemType Directory -Force $footageDir | Out-Null
  foreach ($s in $stills) { Set-MediaLink (Join-Path $dropDir $s.file) (Join-Path $footageDir (Split-Path $s.file -Leaf)) }
  if ($format -eq "thumbnail") { continue }
  foreach ($c in $clips) { Set-MediaLink (Join-Path $dropDir $c.file) (Join-Path $footageDir (Split-Path $c.file -Leaf)) }
  if ($music.Count) {
    $audioDir = Join-Path $projectDir "assets\audio"
    New-Item -ItemType Directory -Force $audioDir | Out-Null
    foreach ($m in $music) { Set-MediaLink (Join-Path $dropDir $m.file) (Join-Path $audioDir (Split-Path $m.file -Leaf)) }
  }
}

Write-Host ""
Write-Host "Ingested $($clips.Count) clip(s), $($stills.Count) still(s), $($music.Count) music file(s) into $mediaDir"
foreach ($c in $clips) {
  $audio = if ($c.hasAudio) { "audio" } else { "no audio" }
  Write-Host ("  clip  {0,-28} {1,7}s  {2}x{3}  {4} shot(s)  {5}  sheet: {6}" -f $c.id, (Format-Num $c.duration), $c.width, $c.height, @($c.shots).Count, $audio, $c.sheet)
}
foreach ($s in $stills) { Write-Host ("  still {0,-28} {1}x{2}" -f $s.id, $s.width, $s.height) }
foreach ($m in $music) { Write-Host ("  music {0,-28} {1,7}s" -f $m.id, (Format-Num $m.duration)) }
Write-Host "Next: ask Claude to build the edit from media\index.json and the contact sheets in media\sheets\."
