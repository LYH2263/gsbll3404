# 工程化回溯验收报告（上线前审计）

> 范围：第 1 轮「工程基线」、第 2 轮「CI/CD」、第 3 轮「生产加固」。
> 结论先行：早轮全部约定仍生效，本轮新增件与早轮无冲突。

---

## 1. 约束对照表（第 1 轮 A/B/C/D → 落实文件 → 是否仍生效）

| 第 1 轮约束 | 落实文件 | 状态 |
|---|---|---|
| A.1 仅三个 Profile：`local`（默认）/ `ci` / `prod`，无 `dev`/`staging` 等别名 | `backend/src/main/resources/application.yml`（`spring.profiles.active: ${SPRING_PROFILES_ACTIVE:local}`）、`application-local.yml`、`application-ci.yml`、`application-prod.yml` | ✅ 生效 |
| A.2 敏感配置经 `DUTY_DB_URL`/`DUTY_DB_USER`/`DUTY_DB_PASSWORD`/`DUTY_JWT_SECRET`/`DUTY_JWT_EXPIRATION_MS` 注入；`SPRING_DATASOURCE_*` 不作对外约定名（yml 内部 `${DUTY_*}` 映射） | `application-prod.yml`（敏感项无默认值，缺失即失败）、`application-local.yml` / `application-ci.yml`（占位默认值）、`docker-compose.yml`（environment 全为 `DUTY_*`）、`.env.example` | ✅ 生效 |
| A.3 `.env.example` 提供全部 `DUTY_*` 与端口说明；`.env` 被 git 忽略；激活方式为 `spring.profiles.active` | `.env.example`、`.gitignore`（`.env` + `!.env.example`）、`application.yml` | ✅ 生效 |
| A.4 prod JWT ≤ `3600000`、ci 允许 `86400000`，差异写进 yml；`JwtUtil` 仍读 `jwt.secret`/`jwt.expiration` 未改代码 | `application-prod.yml`（`expiration: 3600000` 写死）、`application-ci.yml` / `application-local.yml`（`${DUTY_JWT_EXPIRATION_MS:86400000}`）、`backend/src/main/java/com/duty/security/JwtUtil.java` | ✅ 生效 |
| B.1 前端 `npm ci` 禁 `npm install`；Node 锁定 20（`engines.node: 20.x` + `.nvmrc`）；生产构建 `GENERATE_SOURCEMAP=false` | `frontend/package.json`、`frontend/.nvmrc`、`frontend/.env.production`、`frontend/Dockerfile`（ENV + `npm ci`）、`Makefile` `build-frontend` | ✅ 生效 |
| B.2 Java 17；Maven Wrapper（CI/文档只用 wrapper）；`mysql-connector-j` 显式 `8.3.0`；CI 禁 `-DskipTests`（仅 image build 可 skip，注释写明） | `backend/pom.xml`、`backend/mvnw`、`backend/mvnw.cmd`、`backend/.mvn/wrapper/maven-wrapper.properties`（Maven 3.9.6）、`backend/Dockerfile` 注释 | ✅ 生效 |
| B.3 Makefile 固定目标：`bootstrap` / `up` / `down` / `logs` / `test-backend` / `build-frontend` | `Makefile`（第 3 轮仅**追加** `prod-up`，`bootstrap` 末尾追加 preflight 调用，未改任何目标名） | ✅ 生效 |
| B.4 `./mvnw test` 可成功退出 | 第 2 轮新增 `backend/src/test/java/com/duty/controller/HealthControllerTest.java`（`@WebMvcTest` 切片测试，不依赖真实 MySQL），Docker 内 `./mvnw test` 实测 `Tests run: 1, Errors: 0` | ✅ 生效 |
| C.1 对外端口 3000 / 8000 / 3306，对内 80 / 8080 / 3306 | `docker-compose.yml`（`${FRONTEND_PORT:-3000}:80`、`${BACKEND_PORT:-8000}:8080`、`${DB_PORT:-3306}:3306`） | ✅ 生效（prod 覆盖文件不暴露 3306，见 §3） |
| C.2 compose 改造：敏感值读 `.env` 的 `DUTY_*`；backend healthcheck 探测 `http://127.0.0.1:8080/api/health` 且镜像内确有 curl；`/api/health` 返回 `{"status":"UP"}` 并在 `SecurityConfig` 匿名放行；frontend 等待 backend **healthy**；project name `label-3404` | `docker-compose.yml`、`backend/Dockerfile`（apt 安装 curl）、`backend/src/main/java/com/duty/controller/HealthController.java`、`backend/src/main/java/com/duty/security/SecurityConfig.java` | ✅ 生效（第 1、3 轮两次端到端实测 healthy） |
| C.3 镜像标签 `duty-frontend|duty-backend:<git-sha-short>` + 本地 `duty-*:local`（compose 显式 `image:`） | `docker-compose.yml`（`image: duty-backend:local` / `duty-frontend:local`）、`.github/workflows/release.yml`（sha + tag 双打） | ✅ 生效 |
| D README「工程化」章节（环境变量表、三 Profile 差异、make 目标、健康检查路径） | `README.md` §⚙️ 工程化；第 2 轮增补 §CI/CD；第 3 轮增补 §生产加固 | ✅ 生效 |

