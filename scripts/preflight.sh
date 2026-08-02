#!/usr/bin/env bash
# preflight.sh — 上线前基线一致性校验（CI 与文档主路径）
# 任一检查失败即以非零状态退出。

set -euo pipefail

# 解析到仓库根目录（脚本位于 <root>/scripts/）
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "${SCRIPT_DIR}/.." && pwd)"
cd "${ROOT_DIR}"

PASS=0
FAIL=0

ok() { echo "[PASS] $1"; PASS=$((PASS+1)); }
bad() { echo "[FAIL] $1" >&2; FAIL=$((FAIL+1)); }

# 读取 .env 中某个键的值（去掉首尾引号），不整体 source 以避免特殊字符
read_env() {
    local key="$1"
    local line
    line="$(grep -E "^[[:space:]]*${key}=" .env 2>/dev/null | head -1 || true)"
    if [ -z "${line}" ]; then
        return 1
    fi
    printf '%s' "${line}" | cut -d= -f2- | sed -e 's/^[[:space:]]*//' -e 's/[[:space:]]*$//' -e 's/^"//' -e 's/"$//' -e "s/^'//" -e "s/'$//"
}

echo "==> 运行 preflight 校验 (root: ${ROOT_DIR})"

# 1. .env 存在且含全部 DUTY_* 键
if [ ! -f .env ]; then
    bad ".env 不存在；请先 cp .env.example .env 并填入密钥"
else
    ok ".env 存在"
    REQUIRED_KEYS="DUTY_DB_URL DUTY_DB_USER DUTY_DB_PASSWORD DUTY_JWT_SECRET DUTY_JWT_EXPIRATION_MS"
    for key in ${REQUIRED_KEYS}; do
        if val="$(read_env "${key}")" && [ -n "${val}" ]; then
            ok "环境变量 ${key} 已设置"
        else
            bad "环境变量 ${key} 缺失或为空（对外约定名仅认 DUTY_*）"
        fi
    done

    # 2. DUTY_JWT_SECRET 长度 >= 32
    if secret="$(read_env DUTY_JWT_SECRET)"; then
        len="${#secret}"
        if [ "${len}" -ge 32 ]; then
            ok "DUTY_JWT_SECRET 长度 = ${len} (>= 32)"
        else
            bad "DUTY_JWT_SECRET 长度 = ${len}，必须 >= 32"
        fi
    fi
fi

# 3. frontend/.nvmrc 为 20
if [ -f frontend/.nvmrc ]; then
    nvmrc_val="$(tr -d '[:space:]' < frontend/.nvmrc)"
    if [ "${nvmrc_val}" = "20" ]; then
        ok "frontend/.nvmrc = 20"
    else
        bad "frontend/.nvmrc 应为 20，实际为 '${nvmrc_val}'"
    fi
else
    bad "frontend/.nvmrc 不存在"
fi

# 4. Maven Wrapper 存在
if [ -f backend/mvnw ]; then
    ok "backend/mvnw 存在（CI 必须使用 Maven Wrapper）"
else
    bad "backend/mvnw 不存在"
fi

# 5. CI/CD 工作流齐全
for wf in ci.yml release.yml; do
    if [ -f ".github/workflows/${wf}" ]; then
        ok ".github/workflows/${wf} 存在"
    else
        bad ".github/workflows/${wf} 不存在"
    fi
done

# 6. 后端存在 /api/health 相关代码
if grep -rEq '"/api/health"|/api/health' backend/src/main/java 2>/dev/null; then
    ok "后端存在 /api/health 相关代码"
else
    bad "后端未找到 /api/health 相关代码"
fi

echo "----------------------------------------"
echo "PASS=${PASS}  FAIL=${FAIL}"
if [ "${FAIL}" -ne 0 ]; then
    echo "preflight 未通过，请修复上述问题后重试。" >&2
    exit 1
fi
echo "preflight 全部通过。"
