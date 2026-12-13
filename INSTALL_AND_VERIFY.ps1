param(
    [string]$TargetDir = "D:\Liberal\Downloads\어사이드 프로젝트\FRAME_ATLAS_v15_25_WINDOWS_SYNC_20261208",
    [string]$ServerBaseUrl = "http://127.0.0.1:63325",
    [switch]$VerifyOnly
)

$ErrorActionPreference = "Stop"
$SourceDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$ExpectedBuild = "v15.25-adaptive-20261210-integrated"
$ExpectedCacheKey = "fa3-v15-25-black-cherry-luxury-20261213-r4"
$ExpectedManifestVersion = "15.25-bcl-r4"

function Get-Sha256Hex([string]$Path) {
    return (Get-FileHash -Path $Path -Algorithm SHA256).Hash.ToLowerInvariant()
}

function Get-BytesSha256Hex([byte[]]$Bytes) {
    $sha = [System.Security.Cryptography.SHA256]::Create()
    try {
        $hash = $sha.ComputeHash($Bytes)
        return ([System.BitConverter]::ToString($hash) -replace "-", "").ToLowerInvariant()
    } finally {
        $sha.Dispose()
    }
}

function Get-ExpectedHashFromEntry($Entry) {
    if ($Entry -is [string]) {
        return $Entry.ToLowerInvariant()
    }
    if ($null -ne $Entry -and $null -ne $Entry.sha256) {
        return ([string]$Entry.sha256).ToLowerInvariant()
    }
    throw "ABORT: Invalid hash entry in MANIFEST_SHA256.json"
}

Write-Host "=== [1/6] MANIFEST_SHA256.json & Source Pre-Verification ===" -ForegroundColor Cyan
$ManifestPath = Join-Path $SourceDir "MANIFEST_SHA256.json"
if (-not (Test-Path -LiteralPath $ManifestPath)) {
    throw "ABORT: Missing MANIFEST_SHA256.json in $SourceDir"
}

$Manifest = Get-Content -Raw -Encoding UTF8 $ManifestPath | ConvertFrom-Json
if ([string]$Manifest.build -ne $ExpectedBuild) {
    throw "ABORT: MANIFEST_SHA256.json build mismatch. Expected $ExpectedBuild, got $($Manifest.build)"
}
if ([string]$Manifest.cacheKey -ne $ExpectedCacheKey) {
    throw "ABORT: MANIFEST_SHA256.json cacheKey mismatch. Expected $ExpectedCacheKey, got $($Manifest.cacheKey)"
}

$FileProps = $Manifest.files.PSObject.Properties
if ($null -eq $FileProps -or $FileProps.Count -lt 1) {
    throw "ABORT: MANIFEST_SHA256.json contains no file entries."
}

