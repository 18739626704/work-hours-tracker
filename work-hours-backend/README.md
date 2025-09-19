# 工作时间记录系统 - 后端

基于 Spring Boot 2.7 + MyBatis Plus 的后端API服务。

## 🚀 快速开始

### 环境要求
- Java 8+
- Maven 3.6+
- MySQL 8.0+

### 数据库配置
1. 创建数据库：
```sql
CREATE DATABASE work_hours DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

2. 执行建表脚本：
```bash
mysql -u root -p work_hours < src/main/resources/sql/schema.sql
```

3. 修改配置文件 `src/main/resources/application.yml`：
```yaml
spring:
  datasource:
    url: jdbc:mysql://localhost:3306/work_hours
    username: your_username
    password: your_password
```

### 启动应用
```bash
mvn spring-boot:run
```
服务将在 http://localhost:8081 启动

### API文档
访问 http://localhost:8081/swagger-ui.html 查看完整API文档

## 🏗️ 技术栈

- **Spring Boot 2.7** - 应用框架
- **MyBatis Plus** - ORM框架，简化数据库操作
- **SaToken** - 轻量级权限认证框架
- **SpringDoc OpenAPI** - API文档生成
- **MySQL 8.0** - 关系型数据库
- **HikariCP** - 高性能数据库连接池

## 📁 项目结构

```
src/main/java/com/workhours/
├── config/                 # 配置类
│   ├── CorsConfig.java            # 跨域配置
│   ├── GlobalExceptionHandler.java # 全局异常处理
│   ├── OpenApiConfig.java         # API文档配置
│   ├── RestTemplateConfig.java    # HTTP客户端配置
│   └── SaTokenConfig.java         # 权限认证配置
├── controller/             # 控制器层
│   ├── AuthController.java        # 认证控制器
│   ├── HolidayController.java     # 节假日控制器
│   ├── RestRecordController.java  # 休息记录控制器
│   ├── StatisticsController.java  # 统计控制器
│   └── UserController.java        # 用户控制器
├── dto/                    # 数据传输对象
│   ├── HolidayResponse.java       # 节假日API响应
│   ├── LoginRequest.java          # 登录请求
│   ├── RestRecordRequest.java     # 休息记录请求
│   ├── StatisticsRequest.java     # 统计请求
│   └── TripStartRequest.java      # 出差开始请求
├── entity/                 # 实体类
│   ├── Holiday.java               # 节假日实体
│   ├── RestRecord.java            # 休息记录实体
│   └── User.java                  # 用户实体
├── mapper/                 # 数据访问层
│   ├── HolidayMapper.java         # 节假日Mapper
│   ├── RestRecordMapper.java      # 休息记录Mapper
│   └── UserMapper.java            # 用户Mapper
├── service/                # 业务逻辑层
│   ├── AuthService.java           # 认证服务
│   ├── HolidayService.java        # 节假日服务
│   ├── RestRecordService.java     # 休息记录服务
│   ├── StatisticsService.java     # 统计服务
│   └── UserService.java           # 用户服务
├── vo/                     # 视图对象
│   ├── HolidayVO.java             # 节假日响应
│   ├── LoginResponse.java         # 登录响应
│   ├── Result.java                # 统一响应格式
│   ├── StatisticsVO.java          # 统计响应
│   └── UserStatusResponse.java    # 用户状态响应
└── WorkHoursApplication.java      # 启动类
```

## 🔧 核心功能

### 🔐 认证模块
- **口令登录**：支持数字+字母组合口令
- **自动注册**：口令不存在时自动创建用户
- **会话管理**：基于SaToken的无状态认证

### 👤 用户管理
- **状态查询**：获取用户基本信息和休息记录
- **出差设置**：设置和修改出差开始日期

### 🏖️ 休息记录
- **CRUD操作**：完整的休息记录管理
- **数据验证**：日期范围和冲突检查
- **业务逻辑**：复杂休息场景处理

### 🎊 节假日管理
- **API集成**：对接提莫科技节假日API
- **数据缓存**：按年份缓存节假日数据
- **自动更新**：支持手动刷新节假日数据

### 📊 统计分析
- **多维统计**：工作天数、休息天数、欠休计算
- **灵活查询**：支持自定义时间范围
- **车程处理**：灵活的车程时间计算选项

## 📋 API接口

### 认证相关
- `POST /api/auth/login` - 用户登录
- `POST /api/auth/logout` - 用户登出
- `GET /api/auth/check` - 检查登录状态

### 用户相关
- `GET /api/user/status` - 获取用户状态
- `POST /api/user/trip-start` - 设置出差开始日期

### 休息记录
- `POST /api/rest` - 添加休息记录
- `PUT /api/rest/{id}` - 更新休息记录
- `DELETE /api/rest/{id}` - 删除休息记录

### 节假日
- `GET /api/holidays/{year}` - 获取指定年份节假日
- `GET /api/holidays/current` - 获取当前年份节假日
- `POST /api/holidays/{year}/refresh` - 刷新节假日数据

### 统计
- `GET /api/statistics/default` - 获取默认统计
- `POST /api/statistics` - 获取自定义范围统计

## 🗄️ 数据库设计

### 用户表 (user)
```sql
CREATE TABLE `user` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `token` varchar(20) NOT NULL UNIQUE,
  `trip_start_date` date DEFAULT NULL,
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
);
```

### 休息记录表 (rest_record)
```sql
CREATE TABLE `rest_record` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `user_id` bigint(20) NOT NULL,
  `start_date` date NOT NULL,
  `end_date` date DEFAULT NULL,
  `description` varchar(255) DEFAULT '',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  FOREIGN KEY (`user_id`) REFERENCES `user` (`id`)
);
```

### 节假日表 (holiday)
```sql
CREATE TABLE `holiday` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `date` date NOT NULL UNIQUE,
  `name` varchar(50) NOT NULL,
  `is_holiday` tinyint(1) NOT NULL,
  `year` int(11) NOT NULL,
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
);
```

## ⚙️ 配置说明

### 应用配置
```yaml
server:
  port: 8081

