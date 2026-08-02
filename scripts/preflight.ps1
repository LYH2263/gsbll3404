# preflight.ps1 - Windows 版本地预检（CI 与文档主路径以 preflight.sh 为准）
# 任一检查失败即以非零状态退出。

$ErrorActionPreference = "Stop"
$RootDir = Split-Path -Parent $PSScriptRoot
Set-Location $RootDir

$script:Pass = 0
$script:Fail = 0

function Ok($msg) { Write-Host "[PASS] $msg"; $script:Pass++ }
function Bad($msg) { Write-Host "[FAIL] $msg" -ForegroundColor Red; $script:Fail++ }

function Read-EnvValue([string]$key) {
    $line = Select-String -Path .env -Pattern "^\s*$key=" | Select-Object -First 1
    if (-not $line) { return $null }
    $val = $line.Line -replace "^\s*$key=", ""
    $val = $val.Trim().Trim('"').Trim("'")
    return $val
}

Write-Host "==> Running preflight (root: $RootDir)"

if (-not (Test-Path .env)) {
    Bad ".env missing; run 'cp .env.example .env' and fill secrets first"
} else {
    Ok ".env exists"
    foreach ($key in @("DUTY_DB_URL","DUTY_DB_USER","DUTY_DB_PASSWORD","DUTY_JWT_SECRET","DUTY_JWT_EXPIRATION_MS")) {
        $val = Read-EnvValue $key
        if ($val) { Ok "env $key is set" } else { Bad "env $key missing or empty (only DUTY_* names allowed)" }
    }
    $secret = Read-EnvValue "DUTY_JWT_SECRET"
    if ($secret) {
        if ($secret.Length -ge 32) { Ok "DUTY_JWT_SECRET length = $($secret.Length) (>= 32)" }
        else { Bad "DUTY_JWT_SECRET length = $($secret.Length), must be >= 32" }
    }
}

if (Test-Path frontend/.nvmrc) {
    $nvmrcVal = (Get-Content frontend/.nvmrc -Raw).Trim()
    if ($nvmrcVal -eq "20") { Ok "frontend/.nvmrc = 20" } else { Bad "frontend/.nvmrc should be 20, got '$nvmrcVal'" }
} else { Bad "frontend/.nvmrc missing" }

if (Test-Path backend/mvnw) { Ok "backend/mvnw exists (CI must use Maven Wrapper)" } else { Bad "backend/mvnw missing" }

foreach ($wf in @("ci.yml","release.yml")) {
    if (Test-Path ".github/workflows/$wf") { Ok ".github/workflows/$wf exists" } else { Bad ".github/workflows/$wf missing" }
}

if (Get-ChildItem -Path backend/src/main/java -Recurse -Filter *.java | Select-String -Pattern "/api/health" -Quiet) {
    Ok "backend has /api/health code"
} else {
    Bad "backend /api/health code not found"
}

Write-Host "----------------------------------------"
Write-Host "PASS=$($script:Pass)  FAIL=$($script:Fail)"
if ($script:Fail -ne 0) {
    Write-Host "preflight failed." -ForegroundColor Red
    exit 1
}
Write-Host "preflight passed."
