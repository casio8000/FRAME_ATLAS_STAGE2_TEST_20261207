param(
  [string]$Bucket = "frame-atlas-data",
  [switch]$DryRun
)

$ErrorActionPreference = "Stop"
$RootDir = Split-Path -Parent $PSScriptRoot
$ManifestPath = Join-Path $RootDir "DATA_MANIFEST.json"

if (-not (Test-Path $ManifestPath)) {
  throw "DATA_MANIFEST.json 파일을 찾을 수 없습니다: $ManifestPath"
}

$manifest = Get-Content -Raw -Encoding UTF8 $ManifestPath | ConvertFrom-Json
$items = @("DATA_MANIFEST.json") + @($manifest.files.PSObject.Properties.Name)

Write-Host "FRAME ATLAS Cloudflare R2 데이터 업로드 대상: $($items.Count)개 파일" -ForegroundColor Cyan

foreach ($rel in $items) {
  $full = Join-Path $RootDir ($rel -replace "/", "\")
  if (-not (Test-Path $full)) {
    throw "누락된 데이터 파일: $rel"
  }
  $remoteKey = "$Bucket/$rel"
  if ($DryRun) {
    Write-Host "[DRY-RUN] wrangler r2 object put $remoteKey --file $full --remote"
  } else {
    Write-Host "Uploading $rel ..."
    npx wrangler r2 object put $remoteKey --file $full --remote | Out-Null
  }
}

Write-Host "완료: $($items.Count)개 데이터 파일 처리 완료." -ForegroundColor Green
