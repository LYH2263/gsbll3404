#!/usr/bin/env bash
# =============================================================================
# preflight.sh — 上线前/启动前一致性检查
#
# 检查项（任一失败 exit code != 0）：
#   1. .env 存在且包含全部 DUTY_* 约定键
#   2. DUTY_JWT_SECRET 长度 >= 32
#   3. frontend/.nvmrc 为 20
#   4. 存在 backend/mvnw（Maven Wrapper）
#   5. 存在 .github/workflows/ci.yml 与 release.yml
#   6. 存在 /api/health 后端代码
#
# 用法：scripts/preflight.sh [仓库根目录]
#       默认以脚本所在目录的父目录作为仓库根。
# CI 与文档主路径以本 .sh 为准；Windows 可使用同目录 preflight.ps1。
# =============================================================================

set -u

ROOT="${1:-$(cd "$(dirname "$0")/.." && pwd)}"
cd "$ROOT" || { echo "ERROR: 无法进入仓库根目录: $ROOT"; exit 2; }

FAIL=0
pass() { echo "  [PASS] $1"; }
fail() { echo "  [FAIL] $1"; FAIL=1; }

echo "==> [preflight] 仓库根目录: $ROOT"

# ---------- 1. .env 存在且含全部 DUTY_* 键 ----------
echo "==> [1/6] 检查 .env 与 DUTY_* 环境变量..."
if [ ! -f .env ]; then
  fail ".env 不存在（请先执行 make bootstrap 或 cp .env.example .env）"
else
  pass ".env 存在"
  REQUIRED_KEYS=(
    DUTY_DB_URL
    DUTY_DB_USER
    DUTY_DB_PASSWORD
    DUTY_JWT_SECRET
    DUTY_JWT_EXPIRATION_MS
  )
  for key in "${REQUIRED_KEYS[@]}"; do
    # 匹配形如 KEY=value 的行，忽略注释
    if grep -Eq "^[[:space:]]*${key}=" .env; then
      pass "  含 ${key}"
    else
      fail "  .env 缺少必需键: ${key}"
    fi
  done

  # ---------- 2. JWT secret 长度 ----------
  echo "==> [2/6] 检查 DUTY_JWT_SECRET 长度..."
  JWT_SECRET_VALUE="$(grep -E '^[[:space:]]*DUTY_JWT_SECRET=' .env | head -1 | cut -d= -f2- | tr -d '\r' | sed 's/^"\(.*\)"$/\1/' | sed "s/^'\(.*\)'$/\1/")"
  JWT_LEN=${#JWT_SECRET_VALUE}
  if [ "$JWT_LEN" -ge 32 ]; then
    pass "DUTY_JWT_SECRET 长度 = ${JWT_LEN} (>=32)"
  else
    fail "DUTY_JWT_SECRET 长度 = ${JWT_LEN}，必须 >= 32（当前值疑似占位/弱密钥）"
  fi
fi

# ---------- 3. frontend/.nvmrc 为 20 ----------
echo "==> [3/6] 检查 frontend/.nvmrc..."
if [ -f frontend/.nvmrc ]; then
  NVMRC_CONTENT="$(tr -d '[:space:]' < frontend/.nvmrc)"
  if [ "$NVMRC_CONTENT" = "20" ]; then
    pass "frontend/.nvmrc = 20"
  else
    fail "frontend/.nvmrc 必须为 '20'，当前为 '${NVMRC_CONTENT}'"
  fi
else
  fail "frontend/.nvmrc 不存在"
fi

# ---------- 4. Maven Wrapper ----------
echo "==> [4/6] 检查 Maven Wrapper..."
if [ -f backend/mvnw ]; then
  pass "backend/mvnw 存在"
  if [ -f backend/.mvn/wrapper/maven-wrapper.jar ]; then
    pass "backend/.mvn/wrapper/maven-wrapper.jar 存在"
  else
    fail "backend/.mvn/wrapper/maven-wrapper.jar 缺失"
  fi
else
  fail "backend/mvnw 不存在（禁止依赖宿主 mvn）"
fi

# ---------- 5. GitHub Actions workflows ----------
echo "==> [5/6] 检查 GitHub Actions workflows..."
for wf in ci.yml release.yml; do
  if [ -f ".github/workflows/${wf}" ]; then
    pass ".github/workflows/${wf} 存在"
  else
    fail ".github/workflows/${wf} 缺失"
  fi
done

# ---------- 6. /api/health 后端代码 ----------
echo "==> [6/6] 检查 /api/health 后端实现..."
HEALTH_CONTROLLER="$(find backend/src/main/java -name 'HealthController.java' 2>/dev/null | head -1)"
if [ -n "$HEALTH_CONTROLLER" ] && grep -q '/api/health' "$HEALTH_CONTROLLER"; then
  pass "HealthController 提供 /api/health"
  if grep -rq 'requestMatchers("/api/health")' backend/src/main/java/com/duty/security/ 2>/dev/null; then
    pass "SecurityConfig 已匿名放行 /api/health"
  else
    fail "SecurityConfig 未放行 /api/health（健康检查将返回 401）"
  fi
  if grep -rq '"UP"' "$HEALTH_CONTROLLER"; then
    pass "健康检查响应体包含 status=UP"
  else
    fail "健康检查响应体未包含 \"UP\""
  fi
else
  fail "未找到提供 /api/health 的后端控制器"
fi

echo "----------------------------------------"
if [ "$FAIL" -ne 0 ]; then
  echo "::error::preflight 未通过，请修复上述 FAIL 项后重试。"
  exit 1
fi
echo "==> [preflight] 全部通过 ✅"
