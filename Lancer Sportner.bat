@echo off
rem ============================================================
rem  Sportner - lance le serveur Expo (double-clic).
rem  - Se place dans sportner-mobile, a cote de ce fichier.
rem  - Installe les dependances seulement si elles ont change
rem    depuis le dernier lancement (package-lock.json different).
rem  - Mode tunnel : l'iPhone se connecte via Internet, quel que soit
rem    le Wi-Fi ou le pare-feu Windows.
rem  - Laisser la fenetre ouverte tant qu'on teste sur l'iPhone.
rem ============================================================
title Sportner - serveur Expo
cd /d "%~dp0sportner-mobile"
if errorlevel 1 goto :onedrive
echo.
echo Ce dossier est dans OneDrive : Expo ne peut pas y fonctionner, erreur EINVAL.
echo Utilise la copie du projet dans C:\Dev\sportner-appli
echo et lance le fichier Lancer Sportner qui s'y trouve.
echo.
pause
exit /b 1

:no_folder

echo %CD% | find /i "OneDrive" >nul
if not errorlevel 1 goto :onedrive

set "STAMP=node_modules\.sportner-lock"
set "NEED_INSTALL=0"
if not exist "node_modules" set "NEED_INSTALL=1"
if not exist "%STAMP%" set "NEED_INSTALL=1"
if "%NEED_INSTALL%"=="0" (
  fc /b package-lock.json "%STAMP%" >nul 2>&1
  if errorlevel 1 set "NEED_INSTALL=1"
)

if "%NEED_INSTALL%"=="1" (
  echo Les dependances ont change : installation, quelques minutes...
  call npm ci
  if errorlevel 1 goto :install_failed
  copy /y package-lock.json "%STAMP%" >nul
)

call npm ls -g @expo/ngrok >nul 2>&1
if errorlevel 1 (
  echo Installation du tunnel Expo, une seule fois...
  call npm install -g @expo/ngrok@4
)

echo.
echo Lancement d'Expo en mode tunnel. Scanne le QR code avec l'iPhone.
echo Laisse cette fenetre ouverte : apres un Pull dans GitHub Desktop,
echo rouvre simplement l'app sur l'iPhone.
echo.
call npx expo start --tunnel ngrok
pause
exit /b 0

:onedrive
echo.
echo Ce dossier est dans OneDrive : Expo ne peut pas y fonctionner, erreur EINVAL.
echo Utilise la copie du projet dans C:\Dev\sportner-appli
echo et lance le fichier Lancer Sportner qui s'y trouve.
echo.
pause
exit /b 1

:no_folder
echo Dossier sportner-mobile introuvable a cote de ce fichier.
pause
exit /b 1

:install_failed
echo.
echo L'installation des dependances a echoue. Copie le message ci-dessus a Claude.
pause
exit /b 1
