# 工程化基线验收报告（第 3 轮 · 上线前审计）

> 本文档用于回溯核对第 1 轮「工程基线」与第 2 轮「CI/CD」的全部约束在当前仓库中是否仍然生效，并记录第 3 轮生产加固项与「回归陷阱」的拒绝理由。

- 仓库根：`d:\Agsb731\gsbll3404`
- Compose project name：`label-3404`（不可更改）
- 审计日期：2026-08-02

---

## 1. 第 1 轮约束对照表

### A. 多环境与密钥约定

| # | 约束 | 当前落实文件 / 位置 | 是否仍生效 |
|---|------|---------------------|-----------|
| A1 | 仅允许 `local` / `ci` / `prod` 三个 Profile，禁止 `dev`/`staging`/`test` 别名 | [application-local.yml](file:///d:/Agsb731/gsbll3404/backend/src/main/resources/application-local.yml)、[application-ci.yml](file:///d:/Agsb731/gsbll3404/backend/src/main/resources/application-ci.yml)、[application-prod.yml](file:///d:/Agsb731/gsbll3404/backend/src/main/resources/application-prod.yml) | ✅ |
| A2 | 敏感配置经环境变量注入，命名严格为 `DUTY_DB_URL` / `DUTY_DB_USER` / `DUTY_DB_PASSWORD` / `DUTY_JWT_SECRET` / `DUTY_JWT_EXPIRATION_MS` | [application.yml](file:///d:/Agsb731/gsbll3404/backend/src/main/resources/application.yml)、[docker-compose.yml](file:///d:/Agsb731/gsbll3404/docker-compose.yml)、[docker-compose.prod.yml](file:///d:/Agsb731/gsbll3404/docker-compose.prod.yml) | ✅ |
| A3 | 对外禁止 `SPRING_DATASOURCE_*`；yml 内部可映射 | compose / workflows / preflight / `.env.example` 对外全部使用 `DUTY_*`，无 `SPRING_DATASOURCE_*` | ✅ |
| A4 | `application-ci.yml` 可提交非生产占位值；`local`/`prod` 不写死真实密钥 | [application-ci.yml](file:///d:/Agsb731/gsbll3404/backend/src/main/resources/application-ci.yml) 有占位默认值；`application-prod.yml` 的 `DUTY_DB_*` 与 `DUTY_JWT_SECRET` 无默认值 | ✅ |
| A5 | 提供 `.env.example`（含全部 `DUTY_*` 与端口说明，占位符值） | [.env.example](file:///d:/Agsb731/gsbll3404/.env.example) | ✅ |
| A6 | `.env` 写入 `.gitignore` | [.gitignore](file:///d:/Agsb731/gsbll3404/.gitignore) 第 6 行 `.env` | ✅ |
| A7 | 三个 profile yml 齐备；默认激活 `local`（`spring.profiles.active`） | [application.yml](file:///d:/Agsb731/gsbll3404/backend/src/main/resources/application.yml) 第 10–11 行 `active: ${SPRING_PROFILES_ACTIVE:local}` | ✅ |
| A8 | `prod` JWT 过期 ≤ `3600000`（1h）；`ci` 允许 `86400000`，差异写入 yml | [application-prod.yml](file:///d:/Agsb731/gsbll3404/backend/src/main/resources/application-prod.yml) 第 9 行 `3600000`；[application-ci.yml](file:///d:/Agsb731/gsbll3404/backend/src/main/resources/application-ci.yml) 第 9 行 `86400000`；prod compose 显式注入 `DUTY_JWT_EXPIRATION_MS: 3600000` 防止被 `.env` 覆盖 | ✅ |
| A9 | `JwtUtil` 继续通过 `jwt.secret` / `jwt.expiration` 读取，yml 用 `${DUTY_*}` 映射，不改业务类 | [JwtUtil.java](file:///d:/Agsb731/gsbll3404/backend/src/main/java/com/duty/security/JwtUtil.java) 仍为 `@Value("${jwt.secret}")` / `@Value("${jwt.expiration}")` | ✅ |

### B. 依赖与构建约定

| # | 约束 | 当前落实位置 | 是否仍生效 |
|---|------|-------------|-----------|
| B1 | 前端构建/CI 一律 `npm ci`，禁止 `npm install` | [frontend/Dockerfile](file:///d:/Agsb731/gsbll3404/frontend/Dockerfile)、[ci.yml](file:///d:/Agsb731/gsbll3404/.github/workflows/ci.yml)、[Makefile](file:///d:/Agsb731/gsbll3404/Makefile) `build-frontend` | ✅ |
| B2 | Node 锁定 20.LTS：`engines.node=20.x` + `.nvmrc` 内容仅 `20` | [frontend/package.json](file:///d:/Agsb731/gsbll3404/frontend/package.json) `engines.node`；[frontend/.nvmrc](file:///d:/Agsb731/gsbll3404/frontend/.nvmrc) | ✅ |
| B3 | 生产构建 `GENERATE_SOURCEMAP=false` | [frontend/Dockerfile](file:///d:/Agsb731/gsbll3404/frontend/Dockerfile) `ENV GENERATE_SOURCEMAP=false`；CI `frontend-build` job 设同名 env 并校验无 `.map` 产物 | ✅ |
| B4 | Java 17 + Maven Wrapper（`mvnw`/`mvnw.cmd` + `.mvn/wrapper`），CI/文档禁用宿主 `mvn` | [backend/mvnw](file:///d:/Agsb731/gsbll3404/backend/mvnw)、[backend/mvnw.cmd](file:///d:/Agsb731/gsbll3404/backend/mvnw.cmd)、[backend/.mvn/wrapper/](file:///d:/Agsb731/gsbll3404/backend/.mvn/wrapper)；CI 用 `./mvnw -B test`；preflight 强制检查 `mvnw` 存在 | ✅ |
| B5 | `mysql-connector-j` 显式版本 `8.3.0`（不靠 BOM 隐式版本） | [pom.xml](file:///d:/Agsb731/gsbll3404/backend/pom.xml) 第 49–54 行 `<version>8.3.0</version>` | ✅ |
| B6 | 测试阶段不得跳过；CI 禁止 `-DskipTests`；仅 Docker image build 可 skip 并注释 | CI `backend-test` 使用 `./mvnw -B test`（无 skip）；[backend/Dockerfile](file:///d:/Agsb731/gsbll3404/backend/Dockerfile) 第 10–12 行注释「仅在 Docker 镜像构建阶段允许」；release.yml 有同样注释 | ✅ |
| B7 | `Makefile` 固定目标 `bootstrap` / `up` / `down` / `logs` / `test-backend` / `build-frontend`，名称不可改 | [Makefile](file:///d:/Agsb731/gsbll3404/Makefile) 全部存在；第 3 轮追加 `prod-up` / `prod-down`（追加不改名） | ✅ |
| B8 | `make test-backend` 至少保证 `./mvnw test` 成功退出，无外部手工改库 | 纯单元/切片测试：[JwtUtilTest.java](file:///d:/Agsb731/gsbll3404/backend/src/test/java/com/duty/security/JwtUtilTest.java)、[HealthControllerTest.java](file:///d:/Agsb731/gsbll3404/backend/src/test/java/com/duty/controller/HealthControllerTest.java)，均不依赖 MySQL | ✅ |

### C. 容器与端口约定

| # | 约束 | 当前落实位置 | 是否仍生效 |
|---|------|-------------|-----------|
| C1 | 对外端口兼容：前端 3000、后端 8000、MySQL 3306；对内 80/8080/3306 | [docker-compose.yml](file:///d:/Agsb731/gsbll3404/docker-compose.yml) 端口映射保持原值；prod 下前端/后端仍默认 3000/8000 且可由 `.env` 覆盖 | ✅ |
| C2 | compose 敏感值改为读 `.env` 的 `DUTY_*` | 无硬编码密码；`MYSQL_ROOT_PASSWORD`、`DUTY_DB_PASSWORD`、`DUTY_JWT_SECRET` 均来自环境变量 | ✅ |
| C3 | backend healthcheck 探测 `http://127.0.0.1:8080/api/health`，且真实可用 | [docker-compose.yml](file:///d:/Agsb731/gsbll3404/docker-compose.yml) 第 39–44 行 `curl -fsS`；运行时镜像安装 curl（[backend/Dockerfile](file:///d:/Agsb731/gsbll3404/backend/Dockerfile) 第 18–21 行） | ✅ |
| C4 | 新增 `GET /api/health`，HTTP 200，`{"status":"UP"}` | [HealthController.java](file:///d:/Agsb731/gsbll3404/backend/src/main/java/com/duty/controller/HealthController.java) | ✅ |
| C5 | `/api/health` 在 SecurityConfig 匿名放行 | [SecurityConfig.java](file:///d:/Agsb731/gsbll3404/backend/src/main/java/com/duty/security/SecurityConfig.java) 第 40 行 `.requestMatchers("/api/health").permitAll()` | ✅ |
| C6 | `frontend` 的 `depends_on` 等待 backend `service_healthy` | [docker-compose.yml](file:///d:/Agsb731/gsbll3404/docker-compose.yml) 第 52–54 行；prod override 未删除该依赖 | ✅ |
| C7 | Compose project name 保持 `label-3404` | [docker-compose.yml](file:///d:/Agsb731/gsbll3404/docker-compose.yml) 第 1 行 `name: label-3404`；CI `compose-smoke` 用 `docker inspect label-3404-backend-1` | ✅ |
| C8 | 镜像标签规范：本地 `duty-frontend:local` / `duty-backend:local`；CI 打 `<git-sha-short>`，release 额外打 `<tag>` | base compose `image: duty-*:local`；[release.yml](file:///d:/Agsb731/gsbll3404/.github/workflows/release.yml) 同时打 `${short_sha}` 与 `${git_tag}` | ✅ |

---

## 2. 第 2 轮流水线对照表

文件：[.github/workflows/ci.yml](file:///d:/Agsb731/gsbll3404/.github/workflows/ci.yml)、[.github/workflows/release.yml](file:///d:/Agsb731/gsbll3404/.github/workflows/release.yml)。

### 2.1 触发条件

| Workflow | 触发 | 是否满足 |
|----------|------|---------|
| `ci.yml` | `pull_request` + `push` 到 `main` / `master` | ✅（`on.pull_request`、`on.push.branches: [main, master]`） |
| `release.yml` | 仅 `push` tag，匹配 `v*.*.*` | ✅（`on.push.tags: ["v*.*.*"]`） |

### 2.2 CI 的 4 个 job

| 顺序 | Job 名 | 核心动作 | needs 关系 | 是否满足 |
|------|--------|---------|-----------|---------|
| 1 | `lint-and-lockfile` | `npm ci`（lockfile 门禁）、校验 `.nvmrc==20`、校验 `engines.node`、`npm audit --audit-level=high --registry=https://registry.npmjs.org`（`continue-on-error: true`，写 summary + artifact） | 无 | ✅ |
| 2 | `backend-test` | JDK 17 Temurin + `./mvnw -B test`（**无** `-DskipTests`）；注入 `SPRING_PROFILES_ACTIVE=ci` 与非生产 `DUTY_*` 占位值；`./mvnw dependency:tree` 输出 artifact（非阻断） | 无（与 frontend-build 并行） | ✅ |
| 3 | `frontend-build` | Node 20（读 `.nvmrc`）+ `npm ci` + `GENERATE_SOURCEMAP=false npm run build`；构建后校验无 `.map` 文件 | 无（与 backend-test 并行） | ✅ |
| 4 | `compose-smoke` | `cp .env.example .env` → 替换占位密钥 → `docker compose build` → `up -d`；轮询 `docker inspect` 的 `State.Health.Status=healthy`；`curl http://localhost:8000/api/health`（含 `"UP"`）+ `curl http://localhost:3000`（200）；`down -v` | `needs: [lint-and-lockfile, backend-test, frontend-build]` | ✅ |

依赖图（实际与设计一致）：

```
lint-and-lockfile ──┐
backend-test ───────┼──► compose-smoke
frontend-build ─────┘
```

### 2.3 Release 镜像双打标签

| 镜像 | sha 标签 | tag 标签 | Registry | 是否满足 |
|------|---------|---------|----------|---------|
| `duty-backend` | `<git-sha-short>`（`${GITHUB_SHA::7}`） | `<git-tag>`（如 `v1.2.0`） | `ghcr.io/<owner-小写>/` | ✅ |
| `duty-frontend` | `<git-sha-short>` | `<git-tag>` | `ghcr.io/<owner-小写>/` | ✅ |

- 登录使用内置 `GITHUB_TOKEN`（`permissions: packages: write`），不依赖额外 secret。
- 后端 release 构建使用 `-DskipTests`，并在 workflow 中注释说明「CI 已在 backend-test 强制执行 `./mvnw test`，release 仅 image build」，符合第 1 轮「仅 image build 可 skip」。

---

## 3. 冲突自检（第 3 轮新增项 vs 第 1、2 轮）

| 第 3 轮新增 | 可能冲突点 | 处理方式（以早轮约定为准） | 是否冲突 |
|-------------|-----------|---------------------------|---------|
| [docker-compose.prod.yml](file:///d:/Agsb731/gsbll3404/docker-compose.prod.yml) | 是否覆盖原 compose / 改变端口 / 改名 | 采用 override 文件（`-f docker-compose.yml -f docker-compose.prod.yml`），**不覆盖**原文件；前端/后端默认仍 3000/8000，仅通过 `${FRONTEND_PORT}`/`${BACKEND_PORT}` 允许覆盖；project name 沿用 base 文件的 `label-3404`；镜像仍为 `duty-*:local`（本地 compose 标签规范不变，CI/release 的 `<sha>`/`<tag>` 标签由 release.yml 负责） | 无 |
| prod 下 MySQL 不暴露 3306 | 与 C1「对外端口兼容」看似冲突 | C1 要求的是本地/默认 compose 保持 3306 映射；prod override 用 `ports: !reset []` 仅在生产关闭宿主机映射，容器内仍监听 3306，属于生产加固而非破坏默认约定 | 无 |
| prod 强制 `SPRING_PROFILES_ACTIVE=prod` 与 `DUTY_JWT_EXPIRATION_MS=3600000` | `.env` 默认值可能是 24h | 在 prod override 中显式覆盖为 `prod` 与 `3600000`，落实 A8「prod 强制 1h」，反而强化早轮约定 | 无 |
| 后端 JVM 参数 `-XX:+UseContainerSupport -XX:MaxRAMPercentage=75.0` | 是否引入新的对外约定名 | 仅通过 `JAVA_OPTS` 在容器内部注入，不新增 `DUTY_*` 对外变量，不影响 A2 命名约束 | 无 |
| 前端 `nginx.prod.conf`（gzip + Cache-Control） | 与本地 dev 配置混淆 | 新增独立文件 `frontend/nginx.prod.conf`，仅在 prod override 通过 volume 挂载；默认 [frontend/nginx.conf](file:///d:/Agsb731/gsbll3404/frontend/nginx.conf) 与 `docker compose up` 行为不变；API 反代仍为 `proxy_pass http://backend:8080/api/` | 无 |
| [scripts/preflight.sh](file:///d:/Agsb731/gsbll3404/scripts/preflight.sh) | 检查是否引入新的必需键 | 仅校验第 1 轮已规定的 5 个 `DUTY_*` 键、JWT ≥32、`.nvmrc==20`、`mvnw`、两个 workflow、`/api/health` 代码与 SecurityConfig 放行——全部是早轮既有约束的回归检测，不新增对外约定 | 无 |
| `make bootstrap` 扩展调用 preflight | 是否改名/改变既有行为 | 目标名 `bootstrap` 不变；在原有「Node/Java 校验 + 复制 .env」**末尾**追加 preflight 调用，符合「后续轮次允许追加，不得改名」 | 无 |
| 新增 `make prod-up` | 是否与既有 `up` 冲突 / 改名 | 仅追加新目标，命令严格为 `docker compose -f docker-compose.yml -f docker-compose.prod.yml up --build -d`；`up`/`down`/`logs` 等原样保留 | 无 |
| CI 是否需要改造 | prod 文件是否影响 `compose-smoke` | `compose-smoke` 仍只用 base `docker compose.yml`（本地/CI 形态），不引入 prod override，与第 2 轮完全一致 | 无 |

结论：第 3 轮所有新增项与第 1、2 轮**无冲突**；所有生产加固都通过 override / 追加 / 独立文件实现，未修改早轮的固定命名、Profile、端口默认值或镜像标签规范。

---

## 4. 回归陷阱拒绝记录

以下为团队在本轮提出的「优化」建议，全部拒绝，理由对应早轮约定：

1. **「把环境变量改回 `SPRING_DATASOURCE_PASSWORD`，更 Spring 原生」**
   - ❌ 拒绝。违反第 1 轮 A2/A3：对外约定名**必须**是 `DUTY_DB_PASSWORD` 等 `DUTY_*`；`SPRING_DATASOURCE_*` 仅允许作为 yml 内部映射名，文档/compose/CI 对外只认 `DUTY_*`。改回会破坏 `.env.example`、`docker-compose*.yml`、CI 的 `env`、preflight 检查的一致性。

2. **「增加第四环境 `staging`」**
   - ❌ 拒绝。违反第 1 轮 A1：Profile **仅允许** `local` / `ci` / `prod` 三个，明确禁止 `dev`/`staging`/`test` 等别名。如需预发，应复用 `prod` profile 并通过不同的环境变量/部署目标区分，不得新增 Profile 名。

3. **「CI 里前端改用 `npm install` 以加快速度」**
   - ❌ 拒绝。违反第 1 轮 B1：前端构建与 CI **一律** `npm ci`，禁止 `npm install`。`npm ci` 依赖 `package-lock.json` 做可复现安装，是 lockfile 门禁的基础（CI 的 `lint-and-lockfile` 用 `npm ci` 失败即门禁）。

4. **「`compose-smoke` 改成不依赖 `backend-test`，加快反馈」**
   - ❌ 拒绝。违反第 2 轮 B 节：`compose-smoke` **必须** `needs` 前三者（含 `backend-test`）。smoke 是端到端兜底门禁，必须在单测/切片测试与前端构建通过后再运行，去掉依赖会让未通过测试的代码进入容器联调阶段。

5. **「prod 的 JWT 过期改回 24h，减少用户登录次数」**
   - ❌ 拒绝。违反第 1 轮 A8：`prod` 环境 JWT 过期**强制不得超过 3600000（1 小时）**。当前 [application-prod.yml](file:///d:/Agsb731/gsbll3404/backend/src/main/resources/application-prod.yml) 与 `docker-compose.prod.yml` 均固定为 `3600000`。24h 仅允许 `local`/`ci`。

---

## 5. 一键验收命令清单

> 以下为「从空克隆到生产 smoke」的完整本地等价序列。前置要求：Docker Desktop 运行中；本机具备 Node 20、Java 17、`make`、`bash`（Windows 可用 Git Bash / WSL；纯 PowerShell 见括号内替代命令）。

```bash
# 0) 克隆并进入仓库
git clone <repo-url> label-3404
cd label-3404

# 1) 环境准备：校验 Node/Java、从 .env.example 生成 .env、运行 preflight
make bootstrap
#    （Windows 无 make 时：
#       Copy-Item .env.example .env;
#       powershell -ExecutionPolicy Bypass -File scripts\preflight.ps1）
#
#    之后编辑 .env，将 DUTY_DB_PASSWORD / DUTY_JWT_SECRET / MYSQL_ROOT_PASSWORD
#    改为强密码，并确保 DUTY_JWT_SECRET 长度 >= 32（preflight 会拦截）。

# 2) 后端测试（Maven Wrapper，禁止 -DskipTests）
make test-backend
#    等价：cd backend && ./mvnw -B test

# 3) 前端生产构建（npm ci + 禁用 sourcemap）
make build-frontend
#    等价：cd frontend && npm ci && GENERATE_SOURCEMAP=false npm run build

# 4) CI 等价本地 smoke（对应 ci.yml 的 compose-smoke job）
cp .env.example .env                # 若尚未生成
#    将 .env 中 DUTY_DB_PASSWORD / DUTY_JWT_SECRET / MYSQL_ROOT_PASSWORD 改为占位值
docker compose build
docker compose up -d
#    等待 backend healthy（最多 300s）
for i in $(seq 1 60); do
  STATUS="$(docker inspect --format='{{if .State.Health}}{{.State.Health.Status}}{{end}}' label-3404-backend-1)"
  echo "backend health=$STATUS"; [ "$STATUS" = "healthy" ] && break; sleep 5
done
curl -fsS http://localhost:8000/api/health          # 期望: {"status":"UP"}
curl -s -o /dev/null -w '%{http_code}\n' http://localhost:3000   # 期望: 200
docker compose down -v

# 5) 生产形态启动（不暴露 MySQL 3306，强制 prod profile + JVM 内存参数 + nginx gzip/缓存）
make prod-up
#    等价：
#    docker compose -f docker-compose.yml -f docker-compose.prod.yml up --build -d

# 6) 生产 smoke 验证
curl -fsS http://localhost:8000/api/health          # 期望: {"status":"UP"}
curl -s -o /dev/null -w '%{http_code}\n' http://localhost:3000   # 期望: 200
#    确认 MySQL 未暴露到宿主机（应无 0.0.0.0:3306->... 的 backend/prod 映射）：
docker compose -f docker-compose.yml -f docker-compose.prod.yml ps
#    验证 gzip 与缓存头：
curl -sI -H 'Accept-Encoding: gzip' http://localhost:3000/static/js/main.*.js | grep -i 'content-encoding\|cache-control'

# 7) 停止生产栈
make prod-down
#    等价：docker compose -f docker-compose.yml -f docker-compose.prod.yml down
```

### 发布流程（对应 release.yml）

```bash
git tag v1.0.0
git push origin v1.0.0
# release.yml 自动构建并推送到 GHCR：
#   ghcr.io/<owner>/duty-backend:<7位sha>   duty-backend:v1.0.0
#   ghcr.io/<owner>/duty-frontend:<7位sha>  duty-frontend:v1.0.0
```

---

## 6. 第 3 轮新增交付物索引

| 文件 | 用途 |
|------|------|
| [docker-compose.prod.yml](file:///d:/Agsb731/gsbll3404/docker-compose.prod.yml) | 生产覆盖文件：prod profile、JVM 容器内存参数、MySQL 不暴露、端口可配、挂载生产 Nginx 配置 |
| [frontend/nginx.prod.conf](file:///d:/Agsb731/gsbll3404/frontend/nginx.prod.conf) | 生产 Nginx：gzip、静态资源 `Cache-Control: public, max-age=2592000, immutable`、HTML 不缓存、API 反代不变 |
| [scripts/preflight.sh](file:///d:/Agsb731/gsbll3404/scripts/preflight.sh) | CI/文档主路径的上线前检查脚本（6 类检查，任一失败非零退出） |
| [scripts/preflight.ps1](file:///d:/Agsb731/gsbll3404/scripts/preflight.ps1) | Windows PowerShell 等价版本（与 .sh 检查项、退出码一致） |
| [Makefile](file:///d:/Agsb731/gsbll3404/Makefile) | `bootstrap` 末尾追加 preflight 调用；新增 `prod-up` / `prod-down`（原目标全部保留） |
