@echo off
cd /d "%~dp0"
echo 🔧 Correction finale des erreurs et démarrage du serveur...
echo Répertoire: %CD%
echo.
echo 🚀 Démarrage du serveur de développement avec Vite...
npm run dev
if errorlevel 1 (
    echo.
    echo ❌ npm run dev a échoué, essai avec npm run dev:safe...
    npm run dev:safe
)
pause
