# dev.ps1 — Jalankan semua service Fotzet
# Usage: .\dev.ps1

$root = $PSScriptRoot
$scripts = "$root\scripts"

$wt = Get-Command wt -ErrorAction SilentlyContinue
$inWt = $env:WT_SESSION -ne $null

if ($wt) {
    if ($inWt) {
        wt -w 0 `
            new-tab --title "Tactical Engine" powershell -NoExit -File "$scripts\engine.ps1" `
            `; new-tab --title "Backend API" powershell -NoExit -File "$scripts\api.ps1" `
            `; new-tab --title "Frontend" powershell -NoExit -File "$scripts\web.ps1"
    } else {
        wt `
            new-tab --title "Tactical Engine" powershell -NoExit -File "$scripts\engine.ps1" `
            `; new-tab --title "Backend API" powershell -NoExit -File "$scripts\api.ps1" `
            `; new-tab --title "Frontend" powershell -NoExit -File "$scripts\web.ps1"
    }
} else {
    Start-Process powershell -ArgumentList @("-NoExit", "-File", "$scripts\engine.ps1")
    Start-Process powershell -ArgumentList @("-NoExit", "-File", "$scripts\api.ps1")
    Start-Process powershell -ArgumentList @("-NoExit", "-File", "$scripts\web.ps1")
}

Write-Host "=== Fotzet Dev Server ===" -ForegroundColor Cyan
Write-Host "  Frontend:  http://localhost:3000" -ForegroundColor White
Write-Host "  Backend:   http://localhost:8000" -ForegroundColor White
Write-Host "  Engine:    http://localhost:5001" -ForegroundColor White
