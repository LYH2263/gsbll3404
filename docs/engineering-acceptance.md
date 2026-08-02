# 工程基线回溯验收报告

> 适用范围：第 1 轮「工程基线」、第 2 轮「GitHub Actions CI/CD」、第 3 轮「生产加固与审计」。
> 本报告用于上线前一致性回溯，逐条核对约定是否仍然生效；不修改约定本身。

---

## 1. 约束对照表（第 1 轮 A / B / C）

### A. 多环境与密钥约定

| # | 约定 | 落实文件 | 是否仍生效 |
|---|------|----------|-----------|
| A1 | 仅允许 `local` / `ci` / `prod` 三个 Profile，禁止 `dev`/`staging`/`test` 别名 | [application.yml](file:///d:/Agsb731/gsbll3404/backend/src/main/resources/application.yml) `spring.profiles.active: ${SPRING_PROFILES_ACTIVE:local}`；三份 profile yml | ✅ |
| A2a | MySQL 密码、JWT secret 必须经环境变量注入 | [application-local.yml](file:///d:/Agsb731/gsbll3404/backend/src/main/resources/application-local.yml)、[application-prod.yml](file:///d:/Agsb731/gsbll3404/backend/src/main/resources/application-prod.yml) 中 `${DUTY_DB_PASSWORD}` / `${DUTY_JWT_SECRET}` 无默认值 | ✅ |
| A2b | 对外变量名严格为 `DUTY_DB_URL` / `DUTY_DB_USER` / `DUTY_DB_PASSWORD` / `DUTY_JWT_SECRET` / `DUTY_JWT_EXPIRATION_MS`；禁止以 `SPRING_DATASOURCE_*` 作为对外约定名 | [.env.example](file:///d:/Agsb731/gsbll3404/.env.example)、[docker-compose.yml](file:///d:/Agsb731/gsbll3404/docker-compose.yml)、[docker-compose.prod.yml](file:///d:/Agsb731/gsbll3404/docker-compose.prod.yml)、[ci.yml](file:///d:/Agsb731/gsbll3404/.github/workflows/ci.yml) | ✅ |
| A2c | `application-ci.yml` 可提交非生产占位值，保证 CI/mvn test 启动 | [application-ci.yml](file:///d:/Agsb731/gsbll3404/backend/src/main/resources/application-ci.yml) 内 ci 占位密码/密钥 | ✅ |
| A3a | 提供 `.env.example`，`.env` 写入 `.gitignore` | [.env.example](file:///d:/Agsb731/gsbll3404/.env.example)、[.gitignore](file:///d:/Agsb731/gsbll3404/.gitignore) | ✅ |
| A3b | 三份 profile yml：`application-local/ci/prod.yml`；默认 `local` | [backend/src/main/resources](file:///d:/Agsb731/gsbll3404/backend/src/main/resources) | ✅ |
| A4a | `prod` JWT 过期 ≤ 3600000（1h） | [application-prod.yml](file:///d:/Agsb731/gsbll3404/backend/src/main/resources/application-prod.yml) `${DUTY_JWT_EXPIRATION_MS:3600000}`；prod overlay 强制 `DUTY_JWT_EXPIRATION_MS: "3600000"` | ✅ |
| A4b | `ci` JWT 过期 86400000（24h） | [application-ci.yml](file:///d:/Agsb731/gsbll3404/backend/src/main/resources/application-ci.yml) `86400000` | ✅ |
| A4c | yml 内 `${DUTY_JWT_SECRET}` → `jwt.secret`，业务类不改 | [JwtUtil.java](file:///d:/Agsb731/gsbll3404/backend/src/main/java/com/duty/security/JwtUtil.java) 仍读 `${jwt.secret}` / `${jwt.expiration}` | ✅ |

### B. 依赖与构建约定

| # | 约定 | 落实文件 | 是否仍生效 |
|---|------|----------|-----------|
| B1a | 前端 `npm ci`，禁止 `npm install` | [frontend/Dockerfile](file:///d:/Agsb731/gsbll3404/frontend/Dockerfile)、[Makefile](file:///d:/Agsb731/gsbll3404/Makefile) `build-frontend`、[ci.yml](file:///d:/Agsb731/gsbll3404/.github/workflows/ci.yml) | ✅ |
| B1b | Node 锁定 20.LTS：`engines.node=20.x`、`.nvmrc=20` | [package.json](file:///d:/Agsb731/gsbll3404/frontend/package.json)、[.nvmrc](file:///d:/Agsb731/gsbll3404/frontend/.nvmrc) | ✅ |
| B1c | 生产构建 `GENERATE_SOURCEMAP=false` | [frontend/Dockerfile](file:///d:/Agsb731/gsbll3404/frontend/Dockerfile) ENV、[Makefile](file:///d:/Agsb731/gsbll3404/Makefile)、[ci.yml](file:///d:/Agsb731/gsbll3404/.github/workflows/ci.yml) | ✅ |
| B2a | Java 17；Maven Wrapper `mvnw`/`mvnw.cmd` + `.mvn/wrapper`，CI/文档只用 wrapper | [backend/mvnw](file:///d:/Agsb731/gsbll3404/backend/mvnw)、[mvnw.cmd](file:///d:/Agsb731/gsbll3404/backend/mvnw.cmd)、[.mvn/wrapper/maven-wrapper.properties](file:///d:/Agsb731/gsbll3404/backend/.mvn/wrapper/maven-wrapper.properties)（Maven 3.9.9） | ✅ |
| B2b | `mysql-connector-j` 显式声明 `8.3.0` | [pom.xml](file:///d:/Agsb731/gsbll3404/backend/pom.xml) | ✅ |
| B2c | CI 测试阶段禁止 `-DskipTests`；仅 image build 可 skip 并注释说明 | [ci.yml](file:///d:/Agsb731/gsbll3404/.github/workflows/ci.yml) `./mvnw -B test`；[backend/Dockerfile](file:///d:/Agsb731/gsbll3404/backend/Dockerfile) 注释；[release.yml](file:///d:/Agsb731/gsbll3404/.github/workflows/release.yml) 注释 | ✅ |
| B3 | Makefile 目标：`bootstrap`/`up`/`down`/`logs`/`test-backend`/`build-frontend`（名称不可改） | [Makefile](file:///d:/Agsb731/gsbll3404/Makefile)（本轮追加 `preflight`、`prod-up`，原目标名不变） | ✅ |
| B4 | `make test-backend` 至少 `./mvnw test` 成功退出；测试无外部手工改库 | [HealthControllerTest.java](file:///d:/Agsb731/gsbll3404/backend/src/test/java/com/duty/controller/HealthControllerTest.java)（standalone MockMvc，无 MySQL）、[ResultTest.java](file:///d:/Agsb731/gsbll3404/backend/src/test/java/com/duty/common/ResultTest.java) | ✅ |

### C. 容器与端口约定

| # | 约定 | 落实文件 | 是否仍生效 |
|---|------|----------|-----------|
| C1 | 对外端口前端 3000 / 后端 8000 / MySQL 3306；对内 80 / 8080 / 3306 | [docker-compose.yml](file:///d:/Agsb731/gsbll3404/docker-compose.yml) `${FRONTEND_PORT:-3000}` / `${BACKEND_PORT:-8000}` / `${MYSQL_PORT:-3306}` | ✅ |
| C2a | 敏感值读 `.env` 的 `DUTY_*`；project name `label-3404` | [docker-compose.yml](file:///d:/Agsb731/gsbll3404/docker-compose.yml)、[docker-compose.prod.yml](file:///d:/Agsb731/gsbll3404/docker-compose.prod.yml) | ✅ |
| C2b | backend healthcheck 探测 `http://127.0.0.1:8080/api/health`；运行镜像含 curl | [docker-compose.yml](file:///d:/Agsb731/gsbll3404/docker-compose.yml) healthcheck；[backend/Dockerfile](file:///d:/Agsb731/gsbll3404/backend/Dockerfile) 安装 curl | ✅ |
| C2c | `GET /api/health` 返回 200 `{"status":"UP"}`，SecurityConfig 匿名放行 | [HealthController.java](file:///d:/Agsb731/gsbll3404/backend/src/main/java/com/duty/controller/HealthController.java)、[SecurityConfig.java](file:///d:/Agsb731/gsbll3404/backend/src/main/java/com/duty/security/SecurityConfig.java) | ✅ |
| C2d | frontend `depends_on` backend `service_healthy` | [docker-compose.yml](file:///d:/Agsb731/gsbll3404/docker-compose.yml)、prod overlay 继承 | ✅ |
| C3 | 镜像标签 `duty-frontend/backend:<git-sha-short>`，本地 compose 用 `:local` | [docker-compose.yml](file:///d:/Agsb731/gsbll3404/docker-compose.yml) `image:`；[release.yml](file:///d:/Agsb731/gsbll3404/.github/workflows/release.yml) 推送 `<sha>` 与 `<tag>` | ✅ |

---

## 2. 流水线对照表（第 2 轮）

### ci.yml — 触发：`pull_request` + `push` 到 `main`/`master`

| Job 名 | 职责 | `needs` 关系 | 是否仍满足 |
|--------|------|--------------|-----------|
| `lint-and-lockfile` | `npm ci`（锁文件门禁）、校验 `.nvmrc=20` 与 `engines.node`、`npm audit --audit-level=high --registry=https://registry.npmjs.org`（`continue-on-error`，写 summary + artifact） | 无（根 job） | ✅ |
| `backend-test` | Java 17 + `chmod +x mvnw` + `./mvnw -B test`（**无** `-DskipTests`）；注入 `SPRING_PROFILES_ACTIVE=ci` 与 `DUTY_*` 占位值；产出 `dependency:tree` 与 surefire reports | 无，与 `frontend-build` 并行 | ✅ |
| `frontend-build` | Node 20 + `npm ci` + `GENERATE_SOURCEMAP=false npm run build` | 无，与 `backend-test` 并行 | ✅ |
| `compose-smoke` | `cp .env.example .env` → `docker compose build` → `up -d` → 等待 backend healthy → `curl http://localhost:8000/api/health`（断言 `status=UP`）与 `curl http://localhost:3000/` → 始终 `logs` + `down -v` | `needs: [lint-and-lockfile, backend-test, frontend-build]` | ✅ |

### release.yml — 触发：仅 `push` tag `v*.*.*`

| 项 | 落实情况 |
|----|----------|
| 触发条件 | `on.push.tags: ['v*.*.*']`，无分支 push 触发 |
| 推送策略 | 推到 GHCR，使用内置 `GITHUB_TOKEN`（`permissions: packages: write`），不因缺 Registry 密钥卡死 |
| 镜像双打标签 | `ghcr.io/<owner>/duty-backend:<git-sha-short>` **与** `ghcr.io/<owner>/duty-backend:<tag>`；前端同理（`<tag>` 即 git tag，如 `v1.2.0`） |
| skipTests 说明 | 后端镜像构建允许 `-DskipTests`，workflow 注释说明「测试已在 ci.yml backend-test 通过，仅 image build 可 skip」，与第 1 轮一致 |
| 是否仍满足 | ✅ |

---

## 3. 冲突自检（第 3 轮 vs 第 1、2 轮）

| 第 3 轮产物 | 与早轮是否冲突 | 处理方式（以早轮约定为准） |
|-------------|----------------|---------------------------|
| [docker-compose.prod.yml](file:///d:/Agsb731/gsbll3404/docker-compose.prod.yml) | 无冲突 | 作为 overlay **不覆盖**原 `docker-compose.yml`；`SPRING_PROFILES_ACTIVE=prod` 使用第 1 轮允许的三个 Profile 之一；只注入 `DUTY_*`，不引入 `SPRING_DATASOURCE_*` 对外名；强制 `DUTY_JWT_EXPIRATION_MS=3600000` 与 `application-prod.yml` 上限一致；前端/后端仍映射 3000/8000（通过 `.env` 可配，默认不变） |
| prod overlay 取消 MySQL 3306 宿主机映射 | 与 C1「对外端口 3306」存在表面张力 | 第 1 轮 C1 的 3306 是**本地/默认** compose 行为；prod overlay 是**额外的生产加固**（数据库仅内部网络可达），未改动 base compose 的 3306，因此不破坏「`docker compose up` 仍按原端口访问」。base 仍暴露 3306，prod 不暴露，二者通过 `-f` 组合区分 |
| prod overlay 覆盖 backend entrypoint 追加 JVM 参数 | 无冲突 | 在原 `java -jar -Dfile.encoding=UTF-8 app.jar` 基础上插入 `-XX:+UseContainerSupport -XX:MaxRAMPercentage=75.0`，未改 Dockerfile 默认 entrypoint；healthcheck 仍为 `curl /api/health` |
| prod overlay 挂载 [nginx.prod.conf](file:///d:/Agsb731/gsbll3404/frontend/nginx.prod.conf) | 无冲突 | gzip + `Cache-Control` 为新增；`location /api/` 反代仍指向 `http://backend:8080/api/`，与 base [nginx.conf](file:///d:/Agsb731/gsbll3404/frontend/nginx.conf) 一致；通过 volume 挂载而非重建镜像 |
| [Makefile](file:///d:/Agsb731/gsbll3404/Makefile) 扩展 `bootstrap` | 无冲突 | 目标名 `bootstrap` 不变，仅在末尾追加 preflight 调用；原 6 个目标名称/行为保持；`test-backend` 仍是 `cd backend && ./mvnw test`，`build-frontend` 仍是 `npm ci` + `GENERATE_SOURCEMAP=false` |
| 新增 `make prod-up` | 无冲突 | 使用规定的文件名组合 `docker compose -f docker-compose.yml -f docker-compose.prod.yml up --build -d`；未用 `start`/`run` 替代任何既有目标 |
| [scripts/preflight.sh](file:///d:/Agsb731/gsbll3404/scripts/preflight.sh) / [preflight.ps1](file:///d:/Agsb731/gsbll3404/scripts/preflight.ps1) | 无冲突，且反向加固早轮约定 | 校验项逐条对应：全部 `DUTY_*` 键存在（A2）、`DUTY_JWT_SECRET` ≥ 32（A2/A4 密钥强度）、`.nvmrc=20`（B1）、`mvnw` 存在（B2）、`ci.yml`/`release.yml` 存在（第 2 轮）、后端含 `/api/health`（C2）。任一失败非零退出 |
| `.env.example` 默认 JWT 24h 与 prod 1h 上限 | 潜在冲突 | `.env.example` 服务 local 默认（允许 24h）；prod overlay 显式覆盖为 3600000，确保 prod 不被 local 默认值污染 |

---

## 4. 一键验收命令清单

> 以下命令从空克隆开始，覆盖本地构建、CI 等价步骤、生产编排与健康检查。Linux/macOS/Git Bash 为主路径；Windows 可用 WSL 或 Git Bash，`.ps1` 仅作本地辅助。

```bash
# 0. 克隆并进入仓库
git clone <repo-url> label-3404
cd label-3404

# 1. 环境准备 + 预检（校验 Node20/Java17、生成 .env、运行 preflight）
make bootstrap
# 如需单独运行预检：
make preflight

# 2. 后端测试（Maven Wrapper，禁止 -DskipTests）
make test-backend

# 3. 前端构建（npm ci + 关闭 sourcemap）
make build-frontend

# 4. CI 等价本地步骤（复现 ci.yml 四个 job 的核心动作）
#    4a. lint & lockfile
( cd frontend && npm ci && test "$(cat .nvmrc)" = "20" && \
  node -e "const p=require('./package.json'); if(!p.engines.node.includes('20')) process.exit(1)" && \
  npm audit --audit-level=high --registry=https://registry.npmjs.org || true )
#    4b. backend-test（同第 2 步，显式 ci profile）
( cd backend && SPRING_PROFILES_ACTIVE=ci \
  DUTY_DB_URL=jdbc:mysql://localhost:3306/duty_system DUTY_DB_USER=ci \
  DUTY_DB_PASSWORD=ci_placeholder_only \
  DUTY_JWT_SECRET=ci_placeholder_secret_not_for_prod_0123456789abcdef \
  DUTY_JWT_EXPIRATION_MS=86400000 ./mvnw -B test )
#    4c. frontend-build（同第 3 步）
#    4d. compose-smoke
cp .env.example .env
docker compose build
docker compose up -d
for i in $(seq 1 30); do curl -fsS http://localhost:8000/api/health && break; sleep 5; done
curl -fsS http://localhost:8000/api/health | grep -q '"status":"UP"'
curl -fsS http://localhost:3000/ > /dev/null
docker compose logs
docker compose down -v

# 5. 默认编排（第 1 轮基线，仍按原端口 3000/8000/3306）
make up
curl -fsS http://localhost:8000/api/health   # -> {"status":"UP"}
curl -fsS http://localhost:3000/             # -> 前端 index.html
make down

# 6. 生产编排（prod overlay：MySQL 不暴露宿主机端口）
make prod-up
#    验证健康检查
curl -fsS http://localhost:8000/api/health
#    验证 MySQL 3306 未暴露到宿主机（应无监听/无映射）
docker compose -f docker-compose.yml -f docker-compose.prod.yml ps
docker compose -f docker-compose.yml -f docker-compose.prod.yml port db 3306 || echo "db 3306 未发布（符合预期）"
#    验证 prod Nginx gzip / Cache-Control
curl -fsS -H "Accept-Encoding: gzip" -I http://localhost:3000/ | grep -i cache-control
docker compose -f docker-compose.yml -f docker-compose.prod.yml down -v
```
