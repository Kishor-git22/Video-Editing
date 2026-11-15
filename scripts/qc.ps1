<#
.SYNOPSIS
  Check rendered files before upload: format, black or frozen stretches, silence and loudness.

.DESCRIPTION
  Errors (wrong size, codec or pixel format, a Short over 3 minutes, a thumbnail over 2 MB) make the
  script fail. Warnings (black, frozen or silent stretches, loudness off YouTube's -14 LUFS) are listed
  for review, since some are intentional. Then watch the frames yourself: checks miss most visual problems.

.EXAMPLE
  .\scripts\qc.ps1 -Path renders\pyro\2026-11-04-lambo-sto
  .\scripts\qc.ps1 -Path renders\pyro\2026-11-04-lambo-sto\short.mp4
#>
param([Parameter(Mandatory)][string]$Path)

. (Join-Path $PSScriptRoot "_common.ps1")
Assert-Tool "ffmpeg"
Assert-Tool "ffprobe"

$TargetLufs = -14.0
$LufsTolerance = 2.0
$MaxTruePeak = -1.0
$BlackMinSeconds = 0.5
$FreezeMinSeconds = 3.0
$SilenceMinSeconds = 2.0
$EdgeFadeSeconds = 1.0
$EndScreenSeconds = 10.5
$ShortMaxSeconds = 180
$ThumbMaxBytes = 2MB
$LandscapeSizes = @("1920x1080", "2560x1440", "3840x2160")
$StandardFps = @(24, 25, 30, 50, 60)
$Invariant = [Globalization.CultureInfo]::InvariantCulture

$rendersRoot = Join-Path $RepoRoot "renders"
if (-not (Test-Path $Path)) { throw "'$Path' does not exist." }
$target = Assert-UnderPath (Resolve-Path $Path).Path $rendersRoot
# @() around the whole if/else: assigning it unrolls a one-item array to a single object, which has no .Count under strict mode.
$files = @(if (Test-Path $target -PathType Container) {
  Get-ChildItem $target -File | Where-Object { $_.Extension -in ".mp4", ".png" } | Sort-Object Name
} else { Get-Item $target })
if (-not $files.Count) { throw "No .mp4 or .png files in $target." }

$results = New-Object System.Collections.Generic.List[object]
function Add-Result([string]$File, [string]$Level, [string]$Message) {
  $results.Add([pscustomobject]@{ Level = $Level; File = $File; Message = $Message })
}

function ConvertTo-Number([string]$Value) {
  $n = 0.0
  if ([double]::TryParse($Value, [Globalization.NumberStyles]::Float, $Invariant, [ref]$n)) { return $n }
  return [double]::NaN
}

function ConvertFrom-Rate([string]$Rate) {
  $parts = $Rate.Split('/')
  if ($parts.Count -ne 2 -or (ConvertTo-Number $parts[1]) -eq 0) { return [double]::NaN }
  return (ConvertTo-Number $parts[0]) / (ConvertTo-Number $parts[1])
}

function Format-Time([double]$Seconds) { return [TimeSpan]::FromSeconds([Math]::Max(0, $Seconds)).ToString("m\:ss\.f") }

function Get-Probe([string]$File) {
  $json = Invoke-Native {
    ffprobe -v error -show_entries "format=duration:stream=codec_type,codec_name,width,height,pix_fmt,r_frame_rate,avg_frame_rate" -of json $File
  } "Reading $File"
  return ($json -join "`n") | ConvertFrom-Json
}

function Get-AnalysisLog([string]$File, [bool]$HasAudio) {
  $filter = "[0:v]blackdetect=d=${BlackMinSeconds}:pix_th=0.10,freezedetect=n=-60dB:d=${FreezeMinSeconds}[v]"
  $maps = @("-map", "[v]")
  if ($HasAudio) {
    $filter += ";[0:a]silencedetect=n=-50dB:d=${SilenceMinSeconds},ebur128=peak=true:framelog=verbose[a]"
    $maps += @("-map", "[a]")
  }
  $log = Invoke-Native { ffmpeg -hide_banner -nostats -i $File -filter_complex $filter @maps -f null - 2>&1 } "Analysing $File"
  return @($log | ForEach-Object { "$_" })
}

function Get-Spans([string[]]$Log, [string]$StartPattern, [string]$EndPattern, [double]$Duration) {
  # Pairs start/end markers; a span still open at the end of the file runs to the end.
  $spans = @()
  $open = $null
  foreach ($line in $Log) {
    # blackdetect prints start and end on one line; the other detectors use separate lines.
    if ($line -match $StartPattern) { $open = ConvertTo-Number $Matches[1] }
    if ($line -match $EndPattern -and $null -ne $open) {
      $spans += [pscustomobject]@{ Start = $open; End = ConvertTo-Number $Matches[1] }
      $open = $null
    }
  }
  if ($null -ne $open) { $spans += [pscustomobject]@{ Start = $open; End = $Duration } }
  return , $spans
}

function Test-Video($File) {
  $name = $File.Name
  $probe = Get-Probe $File.FullName
  $video = @($probe.streams | Where-Object { $_.codec_type -eq "video" }) | Select-Object -First 1
  $audio = @($probe.streams | Where-Object { $_.codec_type -eq "audio" }) | Select-Object -First 1
  if (-not $video) { Add-Result $name "ERROR" "has no video stream."; return }
  $duration = ConvertTo-Number $probe.format.duration
  $size = "$($video.width)x$($video.height)"
  $isShort = $name -like "short*"
  $isBumper = $name -in "intro.mp4", "outro.mp4"

  if ($isShort -and $size -ne "1080x1920") { Add-Result $name "ERROR" "is $size; Shorts must be 1080x1920." }
  if (-not $isShort -and $LandscapeSizes -notcontains $size) { Add-Result $name "ERROR" "is $size; expected one of $($LandscapeSizes -join ', ')." }
  if ($video.codec_name -ne "h264") { Add-Result $name "ERROR" "uses $($video.codec_name); upload H.264." }
  if ($video.pix_fmt -ne "yuv420p") { Add-Result $name "ERROR" "uses $($video.pix_fmt); upload yuv420p." }
  if ($isShort -and $duration -gt $ShortMaxSeconds) { Add-Result $name "ERROR" "is $([Math]::Round($duration))s; Shorts must be $ShortMaxSeconds s or less." }

  $fps = ConvertFrom-Rate $video.r_frame_rate
  $avg = ConvertFrom-Rate $video.avg_frame_rate
  if (-not ($StandardFps | Where-Object { [Math]::Abs($_ - $fps) -lt 0.05 -or [Math]::Abs($_ * 1000 / 1001 - $fps) -lt 0.05 })) {
    Add-Result $name "WARN" "runs at $([Math]::Round($fps, 2)) fps; use 30 or 60."
  }
  if (-not [double]::IsNaN($avg) -and [Math]::Abs($fps - $avg) -gt 0.5) { Add-Result $name "WARN" "has a variable frame rate ($([Math]::Round($avg, 2)) average)." }
  if (-not $audio -and -not $isBumper) { Add-Result $name "WARN" "has no audio track; add a music bed." }

  $log = Get-AnalysisLog $File.FullName ([bool]$audio)

  $black = Get-Spans $log 'black_start:([0-9.]+)' 'black_end:([0-9.]+)' $duration
  foreach ($s in $black) {
    $length = $s.End - $s.Start
    $edgeFade = $length -lt $EdgeFadeSeconds -and ($s.Start -lt 0.05 -or $s.End -gt $duration - 0.05)
    if (-not $edgeFade) { Add-Result $name "WARN" "is black from $(Format-Time $s.Start) to $(Format-Time $s.End)." }
  }

  if ($name -ne "outro.mp4") {
    $frozen = Get-Spans $log 'freeze_start: ([0-9.]+)' 'freeze_end: ([0-9.]+)' $duration
    foreach ($s in $frozen) {
      $inEndScreen = $name -like "*-full.mp4" -and $s.Start -ge $duration - $EndScreenSeconds
      if (-not $inEndScreen) { Add-Result $name "WARN" "is frozen from $(Format-Time $s.Start) to $(Format-Time $s.End)." }
    }
  }

  if ($audio) {
    $silent = Get-Spans $log 'silence_start: (-?[0-9.]+)' 'silence_end: ([0-9.]+)' $duration
    foreach ($s in $silent) { Add-Result $name "WARN" "is silent from $(Format-Time $s.Start) to $(Format-Time $s.End)." }

    $integrated = $null; $peak = $null; $inPeak = $false
    foreach ($line in $log) {
      if ($line -match '^\s*I:\s+(-?[0-9.]+|-inf) LUFS') { $integrated = ConvertTo-Number $Matches[1] }
      if ($line -match 'True peak:') { $inPeak = $true }
      elseif ($inPeak -and $line -match 'Peak:\s+(-?[0-9.]+|-inf) dBFS') { $peak = ConvertTo-Number $Matches[1]; $inPeak = $false }
    }
    if ($null -eq $integrated -or [double]::IsNaN($integrated)) {
      if (-not $isBumper) { Add-Result $name "WARN" "audio track is silent." }
    } elseif ([Math]::Abs($integrated - $TargetLufs) -gt $LufsTolerance) {
      Add-Result $name "WARN" "loudness is $integrated LUFS; aim for $TargetLufs (npx hyperframes normalize-audio --lufs=$TargetLufs)."
    }
    if ($null -ne $peak -and -not [double]::IsNaN($peak) -and $peak -gt $MaxTruePeak) {
      Add-Result $name "WARN" "true peak is $peak dBTP; keep it at or below $MaxTruePeak to avoid clipping."
    }
  }
}

function Test-Thumbnail($File) {
  $name = $File.Name
  $video = @((Get-Probe $File.FullName).streams) | Select-Object -First 1
  if ($File.Length -gt $ThumbMaxBytes) { Add-Result $name "ERROR" "is $([Math]::Round($File.Length / 1MB, 2)) MB; YouTube thumbnails must be under 2 MB." }
  if ("$($video.width)x$($video.height)" -ne "1280x720") { Add-Result $name "WARN" "is $($video.width)x$($video.height); YouTube recommends 1280x720." }
}

foreach ($file in $files) {
  $before = $results.Count
  if ($file.Extension -eq ".png") { Test-Thumbnail $file } else { Test-Video $file }
  if ($results.Count -eq $before) { Add-Result $file.Name "PASS" "" }
}

$results | Format-Table -AutoSize -Wrap | Out-String -Width 200 | Write-Host
$errors = @($results | Where-Object Level -eq "ERROR").Count
$warnings = @($results | Where-Object Level -eq "WARN").Count
Write-Host "QC: $errors error(s), $warnings warning(s) in $($files.Count) file(s). Now watch the frames yourself."
if ($errors) { throw "QC failed with $errors error(s)." }
