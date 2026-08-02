# 🏫 辅导员值班系统

> **智能化值班管理平台** — 为高校辅导员、学院及校级管理者提供一站式值班安排、换班协调与进度监控的数字化解决方案。

---

## 🛠 技术栈

| 层级 | 技术 |
|------|------|
| **Frontend** | React 18 + React Router 6 + Axios + Day.js + Lucide Icons |
| **Backend** | Spring Boot 3.2 + MyBatis-Plus + Spring Security + JWT |
| **Database** | MySQL 8.0 (utf8mb4) |
| **Infra** | Docker + Docker Compose + Nginx |

---

## 🏗️ 系统架构

```mermaid
graph LR
    User[用户浏览器] --> Nginx[Nginx :80]
    Nginx -->|静态资源| React[React SPA]
    Nginx -->|/api/*| Backend[Spring Boot :8080]
    Backend --> MySQL[(MySQL :3306)]
    Backend --> JWT[JWT 认证]
```

### 核心模块

- **认证模块**: 工号+密码登录、图形验证码、密码规则校验注册
- **值班安排模块**: 个人排班查看、历史记录查询
- **换班管理模块**: 发起换班申请、管理员审批/执行
- **值班监控模块**: 多校区值班情况统计、时间轴日历视图
- **成员管理模块**: 辅导员信息CRUD、多维度筛选
- **角色切换模块**: 辅导员/学院/管理员三角色动态切换

---

## 💾 数据设计

```mermaid
erDiagram
    sys_user ||--o{ duty_schedule : "值班"
    sys_user ||--o{ shift_change : "申请换班"
    duty_schedule ||--o{ shift_change : "关联排班"

    sys_user {
        bigint id PK
        varchar name
        varchar employee_id UK
        varchar password
        varchar department
        varchar system_role
        varchar current_role
        varchar account_status
    }

    duty_schedule {
        bigint id PK
        bigint user_id FK
        date duty_date
        datetime start_time
        datetime end_time
        varchar campus
        varchar location
        varchar status
    }

    shift_change {
        bigint id PK
        bigint applicant_id FK
        bigint target_id FK
        bigint original_schedule_id FK
        varchar reason
        varchar status
        datetime executed_at
    }
```

| 参数 | 说明 |
|------|------|
| Type | MySQL 8.0 |
| Host | db (Docker 服务名) |
| Port | 3306 |
| Charset | utf8mb4_unicode_ci |

---

## 🚀 快速启动 (Docker)

1. 确保 **Docker Desktop** 已运行
2. 在根目录执行：
   ```bash
   docker compose up --build
   ```
3. 等待所有容器启动完成（首次构建约需 3-5 分钟）

## 🔗 服务地址

| 服务 | 地址 |
|------|------|
| **前端** | http://localhost:3000 |
| **后端 API** | http://localhost:8000 |
| **数据库** | localhost:3306 |

---

## 🧪 测试账号

| 角色 | 工号 | 密码 | 说明 |
|------|------|------|------|
| 管理员 | `admin` | `123456` | 拥有全部管理功能 |
| 辅导员 | `20240001` | `Abc@1234` | 张三 - 计算机学院 |
| 辅导员 | `20240002` | `Abc@1234` | 李四 - 数学学院 |
| 学院角色 | `20240004` | `Abc@1234` | 赵六 - 物理学院 |

> 所有测试账号密码均在应用启动时由 `DataInitializer` 自动初始化，确保与 BCrypt 加密兼容。

---

## 📷 功能介绍

### 一、登录注册
- 工号 + 密码登录，支持**图形验证码**人机验证
- 注册时**实时校验**密码规则（8~16位，至少2种字符类型）
- 工号唯一性校验、密码一致性校验

### 二、辅导员角色
- **值班安排**: 查看即将到来的值班，显示日期/星期/校区/地点
- **换班申请**: 搜索同事并发起换班，填写换班说明
- **更多功能**: 角色切换 + 历史值班记录查询

### 三、学院角色
- **值班情况**: 按日期查看各校区值班人员统计与详情
- **更多功能**: 角色切换

### 四、管理员角色
- **值班情况**: 同学院角色，按校区分组展示
- **协助换班**: 搜索员工、审批/执行换班申请
- **值班日历**: 时间轴视图（09:00-23:00），状态色块区分
- **值班表**: 按月筛选、关键词搜索、新增/编辑/删除值班记录
- **值班成员**: 多维度筛选、添加/编辑/查看/删除成员
- **更多功能**: 角色切换 + 换班历史记录

---

## 🏗️ 工程化基线

### 环境变量

所有敏感配置与环境差异均通过环境变量注入，**禁止**将生产密钥写入可提交源码。根目录提供 `.env.example` 作为模板：

```bash
cp .env.example .env
# 按需修改 .env 中的值
```

