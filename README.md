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

## 🧰 工程化

### 环境变量（对外仅认 `DUTY_*`）

> 敏感值禁止写入可提交源码。复制 `.env.example` 为 `.env`（`make bootstrap` 自动完成），`.env` 已被 `.gitignore` 忽略。
> 内部映射：yml 里用 `spring.datasource.url: ${DUTY_DB_URL}`、`jwt.secret: ${DUTY_JWT_SECRET}`，对外文档 / compose / CI 只使用 `DUTY_*`，**不再使用 `SPRING_DATASOURCE_*` 作为对外约定名**。

| 变量名 | 说明 | 示例 / 占位 |
|--------|------|-------------|
| `DUTY_DB_URL` | MySQL JDBC 连接串 | `jdbc:mysql://db:3306/duty_system?...` |
| `DUTY_DB_USER` | MySQL 用户名 | `root` |
| `DUTY_DB_PASSWORD` | MySQL 密码（敏感，注入） | `change-me-db-password` |
| `DUTY_JWT_SECRET` | JWT 签名密钥（≥32 字节，敏感） | `change-me-jwt-secret-...` |
| `DUTY_JWT_EXPIRATION_MS` | JWT 过期毫秒（仅 local/ci 生效） | `86400000` |
| `FRONTEND_PORT` | 前端对外端口 | `3000` |
| `BACKEND_PORT` | 后端对外端口 | `8000` |
| `DB_PORT` | MySQL 对外端口 | `3306` |

### 三 Profile 差异（仅允许 `local` \| `ci` \| `prod`）

激活方式：`spring.profiles.active`（默认本地 `local`，由 `SPRING_PROFILES_ACTIVE` 覆盖；compose 注入 `prod`）。

| Profile | 敏感值来源 | JWT 过期 | 用途 |
|---------|-----------|----------|------|
| `local` | `DUTY_*` 环境变量，缺失回退非生产占位 | `86400000`（可由 `DUTY_JWT_EXPIRATION_MS` 覆盖） | 本地开发（默认） |
| `ci` | 内置**非生产占位值**（保证 `./mvnw test` 能启动） | `86400000` | CI / `mvn test` |
| `prod` | 强制 `DUTY_*` 注入，无默认值（缺失即启动失败） | **固定 `3600000`（1 小时，强制上限）** | 生产 |

### `make` 目标

| 目标 | 作用 |
|------|------|
| `make bootstrap` | 校验 Node(20.LTS)/Java(17)；无 `.env` 时由 `.env.example` 复制生成 |
| `make up` | `docker compose up --build -d` |
| `make down` | `docker compose down` |
| `make logs` | `docker compose logs -f` |
| `make test-backend` | `cd backend && ./mvnw test`（CI **禁止** `-DskipTests`） |
| `make build-frontend` | `npm ci` + `GENERATE_SOURCEMAP=false npm run build`（禁止 `npm install`） |
| `make prod-up` | `docker compose -f docker-compose.yml -f docker-compose.prod.yml up --build -d` |

### 构建约定

- **前端**：Node 锁定 `20.LTS`（`package.json` `engines.node=20.x` + `.nvmrc=20`）；构建 / CI 一律 `npm ci`；生产构建 `GENERATE_SOURCEMAP=false`。
- **后端**：Java 17；统一用 Maven Wrapper（`./mvnw` / `mvnw.cmd`），CI 与文档禁止依赖宿主 `mvn`；`mysql-connector-j` 显式固定 `8.3.0`；`backend/Dockerfile` 中 `-DskipTests` **仅 image build 阶段允许**。

### 健康检查

- 路径固定 `/api/health`，匿名放行，HTTP 200，响应体：`{ "status": "UP" }`。
- `docker-compose.yml` 的 `backend` 以 `curl -f http://127.0.0.1:8080/api/health` 探活（`backend/Dockerfile` 已安装 `curl`）；`frontend` 的 `depends_on` 等待 `backend` **healthy**。
- 镜像标签：`duty-frontend:<git-sha-short>` / `duty-backend:<git-sha-short>`，并额外打 `:local` 供本地 compose 使用；compose project name 固定 `label-3404`。

