@echo off
echo ============================================
echo    ProgramaCopilot - Deteniendo Servicios
echo ============================================
echo.

echo Deteniendo procesos Python...

REM Detener procesos Python que usen run.py
for /f "tokens=2" %%i in ('tasklist /fi "imagename eq python.exe" /fo csv ^| find "python.exe"') do (
    echo Verificando proceso %%i...
    wmic process where "processid=%%i and commandline like '%%run.py%%'" delete 2>nul
)

REM Detener procesos Python que usen http.server
for /f "tokens=2" %%i in ('tasklist /fi "imagename eq python.exe" /fo csv ^| find "python.exe"') do (
    echo Verificando proceso %%i...
    wmic process where "processid=%%i and commandline like '%%http.server%%'" delete 2>nul
)

echo.
echo ============================================
echo     Servicios detenidos exitosamente!
echo ============================================
pause