## 2. 流水线对照表（第 2 轮 → 当前状态）

| 项 | 第 2 轮约定 | 当前状态 |
|---|---|---|
| workflow 文件 | `.github/workflows/` 下**恰好两个**：`ci.yml`、`release.yml` | ✅ 未增减 |
| `ci.yml` 触发 | `pull_request` + `push` 到 `main`/`master` | ✅ 未变 |
| `release.yml` 触发 | 仅 `push` tag 且匹配 `v*.*.*` | ✅ 未变 |
| job `lint-and-lockfile` | 无 `needs`；`.nvmrc==20`、`engines.node==20.x` 校验；`npm ci` 为 lockfile 强门禁；`npm audit --registry=https://registry.npmjs.org` 报告不阻断 + `audit-frontend.txt` artifact | ✅ 未变 |
| job `backend-test` | `needs: lint-and-lockfile`；Java 17 + `./mvnw -B test`（无 `-DskipTests`）；`SPRING_PROFILES_ACTIVE=ci` + `DUTY_*` 占位注入；`dependency:tree` 报告不阻断 | ✅ 未变 |
| job `frontend-build` | `needs: lint-and-lockfile`；与 `backend-test` 并行；Node 20 + `npm ci` + `npm run build`；`GENERATE_SOURCEMAP=false` + 无 `.map` 断言 | ✅ 未变 |
| job `compose-smoke` | `needs: [lint-and-lockfile, backend-test, frontend-build]`；`cp .env.example .env` → build/up → 等 healthy → curl `:8000/api/health`、`:3000/api/health`、`:3000` → `down -v` | ✅ 未变 |
| 镜像标签双打 | release 推 GHCR：`duty-backend|duty-frontend:<git-sha-short>` + `:<git-tag>`（如 `v1.2.0`），`GITHUB_TOKEN` 即可、无额外 Registry 密钥 | ✅ 未变 |
| 发布跳过测试的注释 | release 后端镜像沿用 Dockerfile `-DskipTests`，workflow 注释写明「ci 已测 / 仅 image build 可 skip」 | ✅ 未变 |

## 3. 冲突自检（本轮新增件 vs 第 1、2 轮）

| 本轮新增/修改 | 是否冲突 | 说明（以早轮约定为准的解决方式） |
|---|---|---|
| `docker-compose.prod.yml` | 否 | 仅作覆盖文件存在，基座 `docker-compose.yml` 一字未改。db 端口用 `ports: !reset []` 移除（满足「prod 不暴露 3306」且不违背 C.1「基座保持 3306 对外」）；backend/frontend 端口用 `!override` 重申 `${BACKEND_PORT:-8000}` / `${FRONTEND_PORT:-3000}`，默认值与 C.1 完全一致；`SPRING_PROFILES_ACTIVE: prod` 与基座默认值一致（显式防漂移）；healthcheck、`image: duty-*:local`、`name: label-3404` 全部继承基座未动 |
| `frontend/nginx.prod.conf` | 否 | 新文件，仅 prod 覆盖挂载；本地 `frontend/nginx.conf` 未改，`/api/` 反代路径不变 |
| `Makefile` | 否 | 第 1 轮明确「允许追加新目标，不得改名」：`bootstrap`/`up`/`down`/`logs`/`test-backend`/`build-frontend` 原名保留，`bootstrap` 仅末尾追加 `bash scripts/preflight.sh`；新增 `prod-up` 为追加目标 |
| `scripts/preflight.sh` / `.ps1` | 否 | 只读校验脚本，不回写任何文件；检查项全部引用早轮既有约定（`DUTY_*`、`.nvmrc==20`、`mvnw`、两个 workflow、`/api/health`） |
| `.gitattributes` | 否 | 新增 `*.sh eol=lf`、`backend/mvnw eol=lf`，保护 shell 脚本在 Windows 检出后仍可在 Linux/CI 执行；不影响任何早轮文件内容 |
| 实现细节修正 | — | compose 合并时发现 `!reset` 会忽略同节点新值导致端口被清空，已改用 compose 规范中的 `!override` 语义并以 `config` 实测确认：backend 8000、frontend 3000 保留、db 无映射 |
| 已拒绝的回归提议（5 条） | 否 | 见本节下方「回归提议拒绝记录」，均按第 1、2 轮约定驳回，未落地任何一条 |