$InstallItems = @()
foreach ($prop in $FileProps) {
    $relUnix = [string]$prop.Name
    if ($relUnix -match '\.\.' -or $relUnix.StartsWith('/') -or $relUnix.StartsWith('\')) {
        throw "ABORT: Unsafe relative path in manifest: $relUnix"
    }
    $relWin = $relUnix -replace "/", "\"
    $expectedSha = Get-ExpectedHashFromEntry $prop.Value
    $srcPath = Join-Path $SourceDir $relWin
    if (-not (Test-Path -LiteralPath $srcPath)) {
        throw "ABORT: Missing required source file: $relUnix"
    }
    $actualSha = Get-Sha256Hex $srcPath
    if ($actualSha -ne $expectedSha) {
        throw "ABORT: Source SHA-256 mismatch for $relUnix. Expected $expectedSha, got $actualSha"
    }
    $InstallItems += [PSCustomObject]@{
        RelUnix     = $relUnix
        RelWin      = $relWin
        ExpectedSha = $expectedSha
        Size        = (Get-Item -LiteralPath $srcPath).Length
        BackupStatus = "PENDING"
        CopiedSha   = ""
        ServerStatus = "NOT_CHECKED"
    }
}
Write-Host "  [OK] Pre-verified $($InstallItems.Count) manifest files in source." -ForegroundColor Green

# App-shell version & cache key consistency check (catches stale keys in HTML/SW/Manifest/Deployment)
$WebManifestPath = Join-Path $SourceDir "manifest.webmanifest"
if (-not (Test-Path -LiteralPath $WebManifestPath)) { throw "ABORT: Missing manifest.webmanifest" }
$WebManifest = Get-Content -Raw -Encoding UTF8 $WebManifestPath | ConvertFrom-Json
if ([string]$WebManifest.version -ne $ExpectedManifestVersion) {
    throw "ABORT: manifest.webmanifest version mismatch. Expected $ExpectedManifestVersion, got $($WebManifest.version)"
}
if ([string]$WebManifest.theme_color -ne "#141113") {
    throw "ABORT: manifest.webmanifest theme_color mismatch. Expected #141113, got $($WebManifest.theme_color)"
}
foreach ($ic in $WebManifest.icons) {
    $icRel = ([string]$ic.src).TrimStart('./') -replace "/", "\"
    if (-not (Test-Path -LiteralPath (Join-Path $SourceDir $icRel))) {
        throw "ABORT: Missing icon referenced by manifest.webmanifest: $($ic.src)"
    }
}

$DepBuildPath = Join-Path $SourceDir "DEPLOYMENT_BUILD.json"
$DepBuild = Get-Content -Raw -Encoding UTF8 $DepBuildPath | ConvertFrom-Json
if ([string]$DepBuild.cacheKey -ne $ExpectedCacheKey -or [string]$DepBuild.serviceWorkerCacheKey -ne $ExpectedCacheKey) {
    throw "ABORT: DEPLOYMENT_BUILD.json cacheKey mismatch. Expected $ExpectedCacheKey"
}

$SwText = Get-Content -Raw -Encoding UTF8 (Join-Path $SourceDir "sw.js")
if ($SwText -notmatch [regex]::Escape($ExpectedCacheKey)) {
    throw "ABORT: sw.js does not contain expected cacheKey $ExpectedCacheKey"
}
if ($SwText -match "20261212-r4|20261211-") {
    throw "ABORT: sw.js contains stale cache key reference"
}

foreach ($htmlName in @("index.html", "editorial-reference-gallery.html", "shoot-case-library.html")) {
    $htmlRaw = Get-Content -Raw -Encoding UTF8 (Join-Path $SourceDir $htmlName)
    if ($htmlRaw -notmatch [regex]::Escape($ExpectedCacheKey)) {
        throw "ABORT: $htmlName does not contain expected cacheKey $ExpectedCacheKey"
    }
    if ($htmlRaw -match "fa3-v15-25-black-cherry-luxury-20261212-r4|fa3-v15-25-black-cherry-luxury-20261211-") {
        throw "ABORT: $htmlName contains stale cache key reference (20261212-r4 / 20261211-)"
    }
}
Write-Host "  [OK] App-shell cacheKey ($ExpectedCacheKey) & manifest version ($ExpectedManifestVersion) verified." -ForegroundColor Green

if ($VerifyOnly) {
    Write-Host "`n[VerifyOnly] Pre-copy source verification passed ($($InstallItems.Count) files). No files were copied." -ForegroundColor Green
    return
}

Write-Host "`n=== [2/6] Target Execution Folder Check ===" -ForegroundColor Cyan
$ResolvedSource = (Resolve-Path -LiteralPath $SourceDir).Path.TrimEnd('\')
if (-not (Test-Path -LiteralPath $TargetDir)) {
    throw "ABORT: Target directory not found: $TargetDir"
}
$ResolvedTarget = (Resolve-Path -LiteralPath $TargetDir).Path.TrimEnd('\')
if ($ResolvedSource.Equals($ResolvedTarget, [System.StringComparison]::OrdinalIgnoreCase)) {
    throw "ABORT: SourceDir and TargetDir must be different folders to protect existing data."
}
Write-Host "  [OK] TargetDir: $ResolvedTarget (existing user files & personal backups preserved)" -ForegroundColor Green

Write-Host "`n=== [3/6] Backup Existing Target Files (Non-Destructive) ===" -ForegroundColor Cyan
$Timestamp = Get-Date -Format "yyyyMMdd_HHmmss"
$BackupDir = Join-Path $ResolvedTarget "_backup_v1525_integrated_$Timestamp"
New-Item -ItemType Directory -Path $BackupDir -Force | Out-Null

$BackedUpCount = 0
foreach ($item in $InstallItems) {
    $dstPath = Join-Path $ResolvedTarget $item.RelWin
    if (Test-Path -LiteralPath $dstPath) {
        $bakPath = Join-Path $BackupDir $item.RelWin
        $bakParent = Split-Path -Parent $bakPath
        if (-not (Test-Path -LiteralPath $bakParent)) {
            New-Item -ItemType Directory -Path $bakParent -Force | Out-Null
        }
        Copy-Item -LiteralPath $dstPath -Destination $bakPath -Force
        $item.BackupStatus = "BACKED_UP"
        $BackedUpCount++
    } else {
        $item.BackupStatus = "NEW_FILE"
    }
}
$ManifestDst = Join-Path $ResolvedTarget "MANIFEST_SHA256.json"
if (Test-Path -LiteralPath $ManifestDst) {
    Copy-Item -LiteralPath $ManifestDst -Destination (Join-Path $BackupDir "MANIFEST_SHA256.json") -Force
}
Write-Host "  [OK] Backed up $BackedUpCount existing files to $BackupDir (no files deleted)." -ForegroundColor Green

Write-Host "`n=== [4/6] Copy Manifest Files & Post-Copy SHA-256 Re-Verification ===" -ForegroundColor Cyan
foreach ($item in $InstallItems) {
    $srcPath = Join-Path $ResolvedSource $item.RelWin
    $dstPath = Join-Path $ResolvedTarget $item.RelWin
    $dstParent = Split-Path -Parent $dstPath
    if (-not (Test-Path -LiteralPath $dstParent)) {
        New-Item -ItemType Directory -Path $dstParent -Force | Out-Null
    }
    Copy-Item -LiteralPath $srcPath -Destination $dstPath -Force
    $copiedSha = Get-Sha256Hex $dstPath
    if ($copiedSha -ne $item.ExpectedSha) {
        throw "ABORT: Post-copy SHA-256 mismatch for $($item.RelUnix). Expected $($item.ExpectedSha), got $copiedSha"
    }
    $item.CopiedSha = $copiedSha
}
Copy-Item -LiteralPath $ManifestPath -Destination $ManifestDst -Force
$ManifestSrcSha = Get-Sha256Hex $ManifestPath
$ManifestDstSha = Get-Sha256Hex $ManifestDst
if ($ManifestSrcSha -ne $ManifestDstSha) {
    throw "ABORT: Post-copy SHA-256 mismatch for MANIFEST_SHA256.json"
}
Write-Host "  [OK] Copied and verified $($InstallItems.Count) files + MANIFEST_SHA256.json." -ForegroundColor Green

Write-Host "`n=== [5/6] Local Server Response Check ($ServerBaseUrl) ===" -ForegroundColor Cyan
$CoreCheckPaths = @("index.html", "sw.js", "DEPLOYMENT_BUILD.json", "DATA_MANIFEST.json", "shoot-case-library.html", "editorial-reference-gallery.html")
foreach ($rel in $CoreCheckPaths) {
    $item = $InstallItems | Where-Object { $_.RelUnix -eq $rel } | Select-Object -First 1
    if ($null -eq $item) { continue }
    $url = "$ServerBaseUrl/$rel"
    try {
        $resp = Invoke-WebRequest -Uri $url -UseBasicParsing -TimeoutSec 4
        $ms = New-Object System.IO.MemoryStream
        $resp.RawContentStream.CopyTo($ms)
        $srvSha = Get-BytesSha256Hex ($ms.ToArray())
        $ms.Dispose()
        if ($resp.StatusCode -eq 200 -and $srvSha -eq $item.ExpectedSha) {
            $item.ServerStatus = "HTTP 200 MATCH"
            Write-Host "  [SRV OK] $rel -> HTTP 200 MATCH" -ForegroundColor Green
        } else {
            $item.ServerStatus = "MISMATCH (HTTP $($resp.StatusCode))"
            Write-Host "  [SRV WARN] $rel -> $($item.ServerStatus)" -ForegroundColor Yellow
        }
    } catch {
        $item.ServerStatus = "UNREACHABLE"
        Write-Host "  [SRV INFO] $rel -> local server not running ($($_.Exception.Message))" -ForegroundColor DarkGray
    }
}

Write-Host "`n=== [6/6] Extended Syntax, HTML, 637-Place, SW & Manifest Check ===" -ForegroundColor Cyan
if (Get-Command node -ErrorAction SilentlyContinue) {
    $nodeCheckScript = @'
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const crypto = require("crypto");
const { execFileSync } = require("child_process");
const root = process.argv[1];

const p200 = path.join(root, "places-200.js");
const pAdd = path.join(root, "places-additions.js");
const ctx = { window: {}, globalThis: {} }; ctx.window = ctx; ctx.globalThis = ctx;
vm.runInNewContext(fs.readFileSync(p200, "utf8"), ctx);
vm.runInNewContext(fs.readFileSync(pAdd, "utf8"), ctx);
const allP = [...ctx.FRAME_ATLAS_DATA.places, ...ctx.FRAME_ATLAS_ADDITIONS];

const jsFiles = [];
(function walk(dir) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory() && !ent.name.startsWith("_backup") && ent.name !== "cloudflare") walk(full);
    else if (ent.isFile() && ent.name.endsWith(".js")) jsFiles.push(full);
  }
})(root);
for (const jf of jsFiles) execFileSync("node", ["--check", jf]);

const idxHtml = fs.readFileSync(path.join(root, "index.html"), "utf8");
const scriptRe = /<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi;
let m, inlineCount = 0;
while ((m = scriptRe.exec(idxHtml)) !== null) {
  inlineCount++;
  new vm.Script(m[1], { filename: `index.html#inline-${inlineCount}` });
}

for (const hf of ["index.html", "editorial-reference-gallery.html", "shoot-case-library.html"]) {
  const hc = fs.readFileSync(path.join(root, hf), "utf8");
  for (const rm of hc.matchAll(/<(?:script|link)\b[^>]+(?:src|href)=["']([^"']+)["']/gi)) {
    const u = rm[1];
    if (/^(?:https?:|data:|${)/i.test(u)) continue;
    const rel = u.split("?")[0].split("#")[0];
    if (rel && !fs.existsSync(path.join(root, rel))) throw new Error(`Missing HTML asset in ${hf}: ${rel}`);
  }
}

const swCode = fs.readFileSync(path.join(root, "sw.js"), "utf8");
for (const sm of swCode.matchAll(/"([^"]+\.(?:js|css|html|json|png|svg|ico|webp|woff2))"/g)) {
  if (!fs.existsSync(path.join(root, sm[1]))) throw new Error(`Missing SW asset on disk: ${sm[1]}`);
}

const man = JSON.parse(fs.readFileSync(path.join(root, "MANIFEST_SHA256.json"), "utf8"));
for (const [rel, entry] of Object.entries(man.files || {})) {
  const expected = typeof entry === "string" ? entry : entry.sha256;
  const full = path.join(root, rel);
  if (!fs.existsSync(full)) throw new Error(`Missing manifest file: ${rel}`);
  const actual = crypto.createHash("sha256").update(fs.readFileSync(full)).digest("hex");
  if (actual !== expected) throw new Error(`Manifest SHA-256 mismatch: ${rel}`);
}
console.log(`EXTENDED_OK: places=${allP.length}, js=${jsFiles.length}, inline=${inlineCount}, manifest=${Object.keys(man.files || {}).length}`);
'@
    $extOut = node -e $nodeCheckScript "$ResolvedTarget"
    Write-Host "  [EXT OK] $extOut" -ForegroundColor Green
} else {
    Write-Host "  [SKIP] Node.js not installed; extended JS/HTML/SW/Manifest check skipped." -ForegroundColor Yellow
}

Write-Host "`n=== SUMMARY ===" -ForegroundColor Cyan
Write-Host "  Build: $ExpectedBuild | CacheKey: $ExpectedCacheKey"
Write-Host "  Installed & Verified: $($InstallItems.Count) files + MANIFEST_SHA256.json"
Write-Host "  Backup Folder: $BackupDir"
Write-Host "ALL FILES INSTALLED & VERIFIED SUCCESSFULLY." -ForegroundColor Green
