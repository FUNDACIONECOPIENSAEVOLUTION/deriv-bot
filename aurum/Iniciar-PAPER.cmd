@echo off
setlocal
cd /d "%~dp0" || exit /b 1
where node.exe >nul 2>&1 || goto error
node.exe --test seguimiento.test.cjs || goto error
echo PAPER virtual. Ctrl+C para detener. No utiliza cuentas ni envia ordenes.
node.exe seguimiento.cjs --watch
if errorlevel 1 goto error
pause
exit /b 0
:error
echo No se pudo iniciar. Revise Node 22 o superior y los archivos extraidos.
pause
exit /b 1
