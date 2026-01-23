# Install the user's broken-link PNG into the project icons folder
$src = "$env:USERPROFILE\Downloads\Broken-chain-link-with-glowing-sparks.png"
$dest = "$(Resolve-Path -Relative "$(Join-Path $PSScriptRoot "..\icons\broken-link.png"))"
if (Test-Path $src) {
  Copy-Item -Path $src -Destination $dest -Force
  Write-Host "Copied $src to $dest"
} else {
  Write-Host "Source file not found: $src"
  Write-Host "Please place your PNG at: $dest or run this script after moving it to Downloads." -ForegroundColor Yellow
}
