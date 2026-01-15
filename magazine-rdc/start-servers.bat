@echo off
echo.
echo ================================
echo   Demarrage de Magazine RDC
echo ================================
echo.

echo Nettoyage des processus existants...
taskkill /F /IM node.exe >nul 2>&1
timeout /t 2 >nul

echo Demarrage du serveur API (port 5000)...
start "API Server" cmd /k "npm run api-server"
timeout /t 3 >nul

echo Demarrage du serveur Email (port 3001)...
start "Email Server" cmd /k "npm run email-server"
timeout /t 3 >nul

echo Demarrage du serveur Frontend (port 5173)...
start "Frontend" cmd /k "npm run dev"
timeout /t 3 >nul

echo.
echo ✓ Tous les serveurs sont demarres !
echo.
echo URLs disponibles:
echo    - Frontend:  http://localhost:5173
echo    - API:       http://localhost:5000/api
echo    - Email:     http://localhost:3001/api
echo.
echo Fermez les fenetres CMD pour arreter les serveurs
echo.
pause
