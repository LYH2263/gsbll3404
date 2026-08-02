# ==========================================================================
# 上线前预检（Windows 附属版本；主路径以 scripts/preflight.sh 为准）。
# 任一检查失败即以非 0 退出。校验键与第 1 轮约定一致。
# ==========================================================================
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

function Fail($m) { Write-Host "[preflight] FAIL: $m"; exit 1 }
function Ok($m)   { Write-Host "[preflight] OK  : $m" }

# 1) .env 存在且含全部 DUTY_* 键
if (-not (Test-Path .env)) { Fail ".env missing (run make bootstrap first)" }
foreach ($key in 'DUTY_DB_URL','DUTY_DB_USER','DUTY_DB_PASSWORD','DUTY_JWT_SECRET','DUTY_JWT_EXPIRATION_MS') {
  if (-not (Select-String -Path .env -Pattern ("^\s*" + $key + "=") -Quiet)) { Fail ".env missing key $key" }
}
Ok ".env exists and contains all DUTY_* keys"

# 2) DUTY_JWT_SECRET 长度 >= 32
$secret = ''
$m = Select-String -Path .env -Pattern '^\s*DUTY_JWT_SECRET=(.*)$' | Select-Object -First 1
if ($m) { $secret = $m.Matches[0].Groups[1].Value.Trim() }
if ($secret.Length -lt 32) { Fail "DUTY_JWT_SECRET length $($secret.Length) is less than 32" }
Ok "DUTY_JWT_SECRET length $($secret.Length) >= 32"

# 3) frontend/.nvmrc 为 20
$nvmrc = (Get-Content frontend/.nvmrc -Raw).Trim()
if ($nvmrc -ne '20') { Fail "frontend/.nvmrc expected 20, got '$nvmrc'" }
Ok "frontend/.nvmrc = 20"

# 4) 存在 mvnw
if (-not (Test-Path backend/mvnw)) { Fail "backend/mvnw missing" }
Ok "backend/mvnw exists"

# 5) 两个 workflow
if (-not (Test-Path .github/workflows/ci.yml))      { Fail ".github/workflows/ci.yml missing" }
if (-not (Test-Path .github/workflows/release.yml)) { Fail ".github/workflows/release.yml missing" }
Ok "ci.yml / release.yml exist"

# 6) /api/health 后端代码
$javaFiles = Get-ChildItem -Recurse backend/src/main/java -Filter *.java
if (-not (Select-String -Path $javaFiles -Pattern '/api/health' -List -ErrorAction SilentlyContinue)) {
  Fail "/api/health backend code not found"
}
Ok "/api/health backend code exists"

Write-Host "[preflight] all checks passed"
