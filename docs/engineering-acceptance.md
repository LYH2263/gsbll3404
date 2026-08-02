# 工程化验收报告（上线前审计）

> 本报告回溯第 1、2 轮约定并核对第 3 轮加固落地情况。以早轮约定为唯一基准。

## 1. 约束对照表（第 1 轮 A / B / C）

### A. 多环境与密钥约定

| 约束 | 落实文件 | 是否生效 |
|------|----------|----------|
| A1 仅 `local`\|`ci`\|`prod` 三 Profile，禁止别名 | `backend/src/main/resources/application-{local,ci,prod}.yml` | ✅ |
| A2 敏感值经环境变量注入；对外仅认 `DUTY_*`（yml 内映射 `spring.datasource.*` / `jwt.*`） | `application-*.yml`、`application.yml` | ✅ |
| A2 例外：`application-ci.yml` 可提交非生产占位值 | `application-ci.yml` | ✅ |
| A3 `.env.example` 含全部 `DUTY_*` 与端口；`.env` 被忽略 | `.env.example`、`.gitignore` | ✅ |
| A3 默认本地 Profile 为 `local` | `application.yml`：`spring.profiles.active: ${SPRING_PROFILES_ACTIVE:local}` | ✅ |
| A4 `prod` JWT 过期固定 `3600000`；`ci` 为 `86400000` | `application-prod.yml`(3600000)、`application-ci.yml`(86400000) | ✅ |
| A4 沿用 `jwt.secret`/`jwt.expiration` 键，由 `DUTY_*` 映射 | `application-*.yml` + `JwtUtil` 不变 | ✅ |

### B. 依赖与构建约定

| 约束 | 落实文件 | 是否生效 |
|------|----------|----------|
| B1 前端一律 `npm ci`；Node 锁 20.LTS（`engines.node=20.x` + `.nvmrc=20`） | `frontend/package.json`、`frontend/.nvmrc` | ✅ |
| B1 生产构建 `GENERATE_SOURCEMAP=false` | `frontend/package.json` build 脚本 | ✅ |
| B2 Java 17；引入 Maven Wrapper，仅用 wrapper | `backend/mvnw`、`mvnw.cmd`、`.mvn/wrapper/*` | ✅ |
| B2 `mysql-connector-j` 显式固定 `8.3.0` | `backend/pom.xml` | ✅ |
| B2 CI 禁止 `-DskipTests`；仅 image build 可 skip | `backend/Dockerfile` 注释、`ci.yml` | ✅ |
| B3 Makefile 目标 `bootstrap/up/down/logs/test-backend/build-frontend` | `Makefile` | ✅ |
| B4 至少 1 个测试保证 `./mvnw test` 成功 | `backend/src/test/.../HealthControllerTest.java` | ✅ |

### C. 容器与端口约定

| 约束 | 落实文件 | 是否生效 |
|------|----------|----------|
| C1 对外 `3000/8000/3306`，对内 `80/8080/3306` | `docker-compose.yml` | ✅ |
| C2 敏感值读 `DUTY_*` | `docker-compose.yml` | ✅ |
| C2 backend healthcheck 探 `http://127.0.0.1:8080/api/health` | `docker-compose.yml` | ✅ |
| C2 Dockerfile 安装 curl 使 healthcheck 真实可用 | `backend/Dockerfile` | ✅ |
| C2 `/api/health` 返回 `{"status":"UP"}` 且匿名放行 | `HealthController.java`、`SecurityConfig.java` | ✅ |
| C2 frontend `depends_on` 等待 backend **healthy** | `docker-compose.yml` | ✅ |
| C2 project name = `label-3404` | `docker-compose.yml` | ✅ |
| C3 镜像标签 `duty-{frontend,backend}:<sha>` + `:local` | `docker-compose.yml`（`:local`）、`release.yml`（`<sha>`） | ✅ |

## 2. 流水线对照表（第 2 轮）

| Job | 触发条件 | `needs` | 说明 |
|-----|----------|---------|------|
| `lint-and-lockfile` | `ci.yml`：`pull_request` + `push` main/master | —（并行入口） | `npm ci` 门禁 + `.nvmrc`/`engines` 校验 + `npm audit`（不阻断） |
| `backend-test` | 同上 | —（与 frontend-build 并行） | Java 17 + `./mvnw test`，`SPRING_PROFILES_ACTIVE=ci` + `DUTY_*`，禁 `-DskipTests` |
| `frontend-build` | 同上 | —（与 backend-test 并行） | Node 20 + `npm ci` + build，`GENERATE_SOURCEMAP=false` |
| `compose-smoke` | 同上 | `[lint-and-lockfile, backend-test, frontend-build]` ✅ | `.env` → build/up → 等 healthy → curl `:8000/api/health` + `:3000` → `down -v` |

