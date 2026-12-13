@echo off
setlocal EnableExtensions
cd /d "%~dp0"

set "SERVER_DIR=%~dp0server"
set "HEALTH_URL=http://127.0.0.1:8090/api/health"
set "HOME_URL=http://127.0.0.1:8090/"

echo [0/4] Checking whether the server is already running ...
powershell -NoProfile -ExecutionPolicy Bypass -Command "try { $r = Invoke-WebRequest -UseBasicParsing -Uri '%HEALTH_URL%' -TimeoutSec 2; if ($r.StatusCode -eq 200) { exit 0 } } catch {}; exit 1"
if not errorlevel 1 (
  echo     Server already running. Opening %HOME_URL%
  start "" "%HOME_URL%"
  ping -n 3 127.0.0.1 >nul
  exit /b 0
)

echo [1/4] Checking MySQL 127.0.0.1:3306 ...
powershell -NoProfile -ExecutionPolicy Bypass -Command "try { $c = New-Object Net.Sockets.TcpClient; $c.Connect('127.0.0.1', 3306); $c.Close(); exit 0 } catch { exit 1 }"
if errorlevel 1 (
  echo     MySQL is not reachable. Start MySQL80 first:
  echo         net start MySQL80
  pause
  exit /b 1
)

echo [2/4] Building Spring Boot server ...
pushd "%SERVER_DIR%"
call mvnw.cmd -q -DskipTests package
set "BUILD_RC=%ERRORLEVEL%"
popd
if not "%BUILD_RC%"=="0" (
  echo     Build failed. Check the output above.
  pause
  exit /b 1
)

echo [3/4] Starting server ...
start "Mobile-E2 Server" cmd /k call "%SERVER_DIR%\run.cmd"

echo [4/4] Waiting for %HEALTH_URL% ...
powershell -NoProfile -ExecutionPolicy Bypass -Command "$deadline = (Get-Date).AddSeconds(90); while ((Get-Date) -lt $deadline) { try { $r = Invoke-WebRequest -UseBasicParsing -Uri '%HEALTH_URL%' -TimeoutSec 2; if ($r.StatusCode -eq 200) { exit 0 } } catch {}; Start-Sleep -Milliseconds 500 }; exit 1"
if errorlevel 1 (
  echo     Server did not become ready in 90 seconds. See the server window for details.
  pause
  exit /b 1
)

echo     Server ready. Opening %HOME_URL%
start "" "%HOME_URL%"
ping -n 4 127.0.0.1 >nul
exit /b 0
