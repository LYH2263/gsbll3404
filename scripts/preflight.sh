#!/usr/bin/env bash
# ==========================================================================
# 上线前预检：任一检查失败即以非 0 退出。
# 主路径以本 .sh 为准（CI 与文档），Windows 另附 preflight.ps1。
# 校验的 DUTY_* 键与第 1 轮约定完全一致。
# ==========================================================================
set -euo pipefail

# 定位仓库根（脚本位于 <root>/scripts/）
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

fail() { echo "[preflight] FAIL: $*" >&2; exit 1; }
ok()   { echo "[preflight] OK  : $*"; }

# 1) .env 存在且含全部第 1 轮规定的 DUTY_* 键
[ -f .env ] || fail ".env 不存在（请先 make bootstrap）"
REQUIRED_KEYS="DUTY_DB_URL DUTY_DB_USER DUTY_DB_PASSWORD DUTY_JWT_SECRET DUTY_JWT_EXPIRATION_MS"
for key in $REQUIRED_KEYS; do
  grep -Eq "^[[:space:]]*${key}=" .env || fail ".env 缺少键 ${key}"
done
ok ".env 存在且包含全部 DUTY_* 键"

# 2) DUTY_JWT_SECRET 长度 >= 32
SECRET="$(grep -E '^[[:space:]]*DUTY_JWT_SECRET=' .env | head -n1 | cut -d= -f2-)"
SECRET="${SECRET%$'\r'}"   # 去除可能的 CR
if [ "${#SECRET}" -lt 32 ]; then
  fail "DUTY_JWT_SECRET 长度 ${#SECRET} < 32"
fi
ok "DUTY_JWT_SECRET 长度 ${#SECRET} >= 32"

# 3) frontend/.nvmrc 为 20
NVMRC="$(tr -d '[:space:]' < frontend/.nvmrc 2>/dev/null || true)"
[ "$NVMRC" = "20" ] || fail "frontend/.nvmrc 期望 20，实际 '${NVMRC}'"
ok "frontend/.nvmrc = 20"

# 4) 存在 Maven Wrapper mvnw
[ -f backend/mvnw ] || fail "缺少 backend/mvnw"
ok "backend/mvnw 存在"

# 5) 存在两个 workflow 文件
[ -f .github/workflows/ci.yml ]      || fail "缺少 .github/workflows/ci.yml"
[ -f .github/workflows/release.yml ] || fail "缺少 .github/workflows/release.yml"
ok "ci.yml / release.yml 存在"

# 6) 存在 /api/health 相关后端代码
grep -rqs "/api/health" backend/src/main/java || fail "未找到 /api/health 后端代码"
ok "/api/health 后端代码存在"

echo "[preflight] 全部检查通过 ✅"
