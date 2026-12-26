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
  $gpuInputs = @()
  foreach ($f in $inputs) { $gpuInputs += @("-hwaccel", "cuda", "-i", $f) }
  $filters = @()
  $pairs = ""
  for ($i = 0; $i -lt 3; $i++) {
    $filters += "[${i}:v]fps=30,format=nv12,hwupload,libplacebo=w=1920:h=1080:downscaler=lanczos:format=nv12,hwdownload,format=nv12,setsar=1[v$i]"
    if (Test-HasAudio $inputs[$i]) {
      $filters += "[${i}:a]aresample=48000,aformat=channel_layouts=stereo[a$i]"
    } else {
      $seconds = (Get-Duration $inputs[$i]).ToString([Globalization.CultureInfo]::InvariantCulture)
      $filters += "anullsrc=r=48000:cl=stereo,atrim=duration=$seconds[a$i]"
    }
    $pairs += "[v$i][a$i]"
  }
  # Only a checked join may replace the last good one.
  $temp = [IO.Path]::ChangeExtension($OutFile, ".tmp.mp4")
  # GPU only: NVIDIA decode, libplacebo scale, Vulkan encode.
  $gpuDevice = @("-init_hw_device", "vulkan=vk", "-filter_hw_device", "vk")
  $joined = ($filters + "${pairs}concat=n=3:v=1:a=1[segments][a]" + "[segments]fps=30[joined]") -join ";"
  $joinGraph = "$joined;[joined]hwupload[v]"
  $ffArgs = @("-hide_banner", "-loglevel", "error", "-y") + $gpuDevice + $gpuInputs +
    @("-filter_complex", $joinGraph, "-map", "[v]", "-map", "[a]",
      "-c:v", "h264_vulkan", "-qp", "16", "-g", "60", "-content", "rendered", "-c:a", "aac", "-b:a", "192k", $temp)
  # h264_vulkan can write a broken picture without an error (about 10 dB), so compare every frame.
  # The reference repeats the whole join, audio included: audio that outlasts its video moves the next segment.
  $checkGraph = "$joined;[a]anullsink;[joined]setpts=N/(30*TB),format=yuv420p[ref];[3:v]setpts=N/(30*TB),format=yuv420p[out];[ref][out]psnr=shortest=1"
  $checkArgs = @("-hide_banner", "-nostats") + $gpuDevice + $gpuInputs +
    @("-hwaccel", "cuda", "-i", $temp, "-lavfi", $checkGraph, "-f", "null", "-")
  try {
    Invoke-Native { ffmpeg @ffArgs } "Joining bumpers"
    $log = Invoke-Native { ffmpeg @checkArgs 2>&1 } "Checking $OutFile"
    if (($log -join "`n") -notmatch 'PSNR.* min:(inf|[0-9.]+)') { throw "No quality result for $OutFile." }
    if ($Matches[1] -ne "inf" -and [double]::Parse($Matches[1], [Globalization.CultureInfo]::InvariantCulture) -lt 30) {
      throw "$OutFile doesn't match its source (PSNR $($Matches[1]) dB, need 30)."
    }
    Move-Item $temp $OutFile -Force
  } finally {
    if (Test-Path $temp) { Remove-Item $temp -Force }
  }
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