### 回归提议拒绝记录（对应早轮条款）

1. **拒绝**把对外变量改回 `SPRING_DATASOURCE_PASSWORD` —— 违反第 1 轮 A.2：对外约定名严格为 `DUTY_*`，`SPRING_DATASOURCE_*` 只许在 yml 内部做 `${DUTY_*}` 映射。
2. **拒绝**新增第四环境 `staging` —— 违反第 1 轮 A.1：仅允许 `local` / `ci` / `prod` 三个 Profile，禁止任何别名/新增环境。
3. **拒绝** CI 前端改用 `npm install` —— 违反第 1 轮 B.1：构建与 CI 一律 `npm ci`，它也是第 2 轮 `lint-and-lockfile` 的 lockfile 一致性强门禁。
4. **拒绝** `compose-smoke` 去掉对 `backend-test` 的依赖 —— 违反第 2 轮 B.4：`compose-smoke` 必须 `needs` 前三者（含 `lint-and-lockfile`、`backend-test`、`frontend-build`），冒烟必须建立在已测代码上。
5. **拒绝** prod JWT 过期改回 24h —— 违反第 1 轮 A.4：prod 强制 `3600000`（1 小时）且写死在 `application-prod.yml`；`86400000` 只允许出现在 `ci`/`local`。

## 4. 一键验收命令清单（空克隆 → 生产健康检查）

```bash
# 0) 克隆与进入（Windows 请用 Git Bash / WSL 执行 make 与 .sh）
git clone <repo-url> label-3404 && cd label-3404

# 1) 环境引导：校验 Node 20.x / Java 17 → 生成 .env → 自动跑 preflight（六项检查）
make bootstrap
#    按需编辑 .env 中的 DUTY_* 占位值（preflight 会拦 secret<32、缺键等问题）

# 2) 后端测试（等价 CI job: backend-test；禁止 -DskipTests）
make test-backend                      # = cd backend && ./mvnw test
SPRING_PROFILES_ACTIVE=ci bash -c 'cd backend && ./mvnw -B test'   # CI 完全等价（含 ci profile）

# 3) 前端构建（等价 CI job: frontend-build；npm ci + 关 sourcemap）
make build-frontend                    # = cd frontend && npm ci && npm run build
cd frontend && GENERATE_SOURCEMAP=false npm run build && \
  ! find build -name '*.map' | grep -q . && cd ..                  # CI 完全等价（含 .map 断言）

# 4) lint-and-lockfile 等价步骤
[ "$(tr -d '[:space:]' < frontend/.nvmrc)" = "20" ]
node -e "if((require('./frontend/package.json').engines||{}).node!=='20.x')process.exit(1)"
cd frontend && npm ci && cd ..         # lockfile 不一致会失败（强门禁）
cd frontend && npm audit --audit-level=high --registry=https://registry.npmjs.org || true && cd ..

# 5) compose-smoke 等价步骤（基座 compose，端口 3000/8000/3306 全部对外）
cp .env.example .env                   # 若 .env 已存在可跳过
docker compose build
docker compose up -d
for i in $(seq 1 36); do \
  s=$(docker inspect --format '{{.State.Health.Status}}' label-3404-backend-1 2>/dev/null); \
  [ "$s" = "healthy" ] && break; sleep 5; done
curl -fsS http://localhost:8000/api/health            # 期望 {"status":"UP"}
curl -fsS http://localhost:3000/api/health            # 经 nginx 代理，期望 {"status":"UP"}
curl -fsS -o /dev/null -w '%{http_code}\n' http://localhost:3000   # 期望 200
docker compose down -v

# 6) 生产启动与验收（make prod-up；DB 不暴露宿主机端口）
make prod-up                           # = docker compose -f docker-compose.yml -f docker-compose.prod.yml up --build -d
docker port label-3404-db-1            # 期望无输出（3306 未对外）
curl -fsS http://localhost:8000/api/health            # 期望 {"status":"UP"}
curl -fsSI -H 'Accept-Encoding: gzip' http://localhost:3000/static/js/<main>.js \
  | grep -E 'Content-Encoding: gzip|Cache-Control'    # 期望 gzip + immutable 缓存头
docker compose -f docker-compose.yml -f docker-compose.prod.yml logs backend \
  | grep 'Picked up JAVA_TOOL_OPTIONS'                # 期望含 -XX:MaxRAMPercentage=75.0
docker compose -f docker-compose.yml -f docker-compose.prod.yml down -v

# 7) 发布（CI 自动）：仅 tag 触发 release.yml
git tag v1.0.0 && git push origin v1.0.0              # 推 GHCR：duty-*:<sha-short> + duty-*:v1.0.0
```
