<#
.SYNOPSIS
  Measure one reference video for the style-study library: shots, cut frames, colours and sound cues.

.DESCRIPTION
  Downloads the reference into renders\_style-study\<style>\<id>\ (git-ignored; video never goes in git),
  then, decoding video on the GPU:
    - finds the cuts (scene change score) and the shot lengths,
    - saves a still from the middle of every shot, a contact sheet, and a frame strip around every cut
      (0.25 s either side, for reading transitions frame by frame),
    - samples the six main colours of every shot,
    - lists sound cues: moments where the short-term loudness jumps (hits, whooshes, music drops).
  It writes library\style-study\<style>\breakdowns\<id>.md with the measured numbers and empty columns
  for what only watching can tell (picture, transition, type, motion). Fill those in by looking at
  the stills and strips. An existing breakdown is never overwritten unless -Force is given.

.EXAMPLE
  .\scripts\style-study.ps1 -Url "https://www.youtube.com/shorts/ChjAlCOx-Zc" -Id vox-eels-suitcases
#>
param(
  [Parameter(Mandatory)][string]$Url,
  [Parameter(Mandatory)][string]$Id,
  [string]$Style = "vox",
  [ValidateRange(0.1, 0.9)][double]$SceneThreshold = 0.3,
  [switch]$Force
)

. (Join-Path $PSScriptRoot "_common.ps1")
Assert-Tool "ffmpeg"
Assert-Tool "ffprobe"
if (-not (Get-Command "uvx" -ErrorAction SilentlyContinue)) { throw "'uvx' is not on PATH. Install uv (winget install astral-sh.uv)." }

$YtDlp = "yt-dlp@2026.10.26"
$AllowedHosts = @("youtube.com", "www.youtube.com", "m.youtube.com", "youtu.be", "www.instagram.com", "instagram.com", "vimeo.com")
$CutWindow = 0.25
$MinShotFrames = 3
$StripFps = 30
$CueRiseLu = 6.0
$CueFloorLufs = -35.0
$CueMinGap = 0.25
$Invariant = [Globalization.CultureInfo]::InvariantCulture

Assert-Slug $Id "Id"
Assert-Slug $Style "Style"
$uri = $null
if (-not [Uri]::TryCreate($Url, [UriKind]::Absolute, [ref]$uri) -or $uri.Scheme -ne "https" -or $AllowedHosts -notcontains $uri.Host.ToLowerInvariant()) {
  throw "Url must be an https link on: $($AllowedHosts -join ', ')."
}

$studyDir = Join-Path $RepoRoot "library\style-study\$Style"
if (-not (Test-Path $studyDir -PathType Container)) { throw "No study folder '$studyDir'. Create it with a README first." }
$breakdown = Join-Path $studyDir "breakdowns\$Id.md"
if ((Test-Path $breakdown) -and -not $Force) { throw "'$breakdown' exists. Use -Force to measure again and overwrite it." }

$work = Assert-UnderPath (Join-Path $RepoRoot "renders\_style-study\$Style\$Id") (Join-Path $RepoRoot "renders")
foreach ($sub in "", "shots", "cuts", "pal") { New-Item -ItemType Directory -Force (Join-Path $work $sub) | Out-Null }
$source = Join-Path $work "source.mp4"

