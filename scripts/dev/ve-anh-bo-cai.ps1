# Vẽ hai ảnh của bộ cài từ logo dự án: dải bên trái (164x314) và logo phần đầu (150x57). Chạy lại khi đổi logo hoặc phiên bản.
Add-Type -AssemblyName System.Drawing
$goc = Resolve-Path "$PSScriptRoot\..\.."
$anh = New-Object System.Drawing.Bitmap 164, 314, ([System.Drawing.Imaging.PixelFormat]::Format24bppRgb)
$ve = [System.Drawing.Graphics]::FromImage($anh)
$ve.SmoothingMode = 'AntiAlias'
$ve.InterpolationMode = 'HighQualityBicubic'
$ve.TextRenderingHint = 'AntiAliasGridFit'
$ve.Clear([System.Drawing.Color]::FromArgb(15, 15, 15))
$logo = [System.Drawing.Image]::FromFile("$goc\public\logo-dark.png")
$ve.DrawImage($logo, 44, 52, 76, 76)
$giua = New-Object System.Drawing.StringFormat
$giua.Alignment = 'Center'
$trang = [System.Drawing.Brushes]::White
$xam = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(154, 154, 154))
$cam = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(238, 108, 63))
$ve.DrawString('Kora.i', (New-Object System.Drawing.Font 'Segoe UI Semibold', 15), $trang, (New-Object System.Drawing.RectangleF 0, 140, 164, 32), $giua)
$ve.FillRectangle($cam, 62, 178, 40, 3)
$ve.DrawString("Phát hiện lệnh ẩn`ntrong tài liệu", (New-Object System.Drawing.Font 'Segoe UI', 8), $xam, (New-Object System.Drawing.RectangleF 4, 190, 156, 44), $giua)
$ban = (Get-Content "$goc\package.json" -Raw -Encoding UTF8 | ConvertFrom-Json).version
$nho = New-Object System.Drawing.Font 'Segoe UI', 7.5
$ve.DrawString("Phiên bản $ban`nMade by", $nho, $xam, (New-Object System.Drawing.RectangleF 4, 256, 156, 32), $giua)
$ve.DrawString('Huydeyne', (New-Object System.Drawing.Font 'Segoe UI Semibold', 9), $trang, (New-Object System.Drawing.RectangleF 4, 288, 156, 20), $giua)
# Vạch cam dọc chia cột logo với phần chữ.
$ve.FillRectangle($cam, 161, 0, 3, 314)
$anh.Save("$goc\build\installerSidebar.bmp", [System.Drawing.Imaging.ImageFormat]::Bmp)
$ve.Dispose(); $anh.Dispose()

# Ảnh phần đầu các màn giữa: cùng màu nền, logo nằm bên phải (ảnh không trải hết chiều ngang nên không vẽ vạch).
$dau = New-Object System.Drawing.Bitmap 150, 57, ([System.Drawing.Imaging.PixelFormat]::Format24bppRgb)
$ve = [System.Drawing.Graphics]::FromImage($dau)
$ve.InterpolationMode = 'HighQualityBicubic'
$ve.Clear([System.Drawing.Color]::FromArgb(15, 15, 15))
$ve.DrawImage($logo, 100, 7, 40, 40)
$dau.Save("$goc\build\installerHeader.bmp", [System.Drawing.Imaging.ImageFormat]::Bmp)
$logo.Dispose(); $ve.Dispose(); $dau.Dispose()
