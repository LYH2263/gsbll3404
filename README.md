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
2. 初始化环境文件（或执行 `make bootstrap` 一键完成校验+复制）：
   ```bash
   cp .env.example .env   # 敏感配置占位值，按需修改；.env 已被 git 忽略
   ```
3. 在根目录执行：
   ```bash
   make up                # 等价于 docker compose up --build -d
   ```
4. 等待所有容器启动完成（首次构建约需 3-5 分钟），后端健康检查通过后前端才会启动

## 🔗 服务地址

| 服务 | 地址 |
|------|------|
| **前端** | http://localhost:3000 |
| **后端 API** | http://localhost:8000 |
| **数据库** | localhost:3306 |

---

## ⚙️ 工程化

### 环境变量（对外只认 `DUTY_*`，禁止使用 `SPRING_DATASOURCE_*` 作为对外约定名）

| 变量 | 说明 | 示例/约束 |
|------|------|-----------|
| `DUTY_DB_URL` | MySQL 连接串 | compose 内为 `jdbc:mysql://db:3306/...`；本机直跑改 `localhost:3306` |
| `DUTY_DB_USER` | 数据库账号 | 如 `root` |
| `DUTY_DB_PASSWORD` | 数据库密码（敏感） | 仅经 `.env` / CI Secret 注入，禁止写入仓库 |
| `DUTY_JWT_SECRET` | JWT 签名密钥（敏感） | HS256 要求 ≥32 字节，仅经环境变量注入 |
| `DUTY_JWT_EXPIRATION_MS` | JWT 过期毫秒数 | 仅 local/ci 生效；prod 固定 `3600000` |
| `FRONTEND_PORT` / `BACKEND_PORT` / `DB_PORT` | 宿主机对外端口 | 默认 `3000` / `8000` / `3306`，容器内仍为 `80` / `8080` / `3306` |
| `SPRING_PROFILES_ACTIVE` | 激活的 Profile | 仅允许 `local` / `ci` / `prod` |

> 复制 `.env.example` → `.env` 后使用；`.env` 已被 `.gitignore` 忽略。后端内部通过
> `spring.datasource.url: ${DUTY_DB_URL}` 方式映射，业务代码（如 `JwtUtil` 的 `${jwt.secret}`）无需改动。

### 三 Profile 差异（`spring.profiles.active`，本机默认 `local`）

| Profile | 用途 | 敏感配置 | JWT 过期时间 |
|---------|------|----------|--------------|
| `local` | 本机开发（默认） | 占位默认值，仅供本机 | `86400000`（可被 `DUTY_JWT_EXPIRATION_MS` 覆盖） |
| `ci` | 持续集成 | 允许提交**明显非生产**占位值，保证 `mvn test` 可启动 | `86400000`（允许） |
| `prod` | 生产 | **全部经 `DUTY_*` 注入，无默认值，缺失即启动失败** | **强制 `3600000`（1 小时），写死在 `application-prod.yml`，不允许覆盖** |

### Make 目标（名称固定，只增不改）

| 目标 | 说明 |
|------|------|
| `make bootstrap` | 校验 Node 20.x / Java 17，`.env.example` → `.env`（不存在时），末尾执行 `scripts/preflight.sh` 上线前检查 |
| `make up` / `make down` / `make logs` | 启动（构建+后台）/ 停止 / 跟踪日志 |
| `make prod-up` | 生产启动：`docker compose -f docker-compose.yml -f docker-compose.prod.yml up --build -d` |
| `make test-backend` | `cd backend && ./mvnw test`（**禁止 `-DskipTests`**） |
| `make build-frontend` | `cd frontend && npm ci && npm run build` |

### 构建约定

- **前端**：Node 锁定 **20.x**（`package.json engines` + `.nvmrc`）；构建与 CI 一律 `npm ci`，禁止 `npm install`；生产构建 `GENERATE_SOURCEMAP=false`（`frontend/.env.production` + Dockerfile ENV）。
- **后端**：Java **17**；CI 与文档只允许 Maven Wrapper（`./mvnw` / `mvnw.cmd`），禁止直接依赖宿主 `mvn`；`mysql-connector-j` 显式锁定 **8.3.0**。
- **测试**：CI 中 `-DskipTests` **禁止**；唯一例外是镜像构建阶段（见 `backend/Dockerfile` 注释「仅 image build 可 skip」）。

### 健康检查

- 路径：`GET /api/health`，HTTP 200，响应体 `{"status":"UP"}`，匿名放行（`SecurityConfig`）。
- Compose 中 backend 以 `curl -fsS http://127.0.0.1:8080/api/health | grep -q UP` 探测（镜像已安装 curl）；frontend `depends_on` 等待 backend **healthy**。

### 生产加固