if (-not (Test-Path $source)) {
  Invoke-Native {
    uvx --system-certs $YtDlp --no-playlist --write-info-json -f "bv*[height<=1920][ext=mp4]+ba[ext=m4a]/b[ext=mp4]/b" `
      --merge-output-format mp4 -o (Join-Path $work "source.%(ext)s") -- $uri.AbsoluteUri
  } "Downloading $($uri.AbsoluteUri)"
}

$probe = (& ffprobe -v error -select_streams v:0 -show_entries stream=width,height,r_frame_rate:format=duration -of json $source) | ConvertFrom-Json
$rate = $probe.streams[0].r_frame_rate.Split("/")
$fps = [double]::Parse($rate[0], $Invariant) / [double]::Parse($rate[1], $Invariant)
$duration = [double]::Parse($probe.format.duration, $Invariant)
$info = Get-ChildItem $work -Filter "*.info.json" | Select-Object -First 1
$meta = if ($info) { Get-Content $info.FullName -Raw -Encoding UTF8 | ConvertFrom-Json } else { $null }

# Cuts: ffmpeg writes one "pts_time" line per selected frame. Run inside $work so the filter path has no drive colon.
Push-Location $work
try {
  Remove-Item "cuts.txt", "loud.txt" -ErrorAction SilentlyContinue
  Invoke-Native { ffmpeg -v error -hwaccel cuda -i source.mp4 -an -vf "scale=320:-2,select='gt(scene,$($SceneThreshold.ToString($Invariant)))',metadata=print:file=cuts.txt" -f null - } "Finding cuts"
  Invoke-Native { ffmpeg -v error -i source.mp4 -vn -af "ebur128=metadata=1,ametadata=print:key=lavfi.r128.M:file=loud.txt" -f null - } "Measuring loudness"
} finally { Pop-Location }

$cuts = @(Get-Content (Join-Path $work "cuts.txt") -ErrorAction SilentlyContinue | Where-Object { $_ -match 'pts_time:([0-9.]+)' } |
  ForEach-Object { [double]::Parse(([regex]::Match($_, 'pts_time:([0-9.]+)')).Groups[1].Value, $Invariant) })
# A "shot" shorter than $MinShotFrames is a flash or the end fade, not a cut: drop it.
$minGap = $MinShotFrames / $fps
$kept = @(); $prev = 0.0
foreach ($c in $cuts) { if (($c - $prev) -ge $minGap -and ($duration - $c) -ge $minGap) { $kept += $c; $prev = $c } }
$cuts = $kept
$bounds = @(0.0) + $cuts + @($duration)

Add-Type -AssemblyName System.Drawing
$shots = for ($i = 0; $i -lt $bounds.Count - 1; $i++) {
  $start = $bounds[$i]; $end = $bounds[$i + 1]; $n = "{0:D2}" -f ($i + 1)
  $still = Join-Path $work "shots\shot-$n.jpg"
  $pal = Join-Path $work "pal\shot-$n.png"
  Invoke-Native { ffmpeg -v error -y -hwaccel cuda -ss (($start + $end) / 2).ToString("0.000", $Invariant) -i $source -frames:v 1 -vf "scale=540:-2" -q:v 3 $still } "Still for shot $n"
  Invoke-Native { ffmpeg -v error -y -i $still -vf "palettegen=max_colors=6:reserve_transparent=0:stats_mode=full" $pal } "Palette for shot $n"
  $bmp = [Drawing.Bitmap]::new($pal)
  try { $colours = (0..5 | ForEach-Object { $c = $bmp.GetPixel($_ % 16, [math]::Floor($_ / 16)); "#{0:x2}{1:x2}{2:x2}" -f $c.R, $c.G, $c.B }) -join " " }
  finally { $bmp.Dispose() }
  [pscustomobject]@{ N = $n; Start = $start; End = $end; Length = $end - $start; Colours = $colours }
}

for ($i = 0; $i -lt $cuts.Count; $i++) {
  $from = [math]::Max(0, $cuts[$i] - $CutWindow)
  $strip = Join-Path $work ("cuts\cut-{0:D2}.jpg" -f ($i + 1))
  $cols = [int]($CutWindow * 2 * $StripFps)
  Invoke-Native { ffmpeg -v error -y -hwaccel cuda -ss $from.ToString("0.000", $Invariant) -t ($CutWindow * 2).ToString("0.000", $Invariant) -i $source -vf "fps=$StripFps,scale=200:-2,tile=$($cols)x1" -frames:v 1 -q:v 3 $strip } "Strip for cut $($i + 1)"
}
Push-Location (Join-Path $work "shots")
try { Invoke-Native { ffmpeg -v error -y -framerate 1 -i "shot-%02d.jpg" -vf "scale=270:-2,tile=6x$([math]::Ceiling($shots.Count / 6))" -frames:v 1 -q:v 3 ..\contact-sheet.jpg } "Contact sheet" }
finally { Pop-Location }

# Sound cues: short-term loudness (400 ms window, every 100 ms) jumping by $CueRiseLu within 0.3 s.
$loud = @(); $t = $null
foreach ($line in Get-Content (Join-Path $work "loud.txt") -ErrorAction SilentlyContinue) {
  if ($line -match 'pts_time:([0-9.]+)') { $t = [double]::Parse($Matches[1], $Invariant) }
  elseif ($line -match 'lavfi\.r128\.M=(-?[0-9.]+|-inf)' -and $null -ne $t -and $Matches[1] -ne "-inf") { $loud += , @($t, [double]::Parse($Matches[1], $Invariant)) }
}
$cues = @(); $last = -10.0
for ($i = 3; $i -lt $loud.Count; $i++) {
  $rise = $loud[$i][1] - $loud[$i - 3][1]
  if ($rise -ge $CueRiseLu -and $loud[$i][1] -ge $CueFloorLufs -and ($loud[$i][0] - $last) -ge $CueMinGap) {
    $cues += [pscustomobject]@{ Time = $loud[$i][0]; Rise = $rise; Level = $loud[$i][1] }; $last = $loud[$i][0]
  }
}

$lengths = @($shots | ForEach-Object { $_.Length } | Sort-Object)
$median = $lengths[[math]::Floor($lengths.Count / 2)]
$f = { param($v) $v.ToString("0.00", $Invariant) }
$title = if ($meta) { $meta.title } else { "(title unknown)" }
$channel = if ($meta) { $meta.channel } else { "(channel unknown)" }
$md = [Text.StringBuilder]::new()
[void]$md.AppendLine("# $title")
[void]$md.AppendLine("")
[void]$md.AppendLine("- Source: <$($uri.AbsoluteUri)> ($channel). Studied for style only; the video is not in git.")
[void]$md.AppendLine("- Measured $(Get-Date -Format 'yyyy-MM-dd') by ``scripts/style-study.ps1`` (scene threshold $($SceneThreshold.ToString($Invariant))). Frames and strips: ``renders/_style-study/$Style/$Id/``.")
[void]$md.AppendLine("- $($probe.streams[0].width) x $($probe.streams[0].height), $(& $f $fps) fps, $(& $f $duration) s, $($shots.Count) shots, mean shot $(& $f ($duration / $shots.Count)) s, median $(& $f $median) s, $(& $f ($cuts.Count / $duration * 60)) cuts a minute.")
[void]$md.AppendLine("")
[void]$md.AppendLine("## Shots")
[void]$md.AppendLine("")
[void]$md.AppendLine("Times and colours are measured. Fill the other columns from the stills and the cut strips. Motion: name the easing from where the midpoint lands (see README).")
[void]$md.AppendLine("")
[void]$md.AppendLine("| # | Start | Length | Main colours | Picture | Cut in | Type | Motion |")
[void]$md.AppendLine("| --- | --- | --- | --- | --- | --- | --- | --- |")
foreach ($s in $shots) { [void]$md.AppendLine("| $($s.N) | $(& $f $s.Start) | $(& $f $s.Length) | $($s.Colours) |  |  |  |  |") }
[void]$md.AppendLine("")
[void]$md.AppendLine("## Sound cues")
[void]$md.AppendLine("")
[void]$md.AppendLine("Loudness jumps of $CueRiseLu LU or more within 0.3 s. Under narration most are the voice starting a phrase; keep the hits, whooshes and music changes and say what lands on screen with each.")
[void]$md.AppendLine("")
[void]$md.AppendLine("| Time | Rise (LU) | Level (LUFS) | What it is | On screen |")
[void]$md.AppendLine("| --- | --- | --- | --- | --- |")
foreach ($c in $cues) { [void]$md.AppendLine("| $(& $f $c.Time) | $($c.Rise.ToString('0.0', $Invariant)) | $($c.Level.ToString('0.0', $Invariant)) |  |  |") }
[void]$md.AppendLine("")
[void]$md.AppendLine("## Notes")
[void]$md.AppendLine("")
[void]$md.AppendLine("- Type: (families, weights, sizes in px at 1080 wide, how words arrive)")
[void]$md.AppendLine("- Colour: (paper, ink, the one loud colour, how photos are treated)")
[void]$md.AppendLine("- Motion: (stop-motion steps or smooth, camera moves, easing families, overshoot)")
[void]$md.AppendLine("- Sound: (music bed, what gets a sound and what does not)")
[void]$md.AppendLine("")
[void]$md.AppendLine("## Lessons for the build")
[void]$md.AppendLine("")
[void]$md.AppendLine("Copy each one that holds across references into ``../lessons.md``.")
New-Item -ItemType Directory -Force (Split-Path $breakdown) | Out-Null
[IO.File]::WriteAllText($breakdown, $md.ToString(), [Text.UTF8Encoding]::new($false))

Write-Host "Measured $($shots.Count) shots, $($cues.Count) sound cues."
Write-Host "Breakdown: $breakdown"
Write-Host "Look at:   $(Join-Path $work 'contact-sheet.jpg') and $(Join-Path $work 'cuts')"
