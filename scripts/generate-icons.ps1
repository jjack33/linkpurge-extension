# Generate smaller icon sizes if ImageMagick (magick) is available, otherwise copy icon48.png to smaller names
$iconsDir = Join-Path $PSScriptRoot "..\icons"
$src48 = Join-Path $iconsDir "icon48.png"
$dest16 = Join-Path $iconsDir "icon16.png"
$dest32 = Join-Path $iconsDir "icon32.png"

function CopyFallback {
    if (-Not (Test-Path $src48)) {
        Write-Host "Source icon48.png missing. Cannot create smaller icons." -ForegroundColor Red
        exit 1
    }
    Copy-Item -Path $src48 -Destination $dest32 -Force
    Copy-Item -Path $src48 -Destination $dest16 -Force
    Write-Host "Copied icon48.png to icon32.png and icon16.png (fallback)"
}

# If magick / ImageMagick is available, resize properly
$magick = Get-Command magick -ErrorAction SilentlyContinue
if ($magick) {
    try {
        magick convert "$src48" -resize 32x32 "$dest32"
        magick convert "$src48" -resize 16x16 "$dest16"
        Write-Host "Created icon32.png and icon16.png using ImageMagick"
    } catch {
        Write-Host "ImageMagick failed, falling back to simple copy." -ForegroundColor Yellow
        CopyFallback
    }
} else {
    Write-Host "ImageMagick not found, using fallback copy." -ForegroundColor Yellow
    CopyFallback
}
