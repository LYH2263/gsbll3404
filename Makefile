# ==========================================================================
# 辅导员值班系统 - 工程基线 Makefile
# 说明：目标名称为对外约定（bootstrap/up/down/logs/test-backend/build-frontend），
# 后续只允许追加新目标，不得改名或用 start/run 替代。
# Windows 宿主机请通过 Git Bash / WSL 执行 make。
# ==========================================================================

.PHONY: bootstrap up prod-up down logs test-backend build-frontend

# 校验 Node 20.x / Java 17，并初始化 .env（若不存在则从 .env.example 复制），末尾执行 preflight
bootstrap:
	@command -v node >/dev/null 2>&1 || { echo "缺少 Node.js，请安装 20.x LTS"; exit 1; }
	@node -e "const m=process.version.slice(1).split('.')[0]; if(m!=='20'){console.error('Node 版本需为 20.x，当前为 '+process.version); process.exit(1);}"
	@command -v java >/dev/null 2>&1 || { echo "缺少 Java，请安装 JDK 17"; exit 1; }
	@if [ ! -f .env ]; then cp .env.example .env && echo "已生成 .env（占位值，请按需修改）"; else echo ".env 已存在，跳过复制"; fi
	@echo "bootstrap 完成"
	@bash scripts/preflight.sh

up:
	docker compose up --build -d

# 生产启动：基座 + 生产覆盖文件（组合文件名固定，DB 不暴露宿主机端口）
prod-up:
	docker compose -f docker-compose.yml -f docker-compose.prod.yml up --build -d

down:
	docker compose down

logs:
	docker compose logs -f

# 测试阶段禁止 -DskipTests；唯一例外是镜像构建阶段（见 backend/Dockerfile 注释）
test-backend:
	cd backend && ./mvnw test

# 前端构建与 CI 一律使用 npm ci，禁止 npm install
build-frontend:
	cd frontend && npm ci && npm run build
