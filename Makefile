.PHONY: bootstrap up down logs test-backend build-frontend prod-up preflight

COMPOSE := docker compose

bootstrap:
	@echo ">> 校验运行时版本..."
	@node -e "const v=process.versions.node.split('.')[0]; if(v!=='20'){console.error('需要 Node 20.x（当前 '+process.versions.node+'），请使用 nvm use 20'); process.exit(1);}"
	@java -version 2>&1 | grep -q '"17\.' || (echo "需要 Java 17（Temurin/OpenJDK 17）"; exit 1)
	@echo ">> Node/Java 版本校验通过"
	@if [ ! -f .env ]; then cp .env.example .env; echo ">> 已从 .env.example 创建 .env，请按需修改密钥"; else echo ">> .env 已存在，跳过复制"; fi
	@echo ">> 运行 preflight 基线校验..."
	@./scripts/preflight.sh

preflight:
	@./scripts/preflight.sh

up:
	$(COMPOSE) up --build -d

down:
	$(COMPOSE) down

logs:
	$(COMPOSE) logs -f

test-backend:
	cd backend && ./mvnw test

build-frontend:
	cd frontend && npm ci && GENERATE_SOURCEMAP=false npm run build

prod-up:
	$(COMPOSE) -f docker-compose.yml -f docker-compose.prod.yml up --build -d
