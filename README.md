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
