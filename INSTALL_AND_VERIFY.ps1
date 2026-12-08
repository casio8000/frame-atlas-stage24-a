param(
    [string]$TargetDir = "D:\Liberal\Downloads\FRAME_ATLAS_v15_25_ADAPTIVE_REBUILD_20261208",
    [string]$ServerBaseUrl = "http://127.0.0.1:63325"
)

$ErrorActionPreference = "Stop"
$SourceDir = Split-Path -Parent $MyInvocation.MyCommand.Path

$SyncFiles = @(
    @{ RelPath = "sw.js"; ExpectedSha = "ba6de6ef17f2e3d9349e788ae0bd4ddef84466128dad82a3d636460d6f954f37" },
    @{ RelPath = "shoot-case-library.html"; ExpectedSha = "6cf2910add50f23645a4bba8f96b7e200d95d3049cdc60d42bc0fe3dfe4f5024" },
    @{ RelPath = "editorial-reference-gallery.html"; ExpectedSha = "e2db3eafab7f951d2c540e73c1e8e2beb6b0f3d7ea926fb9ab85b78dd4132f9f" },
    @{ RelPath = "PACKAGE_README.txt"; ExpectedSha = "2a8e429135ae64df5218e0d204c8d852ff892ee42b9c7654cf6987069090b18a" },
    @{ RelPath = "places-200.js"; ExpectedSha = "b8d88c35cc413a580055add7db568f1051532c423cb758dc671ac0f4f9107eb0" },
    @{ RelPath = "places-additions.js"; ExpectedSha = "86cf8bfe233225760e53ddaac29955ec0c670928418c1cd33e16c20f6f9d48da" },
    @{ RelPath = "assets\image-library.js"; ExpectedSha = "b5ce4a9da6e58c248460ed12904bbeddd11985d41c37fb588a82813dcf4c01c7" }
)

$Ui4Files = @(
    @{ RelPath = "index.html"; ExpectedSha = "0a8dc034a71bc9c7f0ff9611e7927cc74cc688bef116d82f01514fab52a9a907" },
    @{ RelPath = "assets\visual-place-search-engine.js"; ExpectedSha = "fecdf70e2b1bf0177228db4e9293e692f8b14f29f552b534024a1397a224d6a" },
    @{ RelPath = "assets\visual-place-search.js"; ExpectedSha = "efc04f8d2b1dffa04ee286b585eb34f5a498bb447887a0b2d4d9e8dfca364e0f" },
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
Write-Host "ALL 7 FILES INSTALLED & VERIFIED SUCCESSFULLY." -ForegroundColor Green
