# =============================================================================
# preflight.ps1 - 上线前/启动前一致性检查 (Windows PowerShell 版本)
#
# CI 与文档主路径以同目录 preflight.sh 为准；本脚本为 Windows 本地便利补充，
# 检查项与退出码语义与 .sh 保持一致。
#
# 用法: powershell -ExecutionPolicy Bypass -File scripts\preflight.ps1
# =============================================================================

$ErrorActionPreference = "Stop"

$Root = Split-Path -Parent $PSScriptRoot
Set-Location $Root

$script:Fail = 0
function Pass($msg) { Write-Host "  [PASS] $msg" }
function Fail($msg) { Write-Host "  [FAIL] $msg" -ForegroundColor Red; $script:Fail = 1 }

Write-Host "==> [preflight] 仓库根目录: $Root"

# ---------- 1. .env 存在且含全部 DUTY_* 键 ----------
Write-Host "==> [1/6] 检查 .env 与 DUTY_* 环境变量..."
$envPath = Join-Path $Root ".env"
if (-not (Test-Path $envPath)) {
    Fail ".env 不存在（请先执行 make bootstrap 或 Copy-Item .env.example .env）"
} else {
    Pass ".env 存在"
    $requiredKeys = @(
        "DUTY_DB_URL",
        "DUTY_DB_USER",
        "DUTY_DB_PASSWORD",
        "DUTY_JWT_SECRET",
        "DUTY_JWT_EXPIRATION_MS"
    )
    $envLines = Get-Content $envPath
    foreach ($key in $requiredKeys) {
        if ($envLines | Where-Object { $_ -match "^\s*$key=" }) {
            Pass "  含 $key"
        } else {
            Fail "  .env 缺少必需键: $key"
        }
    }

    # ---------- 2. JWT secret 长度 ----------
    Write-Host "==> [2/6] 检查 DUTY_JWT_SECRET 长度..."
    $jwtLine = $envLines | Where-Object { $_ -match "^\s*DUTY_JWT_SECRET=" } | Select-Object -First 1
    if ($jwtLine) {
        $jwtVal = ($jwtLine -split "=", 2)[1].Trim().Trim('"').Trim("'")
        if ($jwtVal.Length -ge 32) {
            Pass "DUTY_JWT_SECRET 长度 = $($jwtVal.Length) (>=32)"
        } else {
            Fail "DUTY_JWT_SECRET 长度 = $($jwtVal.Length)，必须 >= 32"
        }
    }
}

# ---------- 3. frontend/.nvmrc 为 20 ----------
Write-Host "==> [3/6] 检查 frontend/.nvmrc..."
$nvmrcPath = Join-Path $Root "frontend\.nvmrc"
if (Test-Path $nvmrcPath) {
    $nvmrc = (Get-Content $nvmrcPath -Raw).Trim()
    if ($nvmrc -eq "20") { Pass "frontend/.nvmrc = 20" }
    else { Fail "frontend/.nvmrc 必须为 '20'，当前为 '$nvmrc'" }
} else { Fail "frontend/.nvmrc 不存在" }

# ---------- 4. Maven Wrapper ----------
Write-Host "==> [4/6] 检查 Maven Wrapper..."
if (Test-Path (Join-Path $Root "backend\mvnw")) {
    Pass "backend/mvnw 存在"
    if (Test-Path (Join-Path $Root "backend\.mvn\wrapper\maven-wrapper.jar")) {
        Pass "maven-wrapper.jar 存在"
    } else { Fail "maven-wrapper.jar 缺失" }
} else { Fail "backend/mvnw 不存在（禁止依赖宿主 mvn）" }

# ---------- 5. workflows ----------
Write-Host "==> [5/6] 检查 GitHub Actions workflows..."
foreach ($wf in @("ci.yml", "release.yml")) {
    if (Test-Path (Join-Path $Root ".github\workflows\$wf")) { Pass ".github/workflows/$wf 存在" }
    else { Fail ".github/workflows/$wf 缺失" }
}

# ---------- 6. /api/health ----------
Write-Host "==> [6/6] 检查 /api/health 后端实现..."
$health = Get-ChildItem -Path (Join-Path $Root "backend\src\main\java") -Recurse -Filter "HealthController.java" -ErrorAction SilentlyContinue | Select-Object -First 1
if ($health -and (Select-String -Path $health.FullName -Pattern "/api/health" -Quiet)) {
    Pass "HealthController 提供 /api/health"
    $secCfg = Get-ChildItem -Path (Join-Path $Root "backend\src\main\java\com\duty\security") -Filter "*.java" -ErrorAction SilentlyContinue
    if ($secCfg | Where-Object { Select-String -Path $_.FullName -Pattern 'requestMatchers\("/api/health"\)' -Quiet }) {
        Pass "SecurityConfig 已匿名放行 /api/health"
    } else { Fail "SecurityConfig 未放行 /api/health" }
    if (Select-String -Path $health.FullName -Pattern '"UP"' -Quiet) {
        Pass "健康检查响应体包含 status=UP"
    } else { Fail "健康检查响应体未包含 `"UP`"" }
} else {
    Fail "未找到提供 /api/health 的后端控制器"
}

Write-Host "----------------------------------------"
if ($script:Fail -ne 0) {
    Write-Host "::error::preflight 未通过，请修复上述 FAIL 项。" -ForegroundColor Red
    exit 1
}
Write-Host "==> [preflight] 全部通过" -ForegroundColor Green
exit 0
