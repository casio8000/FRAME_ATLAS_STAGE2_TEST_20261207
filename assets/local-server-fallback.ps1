param(
    [Parameter(Mandatory = $true)]
    [string]$RootDir,
    [int]$Port = 63325
)

$ErrorActionPreference = "Stop"
$BindPrefix = "http://127.0.0.1:$Port/"

if (-not (Test-Path -LiteralPath $RootDir)) {
    Write-Host "[오류] 실행 폴더를 찾을 수 없습니다: $RootDir" -ForegroundColor Red
    exit 1
}

$ResolvedRoot = (Resolve-Path -LiteralPath $RootDir).Path.TrimEnd('\', '/')

$MimeTypes = @{
    ".html"        = "text/html; charset=utf-8"
    ".htm"         = "text/html; charset=utf-8"
    ".js"          = "application/javascript; charset=utf-8"
    ".mjs"         = "application/javascript; charset=utf-8"
    ".css"         = "text/css; charset=utf-8"
    ".json"        = "application/json; charset=utf-8"
    ".webmanifest" = "application/manifest+json; charset=utf-8"
    ".pdf"         = "application/pdf"
    ".svg"         = "image/svg+xml; charset=utf-8"
    ".png"         = "image/png"
    ".jpg"         = "image/jpeg"
    ".jpeg"        = "image/jpeg"
    ".webp"        = "image/webp"
    ".gif"         = "image/gif"
    ".ico"         = "image/x-icon"
    ".txt"         = "text/plain; charset=utf-8"
    ".md"          = "text/markdown; charset=utf-8"
    ".woff2"       = "font/woff2"
    ".woff"        = "font/woff"
}

$Listener = New-Object System.Net.HttpListener
$Listener.Prefixes.Add($BindPrefix)

try {
    $Listener.Start()
} catch {
    Write-Host ""
    Write-Host "[실패] Windows PowerShell 로컬 서버를 시작하지 못했습니다." -ForegroundColor Red
    Write-Host "원인: $($_.Exception.Message)" -ForegroundColor Yellow
    Write-Host "안내: 현재 Windows 계정 정책 또는 시스템 설정에서 HttpListener 사용이 제한되었을 수 있습니다."
    Write-Host "해결: Python 3(https://www.python.org/downloads/)을 설치한 뒤 start_windows.bat을 다시 실행해 주세요."
    exit 2
}

Write-Host "[안내] Python이 없어 Windows 기본 PowerShell 로컬 서버로 실행 중입니다." -ForegroundColor Cyan
Write-Host "[접속 주소] $BindPrefix" -ForegroundColor Green
Write-Host "[종료 방법] 이 창에서 Ctrl+C 를 누르거나 창을 닫으면 서버가 안전하게 종료됩니다." -ForegroundColor Yellow
Write-Host ""

try {
    while ($Listener.IsListening) {
        $Context = $null
        try {
            $Context = $Listener.GetContext()
        } catch [System.Net.HttpListenerException] {
            break
        } catch [System.ObjectDisposedException] {
            break
        }

        if ($null -eq $Context) { continue }

        $Response = $Context.Response
        try {
            $RawUrl = $Context.Request.Url.AbsolutePath
            $DecodedPath = [System.Uri]::UnescapeDataString($RawUrl)
            $RelPath = $DecodedPath.TrimStart('/')
            if ([string]::IsNullOrWhiteSpace($RelPath)) {
                $RelPath = "index.html"
            }
            $RelPath = $RelPath.Replace('/', '\')

            if ($RelPath -match '(^|\\)\.\.(\\|$)') {
                $Response.StatusCode = 403
                $Bytes = [System.Text.Encoding]::UTF8.GetBytes("403 Forbidden")
                $Response.ContentType = "text/plain; charset=utf-8"
                $Response.ContentLength64 = $Bytes.Length
                $Response.OutputStream.Write($Bytes, 0, $Bytes.Length)
                continue
            }

            $CandidatePath = Join-Path $ResolvedRoot $RelPath
            if ((Test-Path -LiteralPath $CandidatePath -PathType Container)) {
                $CandidatePath = Join-Path $CandidatePath "index.html"
            }

            if (-not (Test-Path -LiteralPath $CandidatePath -PathType Leaf)) {
                $Response.StatusCode = 404
                $Bytes = [System.Text.Encoding]::UTF8.GetBytes("404 Not Found")
                $Response.ContentType = "text/plain; charset=utf-8"
                $Response.ContentLength64 = $Bytes.Length
                $Response.OutputStream.Write($Bytes, 0, $Bytes.Length)
                continue
            }

            $FullCandidate = [System.IO.Path]::GetFullPath($CandidatePath)
            if (-not $FullCandidate.StartsWith($ResolvedRoot, [System.StringComparison]::OrdinalIgnoreCase)) {
                $Response.StatusCode = 403
                $Bytes = [System.Text.Encoding]::UTF8.GetBytes("403 Forbidden")
                $Response.ContentType = "text/plain; charset=utf-8"
                $Response.ContentLength64 = $Bytes.Length
                $Response.OutputStream.Write($Bytes, 0, $Bytes.Length)
                continue
            }

            $Ext = [System.IO.Path]::GetExtension($FullCandidate).ToLowerInvariant()
            if ($MimeTypes.ContainsKey($Ext)) {
                $Response.ContentType = $MimeTypes[$Ext]
            } else {
                $Response.ContentType = "application/octet-stream"
            }
            $Response.Headers["Cache-Control"] = "no-store"

            $FileBytes = [System.IO.File]::ReadAllBytes($FullCandidate)
            $Response.StatusCode = 200
            $Response.ContentLength64 = $FileBytes.Length
            if ($Context.Request.HttpMethod -ne "HEAD" -and $FileBytes.Length -gt 0) {
                $Response.OutputStream.Write($FileBytes, 0, $FileBytes.Length)
            }
        } catch {
            try {
                $Response.StatusCode = 500
            } catch {}
        } finally {
            try { $Response.OutputStream.Close() } catch {}
            try { $Response.Close() } catch {}
        }
    }
} finally {
    if ($Listener.IsListening) {
        $Listener.Stop()
    }
    $Listener.Close()
}
