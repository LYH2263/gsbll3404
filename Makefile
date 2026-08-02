# ==========================================================================
# 辅导员值班系统 - 工程化 Makefile
# 目标名称固定，后续轮次可追加新目标，但不得改名或用 start/run 替代。
# ==========================================================================

# 后端一律通过 Maven Wrapper 调用，禁止依赖宿主 mvn。
MVNW := ./mvnw

.PHONY: bootstrap up down logs test-backend build-frontend prod-up

## bootstrap: 校验 Node/Java 工具链；若无 .env 则由 .env.example 复制生成；末尾跑 preflight
bootstrap:
	@echo ">> 校验 Node（要求 20.LTS）..."
	@node -v || (echo "缺少 Node，请安装 Node 20.x" && exit 1)
	@echo ">> 校验 Java（要求 17）..."
	@java -version || (echo "缺少 Java 17" && exit 1)
	@if [ ! -f .env ]; then \
		cp .env.example .env; \
		echo ">> 已由 .env.example 生成 .env，请按需填入真实 DUTY_* 值"; \
	else \
		echo ">> .env 已存在，跳过复制"; \
	fi
	@echo ">> 运行上线前预检 preflight..."
	@bash scripts/preflight.sh

## up: 构建并后台启动全部服务
up:
	docker compose up --build -d

## down: 停止并移除全部服务
down:
	docker compose down

## logs: 跟随查看全部服务日志
logs:
	docker compose logs -f

## test-backend: 通过 wrapper 跑后端测试（CI 禁止 -DskipTests）
test-backend:
	cd backend && $(MVNW) test

## build-frontend: 使用 npm ci + 生产构建（禁止 npm install；关闭 sourcemap）
build-frontend:
	cd frontend && npm ci && GENERATE_SOURCEMAP=false npm run build

## prod-up: 以生产加固组合启动（基础 compose + prod override）
prod-up:
	docker compose -f docker-compose.yml -f docker-compose.prod.yml up --build -d