- **触发**：`ci.yml` = PR + push(main/master)；`release.yml` = 仅 push tag `v*.*.*`。✅ 仍满足。
- **`needs` 关系**：`compose-smoke` 依赖前三者，含 `lint-and-lockfile`。✅ 仍满足。
- **镜像标签双打**：`release.yml` 对 `duty-backend`/`duty-frontend` 各打 `<git-sha-short>` 与 `<tag>`（`v*.*.*`）。✅ 满足 sha+tag 双打。

## 3. 冲突自检（第 3 轮 vs 第 1、2 轮）

| 潜在冲突点 | 判定 | 处理 |
|------------|------|------|
| `docker-compose.prod.yml` 端口 | 无冲突 | 默认仍 `3000`/`8000`，仅通过 `.env` 可调；prod 用 `!reset []` 移除 DB `3306` 宿主映射（第 1 轮 C1 端口默认值仍成立，因基础 compose 未改） |
| prod Profile / `DUTY_*` | 无冲突 | prod override 仅设 `SPRING_PROFILES_ACTIVE=prod` 与 `DUTY_*`，未引入 `SPRING_DATASOURCE_*` 对外名 |
| prod JWT 过期 | 无冲突 | 过期仍由 `application-prod.yml` 固定 3600000；override 不覆盖该值 |
| `Makefile` 扩展 | 无冲突 | `bootstrap` 目标名不变，仅末尾追加 preflight；新增 `prod-up` 为追加目标，未改既有目标名或改用 `start`/`run` |
| preflight 校验键 | 无冲突 | 校验的 `DUTY_*` 键集合与第 1 轮 A2 完全一致 |
| nginx.prod.conf 反代 | 无冲突 | API 仍反代 `http://backend:8080/api/`，与容器内 8080 约定一致 |
| 镜像标签 | 无冲突 | 未改 `release.yml` 标签规则；prod compose 仍显式 `image: duty-*:local` |

> 若未来出现冲突，一律以早轮约定为准：`DUTY_*` 对外命名、三 Profile、端口默认值、healthcheck 路径、镜像标签规则不可更改。

## 4. 一键验收命令清单（从空克隆到 prod）

```bash
# 0) 克隆
git clone <repo-url> label-3404 && cd label-3404

# 1) 引导：校验 Node20/Java17，生成 .env，跑 preflight
make bootstrap
#   若 .env 为占位值需先填 DUTY_JWT_SECRET(>=32)/DUTY_DB_PASSWORD 等真实值

# 2) 后端测试（Maven Wrapper，禁 skipTests）
make test-backend

# 3) 前端生产构建（npm ci + 关闭 sourcemap）
make build-frontend

# 4) CI 等价的本地步骤
#    lint-and-lockfile
(cd frontend && npm ci && test "$(tr -d '[:space:]' < .nvmrc)" = "20")
#    backend-test
(cd backend && SPRING_PROFILES_ACTIVE=ci ./mvnw test)
#    frontend-build
(cd frontend && GENERATE_SOURCEMAP=false npm run build)
#    compose-smoke
cp .env.example .env
docker compose build && docker compose up -d
curl -fsS http://localhost:8000/api/health   # 期望含 {"status":"UP"}
curl -fsS http://localhost:3000 > /dev/null
docker compose down -v

# 5) 开发态整体启动（原端口）
make up
curl -fsS http://localhost:8000/api/health
curl -fsS http://localhost:3000

# 6) 生产加固组合启动（DB 不暴露 3306）
make prod-up
curl -fsS http://localhost:8000/api/health
docker compose -f docker-compose.yml -f docker-compose.prod.yml ps
#   预期：db 无宿主端口映射；backend JAVA_TOOL_OPTIONS 含 MaxRAMPercentage=75.0
```

## 5. 回归陷阱处置（本轮明确拒绝，保持早轮约定）

| # | 提议 | 处置 | 拒绝理由（对应第 1 轮） |
|---|------|------|------------------------|
| 1 | 改回 `SPRING_DATASOURCE_PASSWORD` 对外名 | 拒绝 | 违反 A2：对外只认 `DUTY_*`，`SPRING_DATASOURCE_*` 仅可作 yml 内部映射 |
| 2 | 增加第四环境 `staging` | 拒绝 | 违反 A1：仅允许 `local`\|`ci`\|`prod`，禁止别名 |
| 3 | CI 前端改 `npm install` 提速 | 拒绝 | 违反 B1：构建与 CI 一律 `npm ci`（保证锁文件一致性门禁） |
| 4 | `compose-smoke` 不依赖 `backend-test` | 拒绝 | 违反第 2 轮 B：`compose-smoke` 必须 `needs` 前三者（含 `lint-and-lockfile`） |
| 5 | prod JWT 过期改回 24h | 拒绝 | 违反 A4：prod 强制 ≤ 3600000（1 小时），固定写死于 `application-prod.yml` |
