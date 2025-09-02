@echo off
echo ============================================
echo    ProgramaCopilot - Iniciando Servicios
echo ============================================
echo.

echo [1/3] Activando entorno virtual...
call .venv\Scripts\activate.bat

echo [2/3] Iniciando servidor Flask (APIs)...
echo Backend disponible en: http://localhost:5000
start "Flask API Server" cmd /k "python run.py"

echo [3/3] Esperando 3 segundos antes de iniciar el servidor web...
timeout /t 3 /nobreak > nul

echo Iniciando servidor web (Interfaz)...
echo Frontend disponible en: http://localhost:8000
cd web
start "Web Server" cmd /k "python -m http.server 8000"

echo.
echo ============================================
echo   Servicios iniciados exitosamente!
echo ============================================
echo   Frontend: http://localhost:8000
echo   Backend:  http://localhost:5000
echo   Swagger:  http://localhost:5000/
echo ============================================
echo.
echo Presiona cualquier tecla para abrir el navegador...
pause > nul

echo Abriendo navegador...
start http://localhost:8000

echo.
echo Para detener los servicios, cierra las ventanas de comandos.
pause
