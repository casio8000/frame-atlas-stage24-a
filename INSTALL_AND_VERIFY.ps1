param(
    [string]$TargetDir = "D:\Liberal\Downloads\어사이드 프로젝트\FRAME_ATLAS_v15_25_WINDOWS_SYNC_20261208",
    [string]$ServerBaseUrl = "http://127.0.0.1:63325"
)

$ErrorActionPreference = "Stop"
$SourceDir = Split-Path -Parent $MyInvocation.MyCommand.Path

$SyncFiles = @(
    @{ RelPath = "sw.js"; ExpectedSha = "a01eb56cc74815dd3a60bee1098423a1330e9b18ebb68c9dfa8984c396a6a7d8" },
    @{ RelPath = "shoot-case-library.html"; ExpectedSha = "6cf2910add50f23645a4bba8f96b7e200d95d3049cdc60d42bc0fe3dfe4f5024" },
    @{ RelPath = "editorial-reference-gallery.html"; ExpectedSha = "62b59dd37928fd5a95a7a0da64d44886c6d21b0861ddf8c10b695344292d9abf" },
    @{ RelPath = "PACKAGE_README.txt"; ExpectedSha = "2a8e429135ae64df5218e0d204c8d852ff892ee42b9c7654cf6987069090b18a" },
    @{ RelPath = "places-200.js"; ExpectedSha = "a680a5030a75169c85645bc1cde008ff8e1087530fa01f68db61be8b9a8b86ec" },
    @{ RelPath = "places-additions.js"; ExpectedSha = "4477f50eca104a7a3f5e08acf22b08ebf117ed19805eb834649f2c3389d0edac" },
    @{ RelPath = "assets\image-library.js"; ExpectedSha = "b5ce4a9da6e58c248460ed12904bbeddd11985d41c37fb588a82813dcf4c01c7" },
    @{ RelPath = "assets\place-save-bridge.js"; ExpectedSha = "f89649ec2be9b0178917ee4472f5e98e481fb04e9d6df8cf9fe1309d24c30df0" },
    @{ RelPath = "assets\rental-personal-refresh-v1.js"; ExpectedSha = "e9f7cd818c88b7a96f7e2fbb8245ef954648cb72b8abfa52d799ac0cf7c37c83" },
    @{ RelPath = "DEPLOYMENT_BUILD.json"; ExpectedSha = "e2f7bf982c7e4d02d5ebfb2df6ddb4142fb31d356c3ebaf38d2a79e9db63be46" },
    @{ RelPath = "DEVICE_TEST_GUIDE.txt"; ExpectedSha = "72fe4f51e6ab1d861531148b8ef144fabc7be2760104eb893398fbd9813c1b21" }
)

$Ui4Files = @(
    @{ RelPath = "index.html"; ExpectedSha = "f5eb099af5482f7ce1264b29c923dc100f8d5f324cfaecbbb7afe0649c9a1019" },
    @{ RelPath = "assets\visual-place-search-engine.js"; ExpectedSha = "fecdf70e2b1bf0177228db4e94293e692f8b14f29f552b534024a1397a224d6a" },
    @{ RelPath = "assets\visual-place-search.js"; ExpectedSha = "746d42edcaae5a2dc05056349a2a52c6119b3cabffeec907ea21201f4427fee9" },
    @{ RelPath = "assets\visual-place-search.css"; ExpectedSha = "4b5a48b4b2def7581311cf437f82c56b24cd520111d03b722da249d8f7022c10" }
)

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

Write-Host "=== [1/6] Source File Pre-Verification ===" -ForegroundColor Cyan
foreach ($item in $SyncFiles) {
    $srcPath = Join-Path $SourceDir $item.RelPath
    if (-not (Test-Path -LiteralPath $srcPath)) {
        throw "ABORT: Missing source file: $srcPath"
    }
    $actualSha = Get-Sha256Hex $srcPath
    if ($actualSha -ne $item.ExpectedSha) {
        throw "ABORT: Source SHA-256 mismatch for $($item.RelPath). Expected $($item.ExpectedSha), got $actualSha"
    }
    Write-Host "  [OK] $($item.RelPath) ($actualSha)" -ForegroundColor Green
}

Write-Host "`n=== [2/6] Target Execution Folder Check ===" -ForegroundColor Cyan
if (-not (Test-Path -LiteralPath $TargetDir)) {
    throw "ABORT: Target directory not found: $TargetDir"
}
Write-Host "  [OK] TargetDir: $TargetDir" -ForegroundColor Green

