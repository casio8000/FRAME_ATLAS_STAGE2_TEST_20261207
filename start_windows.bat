@echo off
setlocal EnableExtensions DisableDelayedExpansion
chcp 65001 >nul 2>nul
title FRAME ATLAS 3.0 로컬 실행기 (127.0.0.1:63325)

pushd "%~dp0"
if errorlevel 1 (
    echo [오류] 현재 폴더로 이동하지 못했습니다.
    echo 경로: %~dp0
    pause
    exit /b 1
)

set "FA_HOST=127.0.0.1"
set "FA_PORT=63325"
set "FA_URL=http://%FA_HOST%:%FA_PORT%/"

if not exist "index.html" (
    echo [오류] index.html 파일을 찾을 수 없습니다.
    echo 압축을 완전히 푼 폴더 안에서 start_windows.bat을 실행해 주세요.
    popd
    pause
    exit /b 1
)

echo ============================================================
echo   FRAME ATLAS 3.0 로컬 서버 시작 준비
echo ============================================================
echo   작업 폴더 : %CD%
echo   고정 주소 : %FA_URL%
echo   보안 범위 : 이 PC 내부(127.0.0.1)에서만 접속 가능
echo ============================================================
echo.

REM 1. 고정 포트(63325) 점유 여부 확인 (기존 프로세스 강제 종료 금지)
powershell -NoProfile -ExecutionPolicy Bypass -Command "$c = New-Object System.Net.Sockets.TcpClient; try { $iar = $c.BeginConnect('%FA_HOST%', %FA_PORT%, $null, $null); if ($iar.AsyncWaitHandle.WaitOne(400, $false)) { $c.EndConnect($iar); exit 0 } else { exit 1 } } catch { exit 1 } finally { $c.Close() }" >nul 2>nul
if %ERRORLEVEL% EQU 0 (
    echo [포트 충돌] %FA_HOST%:%FA_PORT% 포트가 이미 사용 중입니다.
    echo.
    echo 원인:
    echo   - 이미 다른 FRAME ATLAS 실행 창이 열려 있거나
    echo   - 다른 프로그램이 %FA_PORT% 포트를 사용 중입니다.
    echo.
    echo 해결 방법:
    echo   1^) 기존에 열려 있던 FRAME ATLAS 실행 창을 닫고 다시 실행해 주세요.
    echo   2^) 이미 서버가 실행 중이라면 브라우저에서 %FA_URL% 로 바로 접속해 보세요.
    echo   3^) 저장소^(localStorage / IndexedDB^)가 분리되지 않도록 포트를 자동 변경하지 않습니다.
    echo.
    popd
    pause
    exit /b 1
)

REM 2. Python 실행 환경 확인 (py -3 우선 -> python)
set "FA_RUNNER="
where py >nul 2>nul
if %ERRORLEVEL% EQU 0 (
    py -3 -c "import http.server" >nul 2>nul
    if %ERRORLEVEL% EQU 0 set "FA_RUNNER=PY3"
)

if not defined FA_RUNNER (
    where python >nul 2>nul
    if %ERRORLEVEL% EQU 0 (
        python -c "import http.server" >nul 2>nul
        if %ERRORLEVEL% EQU 0 set "FA_RUNNER=PYTHON"
    )
)

REM 3. 서버 준비 및 HTTP 200 응답 확인 후 브라우저 열기 (백그라운드 대기)
start "" /b powershell -NoProfile -ExecutionPolicy Bypass -Command "$u='%FA_URL%index.html'; $openUrl='%FA_URL%'; $ok=$false; for($i=0;$i -lt 40;$i++){ Start-Sleep -Milliseconds 250; try{ $req=[System.Net.HttpWebRequest]::Create($u); $req.Method='HEAD'; $req.Timeout=800; $res=$req.GetResponse(); if([int]$res.StatusCode -eq 200){ $res.Close(); $ok=$true; break }; $res.Close() }catch{} }; if($ok){ try{ Start-Process 'msedge.exe' $openUrl }catch{ Start-Process $openUrl } }"

if "%FA_RUNNER%"=="PY3" (
    echo [실행 엔진] Python ^(py -3 -m http.server^)
    echo [접속 주소] %FA_URL%
    echo [종료 방법] 이 창에서 Ctrl+C 를 누르거나 창을 닫으면 서버가 안전하게 종료됩니다.
    echo.
    py -3 -m http.server %FA_PORT% --bind %FA_HOST%
    goto :after_server
)

if "%FA_RUNNER%"=="PYTHON" (
    echo [실행 엔진] Python ^(python -m http.server^)
    echo [접속 주소] %FA_URL%
    echo [종료 방법] 이 창에서 Ctrl+C 를 누르거나 창을 닫으면 서버가 안전하게 종료됩니다.
    echo.
    python -m http.server %FA_PORT% --bind %FA_HOST%
    goto :after_server
)

REM 4. Python 미설치 시 Windows 기본 PowerShell 대체 서버 실행
echo [안내] Python이 감지되지 않아 Windows 기본 PowerShell 서버로 전환합니다.
echo.
powershell -NoProfile -ExecutionPolicy Bypass -File "%CD%\assets\local-server-fallback.ps1" -RootDir "%CD%" -Port %FA_PORT%

:after_server
set "FA_EXIT=%ERRORLEVEL%"
echo.
if not "%FA_EXIT%"=="0" (
    echo [안내] 서버가 종료되었습니다. ^(종료 코드: %FA_EXIT%^)
    pause
) else (
    echo [안내] 서버가 안전하게 종료되었습니다.
)
popd
endlocal
exit /b %FA_EXIT%