spring:
  datasource:
    url: jdbc:mysql://localhost:3306/work_hours
    username: root
    password: password
    driver-class-name: com.mysql.cj.jdbc.Driver

mybatis-plus:
  configuration:
    log-impl: org.apache.ibatis.logging.stdout.StdOutImpl
  global-config:
    db-config:
      logic-delete-field: deleted
      logic-delete-value: 1
      logic-not-delete-value: 0

sa-token:
  token-name: satoken
  timeout: 2592000
  activity-timeout: -1
  is-concurrent: true
  is-share: true
  token-style: uuid
```

### 外部API配置
- **节假日API**：http://timor.tech/api/holiday/year/{year}
- **超时设置**：30秒连接超时
- **重试机制**：失败时返回空数据，不影响系统运行

## 🔍 开发调试

### 日志配置
```yaml
logging:
  level:
    com.workhours: DEBUG
    org.springframework.web: DEBUG
```

### 性能监控
- **SQL日志**：MyBatis Plus SQL输出
- **接口耗时**：Spring Boot Actuator监控
- **异常追踪**：全局异常处理和日志记录

## 🐛 常见问题

### 数据库连接失败
1. 检查MySQL服务是否启动
2. 验证数据库连接参数
3. 确认数据库用户权限

### SaToken认证异常
1. 检查token配置
2. 验证请求头格式
3. 确认会话超时设置

### 节假日API调用失败
1. 检查网络连接
2. 验证API地址可访问性
3. 查看API响应格式是否变更

## 📈 性能优化

### 数据库优化
- 合理的索引设计
- 连接池配置优化
- 查询语句性能调优

### 缓存策略
- 节假日数据按年份缓存
- 用户会话信息缓存
- 统计结果短期缓存

### API优化
- 响应数据压缩
- 合理的分页机制
- 异步处理长时间操作
