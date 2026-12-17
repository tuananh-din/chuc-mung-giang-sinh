# ------------------------------------------------------------------
#  CẬP NHẬT DANH SÁCH ẢNH + NHẠC
#  - Đọc tên thư mục ảnh / nhạc trong js\config.js (photosFolder, musicFolder)
#  - Tạo ảnh thu nhỏ (nhẹ, tải nhanh trên điện thoại) vào assets\thumbs
#  - Ghi danh sách vào js\media-list.js
#  Cách dùng: bấm đúp file cap-nhat-anh-nhac.bat ở thư mục ngoài cùng.
# ------------------------------------------------------------------
$ErrorActionPreference = "Stop"
try { [Console]::OutputEncoding = [Text.Encoding]::UTF8 } catch {}
Add-Type -AssemblyName System.Drawing

$root     = Split-Path -Parent $PSScriptRoot
$config   = [IO.File]::ReadAllText((Join-Path $root "js\config.js"), [Text.Encoding]::UTF8)
$thumbRel = "assets/thumbs"
$thumbDir = Join-Path $root "assets\thumbs"
$outFile  = Join-Path $root "js\media-list.js"
$maxSide  = 1000   # cạnh dài nhất của ảnh thu nhỏ (px)
$quality  = 82     # chất lượng JPEG (1-100)