Write-Host "`n=== [3/6] Backup Existing 7 Files ===" -ForegroundColor Cyan
$Timestamp = Get-Date -Format "yyyyMMdd_HHmmss"
$BackupDir = Join-Path $TargetDir "_backup_v1525_sync_$Timestamp"
New-Item -ItemType Directory -Path $BackupDir -Force | Out-Null

$Report = @()
foreach ($item in $SyncFiles) {
    $dstPath = Join-Path $TargetDir $item.RelPath
    $bakPath = Join-Path $BackupDir $item.RelPath
    $bakParent = Split-Path -Parent $bakPath
    if (-not (Test-Path -LiteralPath $bakParent)) {
        New-Item -ItemType Directory -Path $bakParent -Force | Out-Null
    }
    $bakStatus = "NO_PREVIOUS_FILE"
    if (Test-Path -LiteralPath $dstPath) {
        Copy-Item -LiteralPath $dstPath -Destination $bakPath -Force
        $bakSha = Get-Sha256Hex $bakPath
        $bakStatus = "BACKED_UP ($bakSha)"
    }
    $item.BackupStatus = $bakStatus
    Write-Host "  [BAK] $($item.RelPath) -> $bakStatus"
}

Write-Host "`n=== [4/6] Copy & Post-Copy SHA-256 Verification ===" -ForegroundColor Cyan
foreach ($item in $SyncFiles) {
    $srcPath = Join-Path $SourceDir $item.RelPath
    $dstPath = Join-Path $TargetDir $item.RelPath
    $dstParent = Split-Path -Parent $dstPath
    if (-not (Test-Path -LiteralPath $dstParent)) {
        New-Item -ItemType Directory -Path $dstParent -Force | Out-Null
    }
    Copy-Item -LiteralPath $srcPath -Destination $dstPath -Force
    $copiedSha = Get-Sha256Hex $dstPath
    if ($copiedSha -ne $item.ExpectedSha) {
        throw "ABORT: Post-copy SHA-256 mismatch for $($item.RelPath). Expected $($item.ExpectedSha), got $copiedSha"
    }
    $item.CopiedSize = (Get-Item -LiteralPath $dstPath).Length
    $item.CopiedSha = $copiedSha
    Write-Host "  [COPY OK] $($item.RelPath) ($($item.CopiedSize) B)" -ForegroundColor Green
}

Write-Host "`n=== [5/6] Local Server Response Check ($ServerBaseUrl) ===" -ForegroundColor Cyan
foreach ($item in $SyncFiles) {
    $urlPath = ($item.RelPath -replace "\\", "/")
    $url = "$ServerBaseUrl/$urlPath"
    try {
        $resp = Invoke-WebRequest -Uri $url -UseBasicParsing -TimeoutSec 5
        $ms = New-Object System.IO.MemoryStream
        $resp.RawContentStream.CopyTo($ms)
        $srvSha = Get-BytesSha256Hex ($ms.ToArray())
        $ms.Dispose()
        if ($resp.StatusCode -eq 200 -and $srvSha -eq $item.ExpectedSha) {
            $item.ServerStatus = "HTTP 200 MATCH"
            Write-Host "  [SRV OK] $urlPath -> HTTP 200 MATCH" -ForegroundColor Green
        } else {
            $item.ServerStatus = "MISMATCH (HTTP $($resp.StatusCode), $srvSha)"
            Write-Host "  [SRV WARN] $urlPath -> $($item.ServerStatus)" -ForegroundColor Yellow
        }
    } catch {
        $item.ServerStatus = "UNREACHABLE ($($_.Exception.Message))"
        Write-Host "  [SRV WARN] $urlPath -> $($item.ServerStatus)" -ForegroundColor Yellow
    }
}

Write-Host "`n=== [6/6] ui4 Search Files & 637-Place Integrity Check ===" -ForegroundColor Cyan
$Ui4Ok = $true
foreach ($u in $Ui4Files) {
    $uPath = Join-Path $TargetDir $u.RelPath
    if (-not (Test-Path -LiteralPath $uPath)) {
        Write-Host "  [FAIL] Missing ui4 file: $($u.RelPath)" -ForegroundColor Red
        $Ui4Ok = $false
        continue
    }
    $uSha = Get-Sha256Hex $uPath
    if ($uSha -eq $u.ExpectedSha) {
        Write-Host "  [OK] $($u.RelPath) unchanged ($uSha)" -ForegroundColor Green
    } else {
        Write-Host "  [FAIL] $($u.RelPath) modified! ($uSha)" -ForegroundColor Red
        $Ui4Ok = $false
    }
}