| 变量名 | 说明 | 示例值 |
|--------|------|--------|
| `DUTY_DB_URL` | MySQL JDBC 连接串 | `jdbc:mysql://db:3306/duty_system?...` |
| `DUTY_DB_USER` | 数据库用户名 | `root` |
| `DUTY_DB_PASSWORD` | 数据库密码（生产必须注入） | — |
| `DUTY_JWT_SECRET` | JWT 签名密钥（生产必须注入） | — |
| `DUTY_JWT_EXPIRATION_MS` | JWT 过期时间（毫秒） | `86400000` |
| `MYSQL_ROOT_PASSWORD` | MySQL 容器 root 密码（首次初始化） | — |
| `MYSQL_DATABASE` | 自动创建的数据库名 | `duty_system` |
| `SPRING_PROFILES_ACTIVE` | 激活的 Spring Profile | `local` |
| `FRONTEND_PORT` | 前端宿主机端口 | `3000` |
| `BACKEND_PORT` | 后端宿主机端口 | `8000` |
| `MYSQL_PORT` | MySQL 宿主机端口 | `3306` |

> 对外约定的环境变量名统一为 `DUTY_*`，不得使用 `SPRING_DATASOURCE_*` 作为对外配置名。

### Spring Profile 三环境

系统**仅允许**以下三个 Profile，禁止使用 `dev`/`staging`/`test` 等别名：

| Profile | 用途 | JWT 过期时间 | 密钥来源 | 说明 |
|---------|------|-------------|----------|------|
| `local` | 本地开发 | `86400000` (24h) | 环境变量 + 本地默认占位值 | 默认 Profile，可通过 `.env` 覆盖 |
| `ci` | CI / 自动化测试 | `86400000` (24h) | 可提交的非生产占位值 | 保证 `mvn test` 无需手工配库即可启动 |
| `prod` | 生产部署 | **`3600000` (1h，强制)** | 必须通过环境变量注入 | 无任何内置默认密钥，缺失即启动失败 |

Profile 激活方式：

```bash
# 方式 1：环境变量
export SPRING_PROFILES_ACTIVE=prod

# 方式 2：JVM 参数
java -jar app.jar --spring.profiles.active=prod
```

配置文件结构：

