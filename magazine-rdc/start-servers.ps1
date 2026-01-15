# Script pour démarrer tous les serveurs du projet Magazine RDC
Write-Host "`n🚀 Démarrage de Magazine RDC..." -ForegroundColor Cyan
Write-Host "================================`n" -ForegroundColor Cyan

# Tuer les processus Node existants
Write-Host "🔄 Nettoyage des processus existants..." -ForegroundColor Yellow
Get-Process -Name node -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue
Start-Sleep -Seconds 2

# Démarrer le serveur API (port 5000)
Write-Host "📡 Démarrage du serveur API (port 5000)..." -ForegroundColor Green
Start-Process pwsh -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot'; npm run api-server"
Start-Sleep -Seconds 3

# Démarrer le serveur Email (port 3001)
Write-Host "📧 Démarrage du serveur Email (port 3001)..." -ForegroundColor Green
Start-Process pwsh -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot'; npm run email-server"
Start-Sleep -Seconds 3

# Démarrer le serveur Frontend (port 5173)
Write-Host "🌐 Démarrage du serveur Frontend (port 5173)..." -ForegroundColor Green
Start-Process pwsh -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot'; npm run dev"
Start-Sleep -Seconds 3

Write-Host "`n✅ Tous les serveurs sont démarrés !`n" -ForegroundColor Green
Write-Host "📍 URLs disponibles:" -ForegroundColor Cyan
Write-Host "   - Frontend:  http://localhost:5173" -ForegroundColor White
Write-Host "   - API:       http://localhost:5000/api" -ForegroundColor White
Write-Host "   - Email:     http://localhost:3001/api" -ForegroundColor White
Write-Host "`n⚠️  Fermez les fenêtres PowerShell pour arrêter les serveurs`n" -ForegroundColor Yellow
