#!/usr/bin/env bash
# ==========================================================================
# 上线前检查（preflight）—— CI 与文档主路径以本脚本为准
# 任一检查失败 exit 1；全部通过 exit 0。由 make bootstrap 末尾调用。
# ==========================================================================
set -uo pipefail

fail=0
ok()  { echo "[ OK ] $1"; }
err() { echo "[FAIL] $1" >&2; fail=1; }

cd "$(dirname "$0")/.." || exit 1   # 切到仓库根目录

# 1) .env 存在且含全部第 1 轮规定的 DUTY_* 键（值非空）
DUTY_KEYS="DUTY_DB_URL DUTY_DB_USER DUTY_DB_PASSWORD DUTY_JWT_SECRET DUTY_JWT_EXPIRATION_MS"
if [ ! -f .env ]; then
  err ".env 不存在，请先执行：cp .env.example .env"
else
  ok ".env 存在"
  for k in $DUTY_KEYS; do
    if grep -qE "^${k}=." .env; then ok ".env 含 ${k}"; else err ".env 缺少有效键 ${k}"; fi
  done
fi

# 2) DUTY_JWT_SECRET 长度 >= 32（HS256 最低要求）
if [ -f .env ]; then
  secret=$(grep -E '^DUTY_JWT_SECRET=' .env | head -n1 | cut -d= -f2- | tr -d '\r' \
           | sed -e 's/^[[:space:]]*//' -e 's/[[:space:]]*$//' -e 's/^"//' -e 's/"$//' -e "s/^'//" -e "s/'\$//")
  len=${#secret}
  if [ "$len" -ge 32 ]; then ok "DUTY_JWT_SECRET 长度 ${len} >= 32"; else err "DUTY_JWT_SECRET 长度 ${len} < 32"; fi
fi

# 3) frontend/.nvmrc 为 20（Node 20 LTS 锁定）
if [ -f frontend/.nvmrc ] && [ "$(tr -d '[:space:]' < frontend/.nvmrc)" = "20" ]; then
  ok "frontend/.nvmrc == 20"
else
  err "frontend/.nvmrc 缺失或内容不是 20"
fi

# 4) 存在 Maven Wrapper（CI 与文档只允许 ./mvnw，禁止宿主 mvn）
if [ -f backend/mvnw ] && [ -f backend/mvnw.cmd ]; then
  ok "backend/mvnw(+cmd) 存在"
else
  err "backend/mvnw 或 mvnw.cmd 缺失"
fi

# 5) 存在 .github/workflows/ci.yml 与 release.yml（文件名不可改）
for f in .github/workflows/ci.yml .github/workflows/release.yml; do
  if [ -f "$f" ]; then ok "$f 存在"; else err "$f 缺失"; fi
done

# 6) 存在 /api/health 相关后端代码（健康检查约定）
if grep -rq '/api/health' backend/src/main/java 2>/dev/null; then
  ok "/api/health 后端代码存在"
else
  err "未找到 /api/health 后端代码"
fi

if [ "$fail" -ne 0 ]; then
  echo "preflight 未通过" >&2
  exit 1
fi
echo "preflight 全部通过"
exit 0
