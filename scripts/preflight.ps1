# preflight.ps1 —— Windows 辅助路径；CI 与文档主路径以 scripts/preflight.sh 为准
# 任一检查失败 exit 1；全部通过 exit 0
$script:fail = $false
function Ok($m)  { Write-Output "[ OK ] $m" }
function Err($m) { Write-Host "[FAIL] $m" -ForegroundColor Red; $script:fail = $true }

Set-Location (Join-Path $PSScriptRoot '..')

# 1) .env 存在且含全部 DUTY_* 键（值非空）
$keys = 'DUTY_DB_URL','DUTY_DB_USER','DUTY_DB_PASSWORD','DUTY_JWT_SECRET','DUTY_JWT_EXPIRATION_MS'
if (-not (Test-Path .env)) {
    Err ".env 不存在，请先执行：cp .env.example .env"
} else {
    Ok ".env 存在"
    $envContent = Get-Content .env -Raw
    foreach ($k in $keys) {
        if ($envContent -match "(?m)^$k=\S") { Ok ".env 含 $k" } else { Err ".env 缺少有效键 $k" }
    }
}

# 2) DUTY_JWT_SECRET 长度 >= 32
if (Test-Path .env) {
    $line = Get-Content .env | Where-Object { $_ -match '^DUTY_JWT_SECRET=' } | Select-Object -First 1
    if ($line) {
        $secret = ($line -replace '^DUTY_JWT_SECRET=', '').Trim().Trim('"').Trim("'")
        if ($secret.Length -ge 32) { Ok "DUTY_JWT_SECRET 长度 $($secret.Length) >= 32" } else { Err "DUTY_JWT_SECRET 长度 $($secret.Length) < 32" }
    }
}

# 3) frontend/.nvmrc 为 20
if ((Test-Path frontend/.nvmrc) -and ((Get-Content frontend/.nvmrc -Raw).Trim() -eq '20')) {
    Ok "frontend/.nvmrc == 20"
} else { Err "frontend/.nvmrc 缺失或内容不是 20" }

# 4) 存在 mvnw
if ((Test-Path backend/mvnw) -and (Test-Path backend/mvnw.cmd)) {
    Ok "backend/mvnw(+cmd) 存在"
} else { Err "backend/mvnw 或 mvnw.cmd 缺失" }

# 5) 存在 workflows
foreach ($f in '.github/workflows/ci.yml', '.github/workflows/release.yml') {
    if (Test-Path $f) { Ok "$f 存在" } else { Err "$f 缺失" }
}

# 6) 存在 /api/health 相关后端代码
$found = Get-ChildItem -Recurse backend/src/main/java -Filter *.java | Select-String -Pattern '/api/health' -Quiet
if ($found) { Ok "/api/health 后端代码存在" } else { Err "未找到 /api/health 后端代码" }

if ($script:fail) { Write-Host "preflight 未通过" -ForegroundColor Red; exit 1 }
Write-Output "preflight 全部通过"
exit 0
