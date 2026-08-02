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

## ⚙️ 工程化基线

### 1. 环境变量约定

敏感配置一律通过环境变量注入，**对外只认 `DUTY_*` 命名**（禁止使用 `SPRING_DATASOURCE_*` 作为对外约定名）。根目录提供 [.env.example](file:///d:/Agsb731/gsbll3404/.env.example)，首次使用执行 `make bootstrap` 或手动 `cp .env.example .env`（`.env` 已被 `.gitignore` 忽略，禁止提交）。

| 变量 | 说明 | 示例 |
|------|------|------|
| `DUTY_DB_URL` | MySQL JDBC 连接串（compose 内为 `db:3306`，宿主机直连改为 `localhost:3306`） | `jdbc:mysql://db:3306/duty_system?...` |
| `DUTY_DB_USER` | 数据库用户名 | `root` |
| `DUTY_DB_PASSWORD` | 数据库密码 | `changeme_local` |
| `DUTY_JWT_SECRET` | JWT 签名密钥（生产须为长度 ≥ 32 的随机串） | `change_this_to_a_long_random_secret...` |
| `DUTY_JWT_EXPIRATION_MS` | JWT 过期时间（毫秒） | `86400000` |
| `FRONTEND_PORT` | 前端对外端口（默认 3000） | `3000` |
| `BACKEND_PORT` | 后端对外端口（默认 8000） | `8000` |
| `MYSQL_PORT` | MySQL 对外端口（默认 3306） | `3306` |

### 2. 三 Profile 差异

仅允许三个环境名：`local` / `ci` / `prod`，通过 `SPRING_PROFILES_ACTIVE` 激活，默认 `local`。配置文件位于 [backend/src/main/resources](file:///d:/Agsb731/gsbll3404/backend/src/main/resources)：

| Profile | 配置文件 | 数据源密码 | JWT 过期 | 密钥来源 |
|---------|----------|-----------|---------|---------|
| `local`（默认） | [application-local.yml](file:///d:/Agsb731/gsbll3404/backend/src/main/resources/application-local.yml) | 由 `DUTY_DB_PASSWORD` 注入（无默认值） | `86400000`（24h） | `.env` 注入 `DUTY_JWT_SECRET` |
| `ci` | [application-ci.yml](file:///d:/Agsb731/gsbll3404/backend/src/main/resources/application-ci.yml) | 可提交的非生产占位值 | `86400000`（24h） | yml 内占位值，可被环境变量覆盖 |
| `prod` | [application-prod.yml](file:///d:/Agsb731/gsbll3404/backend/src/main/resources/application-prod.yml) | 必须由 `DUTY_DB_PASSWORD` 注入（无默认值） | **强制 ≤ `3600000`（1h）** | 必须注入 `DUTY_JWT_SECRET` |

> yml 内部通过 `${DUTY_JWT_SECRET}` 映射到 `jwt.secret`、`${DUTY_JWT_EXPIRATION_MS}` 映射到 `jwt.expiration`，业务代码 [JwtUtil](file:///d:/Agsb731/gsbll3404/backend/src/main/java/com/duty/security/JwtUtil.java) 无需改动。

### 3. `make` 目标

| 目标 | 说明 |
|------|------|
| `make bootstrap` | 校验 Node 20 / Java 17；若 `.env` 不存在则从 `.env.example` 复制 |
| `make up` | `docker compose up --build -d`（后台启动全部服务） |
| `make down` | `docker compose down` |
| `make logs` | `docker compose logs -f` |
| `make test-backend` | 进入 `backend/` 执行 `./mvnw test`（**禁止 `-DskipTests`**） |
| `make build-frontend` | 进入 `frontend/` 执行 `npm ci` 并以 `GENERATE_SOURCEMAP=false` 构建 |

### 4. 构建约定

- **前端**：Node 锁定为 20.x（见 [.nvmrc](file:///d:/Agsb731/gsbll3404/frontend/.nvmrc) 与 `package.json` 的 `engines.node`）；安装依赖一律 `npm ci`，禁止 `npm install`；生产构建设置 `GENERATE_SOURCEMAP=false`。
- **后端**：Java 17 不变；统一使用 Maven Wrapper（`./mvnw` / `mvnw.cmd`），CI 与文档禁止直接依赖宿主 `mvn`；`mysql-connector-j` 显式锁定 `8.3.0`。
- **测试**：CI 阶段禁止 `-DskipTests`；仅 Docker 镜像构建（`backend/Dockerfile`）允许 `-DskipTests` 以加速分层，已在 Dockerfile 注释中说明。

### 5. 健康检查

- 后端新增匿名健康检查接口：`GET /api/health`，HTTP 200，响应体 `{"status":"UP"}`（见 [HealthController](file:///d:/Agsb731/gsbll3404/backend/src/main/java/com/duty/controller/HealthController.java)，已在 [SecurityConfig](file:///d:/Agsb731/gsbll3404/backend/src/main/java/com/duty/security/SecurityConfig.java) 中 `permitAll`）。
- `docker-compose.yml` 中 `backend` 的 healthcheck 通过容器内 `curl` 探测 `http://127.0.0.1:8080/api/health`；运行镜像已在 [backend/Dockerfile](file:///d:/Agsb731/gsbll3404/backend/Dockerfile) 安装 `curl`（`eclipse-temurin:17-jre` 默认不含）。
- `frontend` 服务 `depends_on` 等待 `backend` 达到 `service_healthy`，而非仅 started。

### 6. 镜像标签

- CI 产物：`duty-frontend:<git-sha-short>`、`duty-backend:<git-sha-short>`
- 本地 compose 固定使用：`duty-frontend:local`、`duty-backend:local`（已在 `docker-compose.yml` 的 `image:` 字段显式声明）

---

## 🔁 CI/CD

工作流位于 [.github/workflows](file:///d:/Agsb731/gsbll3404/.github/workflows)：

- [ci.yml](file:///d:/Agsb731/gsbll3404/.github/workflows/ci.yml)：`pull_request` 与 `push` 到 `main`/`master` 时触发
- [release.yml](file:///d:/Agsb731/gsbll3404/.github/workflows/release.yml)：仅 `push` 形如 `v*.*.*` 的 tag 时触发

### 1. CI Job 依赖

```mermaid
graph TD
    L["lint-and-lockfile<br/>(npm ci / 锁文件一致性 / .nvmrc=20 / engines / npm audit 报告)"]
    B["backend-test<br/>(Java17 + ./mvnw test, no -DskipTests)"]
    F["frontend-build<br/>(Node20 + npm ci + build, no sourcemap)"]
    C["compose-smoke<br/>(docker compose build/up + curl :8000/api/health + curl :3000)"]

    L --> C
    B --> C
    F --> C
```

`backend-test` 与 `frontend-build` 并行；`compose-smoke` 通过 `needs` 等待前三者全部成功后才执行，并在结束时 `docker compose down -v`。

| Job | 关键动作 |
|-----|----------|
| `lint-and-lockfile` | `npm ci`（同时门禁锁文件与 `package.json` 一致）；校验 `frontend/.nvmrc` 为 `20`、`package.json` 的 `engines.node` |
| `backend-test` | Java 17 + Maven Wrapper `./mvnw test`（禁止 `-DskipTests`），注入 `SPRING_PROFILES_ACTIVE=ci` 与 `DUTY_*` 非生产占位值；输出 dependency tree 与 surefire 报告 |
| `frontend-build` | Node 20 + `npm ci` + `GENERATE_SOURCEMAP=false npm run build` |
| `compose-smoke` | `cp .env.example .env` → `docker compose build` → `up -d` → 等待 backend healthcheck → `curl http://localhost:8000/api/health`（含 `"status":"UP"`）与 `curl http://localhost:3000/` → `down -v` |

后端测试新增了不依赖真实 MySQL 的切片/单元测试（如 [HealthControllerTest](file:///d:/Agsb731/gsbll3404/backend/src/test/java/com/duty/controller/HealthControllerTest.java) 用 standalone MockMvc 断言 `/api/health` 返回 200 且含 `UP`），因此 `backend-test` 不强制启动 MySQL 容器。

### 2. Tag 发布流程

1. 推送 tag：`git tag v1.2.0 && git push origin v1.2.0`
2. `release.yml` 触发，使用 Buildx 构建后端与前端镜像
3. 登录 GHCR（使用内置 `GITHUB_TOKEN`，无需额外密钥），推送镜像：
   - `ghcr.io/<owner>/duty-backend:<git-sha-short>` 与 `ghcr.io/<owner>/duty-backend:<tag>`
   - `ghcr.io/<owner>/duty-frontend:<git-sha-short>` 与 `ghcr.io/<owner>/duty-frontend:<tag>`
4. 后端镜像构建阶段允许 `-DskipTests`（测试已在 `ci.yml` 的 `backend-test` 中通过），与「仅 image build 可 skip」一致；该说明也写在 workflow 注释与 [backend/Dockerfile](file:///d:/Agsb731/gsbll3404/backend/Dockerfile) 中。

### 3. 依赖安全门禁（报告不阻断）

- 前端在 `lint-and-lockfile` 执行 `npm audit --audit-level=high --registry=https://registry.npmjs.org`（强制走官方源，避免 npmmirror 不支持 audit 接口而 404）。
- 该步骤 `continue-on-error: true`，审计结果写入 job summary 并上传为 `audit-frontend` artifact，**不阻断** CI。
- 已知噪音来源：本前端基于 CRA `react-scripts@5`，其传递依赖（nth-check/postcss/css-select 等）存在多个 high 级别公告，短期内无法在不迁移出 CRA 的前提下清零，本轮策略为「持续报告、不强制清零」。
- 后端不强制在线刷 OWASP NVD（易受网络波动影响），改为在 `backend-test` 执行 `./mvnw dependency:tree` 并上传 `dependency-tree` artifact，仅作留痕、不阻断。
- 后续轮次若需要硬门禁，应先统一评估 CRA 迁移或锁定 overrides 方案，再调整审计步骤。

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