function Get-ConfigValue([string]$key, [string]$default) {
  $m = [regex]::Match($config, $key + '\s*:\s*"([^"]*)"')
  if ($m.Success -and $m.Groups[1].Value.Trim()) { return $m.Groups[1].Value.Trim() }
  return $default
}
$photoRel = Get-ConfigValue "photosFolder" "anh"
$musicRel = Get-ConfigValue "musicFolder" "nhac"
$photoDir = Join-Path $root ($photoRel -replace '/', '\')
$musicDir = Join-Path $root ($musicRel -replace '/', '\')

# Sắp xếp tự nhiên: anh2 đứng trước anh10
function Get-SortKey([string]$name) {
  return [regex]::Replace($name.ToLowerInvariant(), '\d+', { param($m) $m.Value.PadLeft(10, '0') })
}
function Get-Files([string]$dir, [string]$pattern) {
  if (-not (Test-Path -LiteralPath $dir)) { return @() }
  return @(Get-ChildItem -LiteralPath $dir -File | Where-Object { $_.Extension -match $pattern } | Sort-Object { Get-SortKey $_.Name })
}
function ConvertTo-JsString([string]$s) {
  return '"' + ($s -replace '\\', '\\' -replace '"', '\"') + '"'
}

# ---------- Ảnh thu nhỏ ----------
$jpeg = [Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq "image/jpeg" }
$encParams = New-Object Drawing.Imaging.EncoderParameters 1
$encParams.Param[0] = New-Object Drawing.Imaging.EncoderParameter ([Drawing.Imaging.Encoder]::Quality), ([long]$quality)

function New-Thumb([string]$src, [string]$dest) {
  $img = [Drawing.Image]::FromFile($src)
  try {
    # Xoay đúng chiều theo thông tin EXIF của ảnh chụp điện thoại
    if ($img.PropertyIdList -contains 0x0112) {
      switch ([int]$img.GetPropertyItem(0x0112).Value[0]) {
        3 { $img.RotateFlip([Drawing.RotateFlipType]::Rotate180FlipNone) }
        6 { $img.RotateFlip([Drawing.RotateFlipType]::Rotate90FlipNone) }
        8 { $img.RotateFlip([Drawing.RotateFlipType]::Rotate270FlipNone) }
      }
    }
    $scale = [Math]::Min(1.0, $maxSide / [Math]::Max($img.Width, $img.Height))
    $w = [Math]::Max(1, [int][Math]::Round($img.Width * $scale))
    $h = [Math]::Max(1, [int][Math]::Round($img.Height * $scale))
    $bmp = New-Object Drawing.Bitmap $w, $h
    $g = [Drawing.Graphics]::FromImage($bmp)
    $g.Clear([Drawing.Color]::White)
    $g.InterpolationMode = [Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $g.SmoothingMode = [Drawing.Drawing2D.SmoothingMode]::HighQuality
    $g.PixelOffsetMode = [Drawing.Drawing2D.PixelOffsetMode]::HighQuality
    $g.DrawImage($img, 0, 0, $w, $h)
    $g.Dispose()
    $bmp.Save($dest, $jpeg, $encParams)
    $bmp.Dispose()
  } finally {
    $img.Dispose()
  }
}

New-Item -ItemType Directory -Force -Path $thumbDir | Out-Null
$photos = Get-Files $photoDir '^\.(jpe?g|png|webp|gif|avif|bmp)$'
$heic   = Get-Files $photoDir '^\.(heic|heif)$'
$used   = @{}
$entries = @()
foreach ($p in $photos) {
  $base = [IO.Path]::GetFileNameWithoutExtension($p.Name)
  $thumbName = "$base.jpg"
  $n = 2
  while ($used.ContainsKey($thumbName.ToLowerInvariant())) { $thumbName = "$base-$n.jpg"; $n++ }
  $used[$thumbName.ToLowerInvariant()] = $true
  $thumbPath = Join-Path $thumbDir $thumbName
  $thumb = ""
  try {
    if (-not (Test-Path -LiteralPath $thumbPath) -or (Get-Item -LiteralPath $thumbPath).LastWriteTime -lt $p.LastWriteTime) {
      New-Thumb $p.FullName $thumbPath
    }
    $thumb = "$thumbRel/$thumbName"
  } catch {
    Write-Host "  (Không tạo được ảnh thu nhỏ cho $($p.Name) — trang sẽ dùng ảnh gốc)"
  }
  $line = "  { file: " + (ConvertTo-JsString $p.Name)
  if ($thumb) { $line += ", thumb: " + (ConvertTo-JsString $thumb) }
  $entries += $line + " }"
}
# Xoá ảnh thu nhỏ của ảnh đã bị xoá
Get-ChildItem -LiteralPath $thumbDir -File | Where-Object { -not $used.ContainsKey($_.Name.ToLowerInvariant()) } | Remove-Item -Force

$music = Get-Files $musicDir '^\.(mp3|m4a|aac|ogg|oga|wav|flac)$'
$musicLines = @($music | ForEach-Object { "  " + (ConvertTo-JsString $_.Name) })

$nl = "`n"
$content  = "// File tự sinh bởi cap-nhat-anh-nhac.bat — không cần sửa tay." + $nl
$content += "// Ảnh: $photoRel  ·  Nhạc: $musicRel  ·  Ảnh thu nhỏ: $thumbRel" + $nl
$content += "window.AUTO_PHOTOS = [" + $nl + ($entries -join ("," + $nl)) + $(if ($entries.Count) { $nl } else { "" }) + "];" + $nl
$content += "window.AUTO_MUSIC_FILES = [" + $nl + ($musicLines -join ("," + $nl)) + $(if ($musicLines.Count) { $nl } else { "" }) + "];" + $nl
[IO.File]::WriteAllText($outFile, $content, (New-Object Text.UTF8Encoding $false))

Write-Host ""
Write-Host "  Đã cập nhật: $($photos.Count) ảnh, $($music.Count) bài nhạc."
Write-Host "  Ảnh:  $photoRel"
Write-Host "  Nhạc: $musicRel"
if ($heic.Count) {
  Write-Host ""
  Write-Host "  Lưu ý: có $($heic.Count) ảnh .HEIC (ảnh iPhone) — trình duyệt không hiển thị được."
  Write-Host "  Hãy đổi sang .JPG (trên iPhone: Cài đặt > Camera > Định dạng > Tương thích nhất)."
}
Write-Host ""
Write-Host "  Mở lại (hoặc tải lại) index.html để xem."