### CI/CD（GitHub Actions）

工作流位于 `.github/workflows/`，仅两个文件：`ci.yml`（`pull_request` + `push` 到 `main`/`master`）与 `release.yml`（仅 `push` tag `v*.*.*`）。

**`ci.yml` job 依赖图**：

```
lint-and-lockfile ┐
backend-test      ├─► compose-smoke
frontend-build    ┘
```

- `lint-and-lockfile`：`npm ci`（锁文件一致性门禁）+ 校验 `.nvmrc=20`、`engines.node=20.x`；并跑前端 `npm audit`。
- `backend-test`：Java 17 + `./mvnw test`（**禁止 `-DskipTests`**），`SPRING_PROFILES_ACTIVE=ci` + `DUTY_*` 占位值；纯单元/切片测试不起 MySQL；额外输出依赖树报告。
- `frontend-build`：Node 20 + `npm ci` + `npm run build`（`GENERATE_SOURCEMAP=false`）。
- `compose-smoke`：`needs` 前三者；`cp .env.example .env` → `docker compose build` + `up -d` → 等待 backend healthy → `curl` 校验 `:8000/api/health` 含 `UP` 且 `:3000` 可达 → `docker compose down -v`。

**依赖安全门禁（报告不阻断）**：

- 前端 CRA（`react-scripts@5`）的传递依赖会带来大量 high 审计噪音，无法靠微调版本清零，本轮**不要求**清零、也不迁移离 CRA。
- `npm audit` 强制走官方源 `registry.npmjs.org`（npmmirror 的 audit 接口常 404），并 `continue-on-error`，结果写入 job summary 与 `audit-frontend.txt` artifact。
- 后端仅输出 `mvnw dependency:tree` 至 artifact，不做 NVD 在线刷库、不因 CVE 报告导致 job 变红。

**tag 发布流程（`release.yml`）**：

1. 打 tag：`git tag v1.2.0 && git push origin v1.2.0`（须匹配 `v*.*.*`）。
2. 工作流登录 GHCR（`GITHUB_TOKEN`），用 `backend/Dockerfile` / `frontend/Dockerfile` 构建镜像。
3. 推送标签：`duty-backend:<git-sha-short>` + `duty-backend:<tag>`，`duty-frontend` 同理（镜像名遵守第 1 轮规范）。
4. release 的后端镜像构建允许 `-DskipTests`（质量门禁已在 `ci.yml` 的 `backend-test` 保证，与「仅 image build 可 skip」一致）。

### 生产加固

用 `make prod-up`（= `docker compose -f docker-compose.yml -f docker-compose.prod.yml up --build -d`）叠加 `docker-compose.prod.yml`：

- 后端：`SPRING_PROFILES_ACTIVE=prod` + `JAVA_TOOL_OPTIONS=-XX:+UseContainerSupport -XX:MaxRAMPercentage=75.0`。
- 前端：挂载 `frontend/nginx.prod.conf`，开启 `gzip`、静态资源 `Cache-Control`（`/static/**` immutable 长缓存，HTML `no-cache`），API 仍反代 `backend:8080`。
- **MySQL `3306` 不再暴露到宿主机**（`ports: !reset []`，仅内部网络）；前端/后端端口仍可经 `.env` 配置，默认 `3000`/`8000`。
- 上线前预检：`scripts/preflight.sh`（主路径，Windows 附 `preflight.ps1`），`make bootstrap` 末尾自动调用；校验 `.env` 含全部 `DUTY_*`、`DUTY_JWT_SECRET` 长度 ≥ 32、`.nvmrc=20`、`mvnw`、两个 workflow、`/api/health` 代码存在，任一失败非 0 退出。
- 完整验收命令与约束回溯见 [`docs/engineering-acceptance.md`](docs/engineering-acceptance.md)。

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