- [application.yml](file:///d:/Agsb731/gsbll3404/backend/src/main/resources/application.yml) — 公共配置，默认激活 `local`
- [application-local.yml](file:///d:/Agsb731/gsbll3404/backend/src/main/resources/application-local.yml) — 本地环境
- [application-ci.yml](file:///d:/Agsb731/gsbll3404/backend/src/main/resources/application-ci.yml) — CI 环境（含占位密钥）
- [application-prod.yml](file:///d:/Agsb731/gsbll3404/backend/src/main/resources/application-prod.yml) — 生产环境（强制 1h JWT）

### make 目标

根目录 [Makefile](file:///d:/Agsb731/gsbll3404/Makefile) 提供以下固定目标：

| 命令 | 说明 |
|------|------|
| `make bootstrap` | 校验 Node 20 / Java 17 版本；若 `.env` 不存在则从 `.env.example` 复制 |
| `make up` | 构建并后台启动所有容器（等价于 `docker compose up -d --build`） |
| `make down` | 停止并移除所有容器 |
| `make logs` | 跟踪查看所有容器日志（`docker compose logs -f`） |
| `make test-backend` | 使用 Maven Wrapper 运行后端测试（`./mvnw test`，**禁止 skipTests**） |
| `make build-frontend` | 前端生产构建（`npm ci` + `GENERATE_SOURCEMAP=false npm run build`） |

### 构建与依赖约定

**前端**：
- Node 版本锁定 **20.x**（见 [.nvmrc](file:///d:/Agsb731/gsbll3404/frontend/.nvmrc) 与 `package.json` 的 `engines.node`）
- 依赖安装必须使用 `npm ci`，禁止 `npm install`
- 生产构建强制 `GENERATE_SOURCEMAP=false`，不输出 sourcemap

**后端**：
- Java **17**
- 统一使用 Maven Wrapper（`./mvnw` / `mvnw.cmd`），禁止依赖宿主 `mvn`
- `mysql-connector-j` 版本显式锁定为 `8.3.0`
- CI 测试阶段**禁止** `-DskipTests`；仅 Docker 镜像构建可 skip（见 Dockerfile 注释）

### 健康检查

后端提供匿名可访问的健康检查接口：

```
GET /api/health
HTTP/1.1 200 OK
Content-Type: application/json

{"status":"UP"}
```

- 该接口在 [SecurityConfig](file:///d:/Agsb731/gsbll3404/backend/src/main/java/com/duty/security/SecurityConfig.java) 中匿名放行
- Docker Compose 中 `backend` 服务通过该接口执行 healthcheck（运行时镜像已安装 `curl`）
- `frontend` 服务通过 `depends_on.condition: service_healthy` 等待后端真正就绪后才启动

### 容器端口与镜像标签

**端口映射**（对外保持兼容）：

| 服务 | 宿主机端口 | 容器内端口 |
|------|-----------|-----------|
| 前端 | `3000` | `80` (Nginx) |
| 后端 | `8000` | `8080` (Spring Boot) |
| MySQL | `3306` | `3306` |

**镜像标签规范**：

- 本地 Compose 使用：`duty-frontend:local`、`duty-backend:local`
- CI/CD 构建须打：`duty-frontend:<git-sha-short>`、`duty-backend:<git-sha-short>`
- Compose project name 固定为 `label-3404`

### CI/CD

GitHub Actions 工作流位于 [.github/workflows/](file:///d:/Agsb731/gsbll3404/.github/workflows/)，共两个文件：

- [ci.yml](file:///d:/Agsb731/gsbll3404/.github/workflows/ci.yml) — `pull_request` 与 `push` 到 `main`/`master` 时触发
- [release.yml](file:///d:/Agsb731/gsbll3404/.github/workflows/release.yml) — 仅推送 `v*.*.*` tag 时触发

**CI Job 依赖图**：

```
              ┌───────────────────────┐
              │  lint-and-lockfile    │  Node 20 / npm ci / .nvmrc & engines 校验
              └───────────┬───────────┘
                           │
        ┌──────────────────┼──────────────────┐
        ▼                  ▼                  ▼
┌───────────────┐  ┌───────────────┐  ┌───────────────┐
│ backend-test  │  │ frontend-build│  │  (并行执行)    │
│ JDK17/mvnw    │  │ Node20/npm ci │  │               │
│ test (禁skip) │  │ sourcemap关   │  │               │
└───────┬───────┘  └───────┬───────┘  └───────────────┘
        └──────────────────┼──────────────────┘
                           ▼
                  ┌───────────────────┐
                  │  compose-smoke    │  cp .env.example .env
                  │  needs 前三者      │  docker compose build/up
                  │                   │  等待 backend healthy
                  │                   │  curl :8000/api/health + :3000
                  │                   │  down -v
                  └───────────────────┘
```

| Job | 关键动作 |
|-----|---------|
| `lint-and-lockfile` | `npm ci`（lockfile 不一致即失败）；校验 `.nvmrc==20`、`engines.node` 含 `20`；`npm audit --audit-level=high`（报告不阻断） |
| `backend-test` | JDK 17 + `./mvnw -B test`（**禁止** `-DskipTests`）；注入 `SPRING_PROFILES_ACTIVE=ci` 与非生产 `DUTY_*` 占位值；输出 `dependency:tree` 作为安全报告 artifact |
| `frontend-build` | Node 20 + `npm ci` + `GENERATE_SOURCEMAP=false npm run build`；校验产物中无 `.map` 文件 |
| `compose-smoke` | `cp .env.example .env` → `docker compose build` → `up -d`；轮询 backend 容器 `Health=healthy`；分别 `curl` `http://localhost:8000/api/health`（须含 `"UP"`）与 `http://localhost:3000`（须 200）；最后 `down -v` |

**后端测试策略**：`backend-test` 使用 `@WebMvcTest` 切片测试 [HealthControllerTest](file:///d:/Agsb731/gsbll3404/backend/src/test/java/com/duty/controller/HealthControllerTest.java)（断言 `/api/health` 返回 200 且 `status=UP`）与不依赖容器的 [JwtUtilTest](file:///d:/Agsb731/gsbll3404/backend/src/test/java/com/duty/security/JwtUtilTest.java)，无需启动真实 MySQL；`application-ci.yml` 提供的占位密钥仅用于 CI 上下文，不构成生产默认值。

**依赖安全门禁（报告不阻断）**：

- 前端使用 `npm audit --audit-level=high --registry=https://registry.npmjs.org` 强制走官方源（npmmirror 不支持 audit 端点），结果写入 job summary 与 `audit-frontend.txt` artifact，`continue-on-error: true` 不阻断流水线。
- 当前已知前端审计噪音主要来自 CRA 的 `react-scripts@5` 及其传递依赖（如旧版 `nth-check`、`postcss`、`loader-utils` 等），本轮不要求清零，也不要求迁移出 CRA。
- 后端不启用 OWASP Dependency-Check 在线刷库（NVD 拉取慢且易波动）；改为 `./mvnw dependency:tree` 输出文本 artifact 供后续审查，CVE 不会导致 job 失败。
- 所有安全步骤均使用 `if: always()`，即使前置步骤失败也会保留审计产物。

**Tag 发布流程（release.yml）**：

1. 本地打 tag：`git tag v1.2.0 && git push origin v1.2.0`（tag 必须匹配 `v*.*.*`）
2. `release.yml` 被触发，登录 GHCR（使用内置 `GITHUB_TOKEN`，无需额外密钥）
3. 分别构建前端/后端镜像并推送，每个镜像打两个标签：
   - `duty-frontend:<git-sha-short>` / `duty-backend:<git-sha-short>`（如 `d1e2f3a`，不可变）
   - `duty-frontend:<git-tag>` / `duty-backend:<git-tag>`（如 `v1.2.0`，语义化版本）
4. 镜像完整路径形如 `ghcr.io/<owner-小写>/duty-backend:<tag>`（本地 compose 仍使用 `duty-backend:local`）。
5. release 阶段后端镜像构建使用 `-DskipTests`，这是第 1 轮约定的「仅 image build 可 skip」场景——测试门禁已在 `ci.yml` 的 `backend-test` job 中通过 `./mvnw test` 强制执行。

---

## 📂 项目结构

```
label-3404/
├── README.md                    # 项目说明文档
├── docker-compose.yml           # Docker 编排配置
├── db/
│   └── init.sql                 # 数据库初始化脚本(建表+种子数据)
├── backend/                     # Spring Boot 后端
│   ├── Dockerfile
│   ├── pom.xml
│   ├── settings.xml             # Maven 阿里云镜像配置
│   └── src/main/
│       ├── java/com/duty/
│       │   ├── DutySystemApplication.java
│       │   ├── common/          # 统一响应格式
│       │   ├── config/          # DataInitializer 数据初始化
│       │   ├── controller/      # REST API 控制器
│       │   ├── dto/             # 数据传输对象
│       │   ├── entity/          # 数据库实体
│       │   ├── exception/       # 全局异常处理
│       │   ├── mapper/          # MyBatis Mapper 接口
│       │   ├── security/        # JWT + Spring Security
│       │   └── service/         # 业务逻辑层
│       └── resources/
│           ├── application.yml  # 应用配置
│           └── mapper/          # MyBatis XML 映射文件
└── frontend/                    # React 前端
    ├── Dockerfile
    ├── nginx.conf               # Nginx 反向代理配置
    ├── package.json
    ├── package-lock.json          # 锁定依赖版本(npm ci 必需)
    └── src/
        ├── App.js               # 路由配置
        ├── index.css            # 全局样式
        ├── components/          # 通用组件(Layout/Toast/Modal)
        ├── pages/
        │   ├── Login.js         # 登录页
        │   ├── Register.js      # 注册页
        │   ├── counselor/       # 辅导员模块
        │   ├── college/         # 学院模块
        │   ├── admin/           # 管理员模块
        │   └── common/          # 公共模块(角色切换)
        └── utils/               # API 封装 + Toast 通知
```

---

## 🔑 关键实现路径

1. **数据库设计** → 用户/值班/换班三表关联
2. **认证安全** → JWT 无状态认证 + BCrypt 密码加密 + 图形验证码
3. **角色权限** → 三角色动态切换 + 前端路由守卫 + 后端鉴权
4. **业务流程** → 换班申请 → 管理员审批 → 执行换班（值班人员互换）
5. **可视化监控** → 时间轴日历 + 校区分组统计 + 状态色块区分

---

## 🔧 专业工程实践

### 1. 日志系统
- 使用 SLF4J + Logback，按模块输出结构化日志
- 关键业务操作（登录/注册/换班/删除）均记录日志
- Docker 环境下通过 `docker compose logs` 可查看

### 2. 错误处理
- 后端 `GlobalExceptionHandler` 统一捕获异常，返回 `{code, message, data}`
- 前端 Axios 拦截器统一处理错误，2秒消息去重
- 数据库外键约束错误转为友好提示

### 3. 数据校验
- 后端: Jakarta Validation (DTO 注解校验)
- 前端: 实时密码规则校验、表单必填校验
- 密码规则: 8~16位，数字/大写/小写/符号(?!@;)至少2种

### 4. 接口设计
- RESTful API 风格
- 统一响应格式 `Result<T>: {code, message, data}`
- JWT Bearer Token 认证

### 5. 生产级特性清单

| 维度 | 状态 |
|------|------|
| 响应式布局 | ✅ |
| 数据持久化 (Docker Volume) | ✅ |
| 模块化架构 | ✅ |
| 中文不乱码 (utf8mb4) | ✅ |
| 密码加密 (BCrypt) | ✅ |
| 运行时数据初始化 | ✅ |
| CORS 跨域配置 | ✅ |
| 全局异常处理 | ✅ |
| 表单校验 | ✅ |
| 人机验证 (图形验证码) | ✅ |
| 角色权限控制 | ✅ |
| Docker 一键部署 | ✅ |
