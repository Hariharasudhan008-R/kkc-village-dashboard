param(
  [string]$Source = (Join-Path $PSScriptRoot '..\images\pwa-logo-source.png')
)

Add-Type -AssemblyName System.Drawing
$root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$logo = [System.Drawing.Image]::FromFile((Resolve-Path $Source).Path)
try {
  foreach ($size in @(192, 512)) {
    $bitmap = [System.Drawing.Bitmap]::new($size, $size)
    $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
    try {
      $graphics.Clear([System.Drawing.ColorTranslator]::FromHtml('#060b19'))
      $graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
      $graphics.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
      $side = [int][Math]::Floor($size * 0.76)
      $offset = [int][Math]::Floor(($size - $side) / 2)
      $graphics.DrawImage($logo, $offset, $offset, $side, $side)
      $bitmap.Save((Join-Path $root "icon-$size.png"), [System.Drawing.Imaging.ImageFormat]::Png)
    } finally {
      $graphics.Dispose()
      $bitmap.Dispose()
    }
  }
} finally {
  $logo.Dispose()
}