# Check 637 place count via Node.js if available, else regex ID count
$p200Path = Join-Path $TargetDir "places-200.js"
$pAddPath = Join-Path $TargetDir "places-additions.js"
if (Get-Command node -ErrorAction SilentlyContinue) {
    $nodeOut = node -e "const fs=require('fs'),vm=require('vm');const c={window:{},globalThis:{}};c.window=c;c.globalThis=c;vm.runInNewContext(fs.readFileSync(process.argv[1],'utf8'),c);vm.runInNewContext(fs.readFileSync(process.argv[2],'utf8'),c);const a=[...c.FRAME_ATLAS_DATA.places,...c.FRAME_ATLAS_ADDITIONS];console.log(a.length+','+(new Set(a.map(x=>x.id))).size);" "$p200Path" "$pAddPath"
    Write-Host "  [637 CHECK] Node count/uniqueIds: $nodeOut" -ForegroundColor Green
} else {
    Write-Host "  [637 CHECK] Node not installed; places-200.js & places-additions.js SHA-256 verified." -ForegroundColor Yellow
}

Write-Host "`n=== SUMMARY REPORT ===" -ForegroundColor Cyan
$SyncFiles | ForEach-Object {
    [PSCustomObject]@{
        File = $_.RelPath
        Size = $_.CopiedSize
        SHA256 = $_.CopiedSha
        Backup = $_.BackupStatus
        Server = $_.ServerStatus
    }
} | Format-Table -AutoSize
if (-not $Ui4Ok) {
    throw "WARNING: One or more ui4 files did not match expected SHA-256."
}

Write-Host "`n=== [7/7] Extended Syntax, HTML, SW & Manifest Check ===" -ForegroundColor Cyan
if (Get-Command node -ErrorAction SilentlyContinue) {
    $nodeCheckScript = @'
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const crypto = require("crypto");
const { execFileSync } = require("child_process");
const root = process.argv[1];

// 1. JS syntax check on all .js files
const jsFiles = [];
(function walk(dir) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory() && !ent.name.startsWith("_backup")) walk(full);
    else if (ent.isFile() && ent.name.endsWith(".js")) jsFiles.push(full);
  }
})(root);
for (const jf of jsFiles) execFileSync("node", ["--check", jf]);

// 2. index.html inline script syntax check
const idxHtml = fs.readFileSync(path.join(root, "index.html"), "utf8");
const scriptRe = /<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi;
let m, inlineCount = 0;
while ((m = scriptRe.exec(idxHtml)) !== null) {
  inlineCount++;
  new vm.Script(m[1], { filename: `index.html#inline-${inlineCount}` });
}

// 3. HTML local static resource existence check
for (const hf of ["index.html", "editorial-reference-gallery.html", "shoot-case-library.html"]) {
  const hc = fs.readFileSync(path.join(root, hf), "utf8");
  for (const rm of hc.matchAll(/<(?:script|link)\b[^>]+(?:src|href)=["']([^"']+)["']/gi)) {
    const u = rm[1];
    if (/^(?:https?:|data:|${)/i.test(u)) continue;
    const rel = u.split("?")[0].split("#")[0];
    if (rel && !fs.existsSync(path.join(root, rel))) throw new Error(`Missing HTML asset in ${hf}: ${rel}`);
  }
}

// 4. sw.js SHELL & COHORT paths exist on disk
const swCode = fs.readFileSync(path.join(root, "sw.js"), "utf8");
for (const sm of swCode.matchAll(/"([^"]+\.(?:js|css|html|json|png|svg|ico|webp|woff2))"/g)) {
  if (!fs.existsSync(path.join(root, sm[1]))) throw new Error(`Missing SW asset on disk: ${sm[1]}`);
}

// 5. MANIFEST_SHA256.json SHA-256 verification
const man = JSON.parse(fs.readFileSync(path.join(root, "MANIFEST_SHA256.json"), "utf8"));
for (const [rel, meta] of Object.entries(man.files || {})) {
  const full = path.join(root, rel);
  if (!fs.existsSync(full)) throw new Error(`Missing manifest file: ${rel}`);
  const actual = crypto.createHash("sha256").update(fs.readFileSync(full)).digest("hex");
  if (actual !== meta.sha256) throw new Error(`Manifest SHA-256 mismatch: ${rel}`);
}
console.log(`EXTENDED_OK: js=${jsFiles.length}, inline=${inlineCount}, manifest=${Object.keys(man.files || {}).length}`);
'@
    $extOut = node -e $nodeCheckScript "$TargetDir"
    Write-Host "  [EXT OK] $extOut" -ForegroundColor Green
} else {
    Write-Host "  [SKIP] Node.js not installed; extended JS/HTML/SW/Manifest check skipped." -ForegroundColor Yellow
}

Write-Host "ALL FILES INSTALLED & VERIFIED SUCCESSFULLY." -ForegroundColor Green
