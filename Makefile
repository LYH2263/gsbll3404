# =============================================================================
# 辅导员值班系统 - 工程基线 Makefile
# 仅包含本轮约定的固定目标；后续轮次允许追加，但不得改名/删除
# =============================================================================

SHELL := /bin/bash

# 路径
BACKEND_DIR  := backend
FRONTEND_DIR := frontend
ENV_FILE     := .env
ENV_EXAMPLE  := .env.example

# Maven Wrapper
MVNW := ./$(BACKEND_DIR)/mvnw

# Node 版本要求
REQUIRED_NODE_MAJOR := 20

# =============================================================================
# bootstrap: 校验 Node / Java 版本；若 .env 不存在则从 .env.example 复制
# =============================================================================
.PHONY: bootstrap
bootstrap:
	@echo "==> [bootstrap] 检查 Node 版本..."
	@node -v 2>/dev/null | grep -Eq '^v$(REQUIRED_NODE_MAJOR)\.' || { \
		echo "ERROR: 需要 Node.js $(REQUIRED_NODE_MAJOR).x，当前: $$(node -v 2>/dev/null || echo '未安装')"; exit 1; }
	@echo "    Node $$(node -v) OK"
	@echo "==> [bootstrap] 检查 Java 版本..."
	@java -version 2>&1 | grep -Eq 'version "(17|17\.0)' || { \
		echo "ERROR: 需要 Java 17，当前: $$(java -version 2>&1 | head -1 || echo '未安装')"; exit 1; }
	@echo "    Java OK"
	@if [ ! -f $(ENV_FILE) ]; then \
		echo "==> [bootstrap] .env 不存在，从 .env.example 复制..."; \
		cp $(ENV_EXAMPLE) $(ENV_FILE); \
		echo "    已创建 .env，请按需修改其中的密钥配置"; \
	else \
		echo "==> [bootstrap] .env 已存在，跳过复制"; \
	fi
	@echo "==> [bootstrap] 运行 preflight 一致性检查..."
	@chmod +x scripts/preflight.sh
	@scripts/preflight.sh
	@echo "==> [bootstrap] 完成"

# =============================================================================
# up: 启动所有容器（后台运行）
# =============================================================================
.PHONY: up
up:
	@if [ ! -f $(ENV_FILE) ]; then \
		echo "ERROR: .env 不存在，请先执行 make bootstrap"; exit 1; \
	fi
	docker compose up -d --build

# =============================================================================
# down: 停止并移除容器
# =============================================================================
.PHONY: down
down:
	docker compose down

# =============================================================================
# logs: 查看所有容器日志
# =============================================================================
.PHONY: logs
logs:
	docker compose logs -f --tail=200

# =============================================================================
# test-backend: 运行后端测试（使用 Maven Wrapper，禁止 -DskipTests）
# =============================================================================
.PHONY: test-backend
test-backend:
	@echo "==> [test-backend] 使用 Maven Wrapper 运行测试..."
	cd $(BACKEND_DIR) && ./mvnw test -B

# =============================================================================
# build-frontend: 生产构建前端（禁用 sourcemap，使用 npm ci）
# =============================================================================
.PHONY: build-frontend
build-frontend:
	@echo "==> [build-frontend] 安装依赖 (npm ci)..."
	cd $(FRONTEND_DIR) && npm ci
	@echo "==> [build-frontend] 生产构建 (GENERATE_SOURCEMAP=false)..."
	cd $(FRONTEND_DIR) && GENERATE_SOURCEMAP=false npm run build

# =============================================================================
# prod-up: 以生产覆盖文件启动（强制 prod profile，不暴露 MySQL 端口）
# 必须使用 base + override 两个文件，文件名组合固定不可改。
# =============================================================================
.PHONY: prod-up
prod-up:
	@if [ ! -f $(ENV_FILE) ]; then \
		echo "ERROR: .env 不存在，请先执行 make bootstrap"; exit 1; \
	fi
	@echo "==> [prod-up] 运行 preflight..."
	@chmod +x scripts/preflight.sh
	@scripts/preflight.sh
	@echo "==> [prod-up] 使用 docker-compose.yml + docker-compose.prod.yml 构建并启动..."
	docker compose -f docker-compose.yml -f docker-compose.prod.yml up --build -d
	@echo "==> [prod-up] 完成（MySQL 未映射到宿主机；前端:$${FRONTEND_PORT:-3000} 后端:$${BACKEND_PORT:-8000}）"

# =============================================================================
# prod-down: 停止生产栈
# =============================================================================
.PHONY: prod-down
prod-down:
	docker compose -f docker-compose.yml -f docker-compose.prod.yml down