- `docker-compose.prod.yml`（覆盖文件，不单独使用）：`SPRING_PROFILES_ACTIVE=prod`；后端 JVM 经 `JAVA_TOOL_OPTIONS` 注入 `-XX:+UseContainerSupport -XX:MaxRAMPercentage=75.0`；MySQL **不暴露** 3306 到宿主机（仅内部网络）；frontend/backend 端口仍经 `.env` 可配、默认 `3000`/`8000`。
- `frontend/nginx.prod.conf`：仅 prod 挂载，`gzip on` + 静态资源 `Cache-Control: public, max-age=2592000, immutable`；API 反代仍走 `backend:8080`。
- `scripts/preflight.sh`（Windows 附 `preflight.ps1`，CI 与文档主路径以 `.sh` 为准）：检查 `.env` 含全部 `DUTY_*` 键、`DUTY_JWT_SECRET ≥ 32`、`.nvmrc == 20`、`mvnw`、两个 workflow、`/api/health` 代码；任一失败 exit≠0，由 `make bootstrap` 末尾调用。
- 启动：`make prod-up`；回溯验收报告见 `docs/engineering-acceptance.md`。

### 镜像标签规范（CI 必须遵守）

| 场景 | 标签 |
|------|------|
| CI 构建 | `duty-frontend:<git-sha-short>` / `duty-backend:<git-sha-short>` |
| 本地 compose | `duty-frontend:local` / `duty-backend:local`（compose 中已显式声明 `image:`） |

### CI/CD（GitHub Actions）

两个工作流（位于 `.github/workflows/`，不多不少）：

- `ci.yml`：`pull_request` + `push`（`main`/`master`）触发
- `release.yml`：仅 `push` tag 且匹配 `v*.*.*`（如 `v1.2.0`）触发

#### ci.yml job 依赖图

```mermaid
graph LR
    L[lint-and-lockfile] --> B[backend-test]
    L --> F[frontend-build]
    L --> S[compose-smoke]
    B --> S
    F --> S
```

| Job | 说明 |
|-----|------|
| `lint-and-lockfile` | 校验 `.nvmrc == 20` 与 `engines.node == 20.x`；`npm ci` 即 lockfile 一致性强门禁；`npm audit` 仅出报告（见下） |
| `backend-test` | Java 17 + `./mvnw test`（禁止 `-DskipTests`）；含 `HealthControllerTest`（`@WebMvcTest` 切片测试，断言 `/api/health` 返回 200 且 `status=UP`，无需真实 MySQL）；`SPRING_PROFILES_ACTIVE=ci` + `DUTY_*` CI 占位注入；`dependency:tree` 仅出报告 |
| `frontend-build` | Node 20 + `npm ci` + `npm run build`，`GENERATE_SOURCEMAP=false`，并断言产物无 `.map` 文件（与 `backend-test` 并行） |
| `compose-smoke` | `cp .env.example .env` → `docker compose build` + `up -d` → 等 backend **healthy** → `curl` 验证 `:8000/api/health`、`:3000/api/health`、`:3000` → `docker compose down -v`（`needs` 前三者） |

#### 依赖安全门禁策略（当前轮）

- 前端审计噪音主要来自 `react-scripts@5`（CRA）的传递依赖，属已知历史包袱，无法靠微调版本清零
- 本轮策略为「**报告不阻断**」：`npm audit` / `dependency:tree` 结果写入 job summary 与 artifact（`audit-frontend.txt`、`dependency-tree.txt`），均 `continue-on-error`
- `npm audit` 强制走 `--registry=https://registry.npmjs.org`（npmmirror 不支持 audit 接口，避免 404）
- 后端不强制 OWASP Dependency-Check 在线刷 NVD 库，禁止因 CVE 报告导致 job 必红
- 不要求本轮清零 high 漏洞，也不要求迁移离 CRA，后续轮次再治理

#### tag 发布流程（release.yml）

1. 推送形如 `v1.2.0` 的 tag（匹配 `v*.*.*`）即触发，分支 push 不会触发
2. 使用工作流自动注入的 `GITHUB_TOKEN` 登录 GHCR（`packages: write`），**无需额外 Registry 密钥**
3. 构建并推送镜像（GHCR 全名含 owner 前缀，镜像本体名仍为 `duty-backend` / `duty-frontend`）：
   - `ghcr.io/<owner>/duty-backend:<git-sha-short>`、`ghcr.io/<owner>/duty-backend:<v1.2.0>`
   - `ghcr.io/<owner>/duty-frontend:<git-sha-short>`、`ghcr.io/<owner>/duty-frontend:<v1.2.0>`
4. 后端镜像构建沿用 Dockerfile 的 `-DskipTests`（单测已在 ci 的 `backend-test` 执行，符合「仅 image build 可 skip」约定）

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
