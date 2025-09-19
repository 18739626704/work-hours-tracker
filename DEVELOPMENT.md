# 开发文档

## 项目概述

出差工作人员记录和管理工作/休息时间的Web应用，帮助计算应休时间和欠休情况。

## 技术架构

### 技术栈
- **前端**: Vue 3 + Element Plus + Axios + Vue Router + Pinia
- **后端**: Java 8 + Spring Boot 2.7 + MyBatis Plus + SaToken
- **数据库**: MySQL 8.0

### 前后端分工
- **前端负责**: 日历生成、周几计算、日期类型判断、页面渲染
- **后端负责**: 节假日数据获取缓存、用户数据管理、统计计算

## 核心业务逻辑

### 1. 登录认证
- 口令登录：输入口令(数字+字母，最多20位)
- 自动创建：口令不存在则创建用户，存在则登录
- SaToken会话管理

### 2. 时间记录逻辑
- **出差开始时间**: 设置唯一的出差开始日期
- **休息时间段**: 输入开始和结束日期
- **车程时间**: 休息时间段首尾两天默认为车程，可灵活归类为工作或休息
- **时间推导**: 系统自动计算工作时间（总时间-休息时间）

### 3. 复杂休息场景处理
支持在现有休息记录之间插入新记录，包含完整的验证机制：
- 确保休息期间至少间隔1天工作时间
- 支持修改现有记录的开始/结束日期
- 智能生成操作选项（修改开始/结束日期、新增休息记录等）

### 4. 未来日期限制
- 最多选择一次未来日期作为休息记录
- 时间计算最多到今天（除非有未来预选）
- 未来日期选择后，其他未来日期变为不可选

### 5. 车程时间处理
- 休息时间段的第一天和最后一天默认为车程时间
- 默认归类为工作时间，但用户可勾选改为休息时间
- 统计时可选择包含或排除车程时间

## 数据库设计

### 用户表 (user)
```sql
CREATE TABLE `user` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT '用户ID',
  `token` varchar(20) NOT NULL COMMENT '登录口令（数字+字母）',
  `trip_start_date` date DEFAULT NULL COMMENT '出差开始日期',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_token` (`token`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表';
```

### 休息记录表 (rest_record)
```sql
CREATE TABLE `rest_record` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT '记录ID',
  `user_id` bigint(20) NOT NULL COMMENT '用户ID',
  `start_date` date NOT NULL COMMENT '休息开始日期',
  `end_date` date DEFAULT NULL COMMENT '休息结束日期（NULL表示进行中）',
  `description` varchar(255) DEFAULT '' COMMENT '休息描述',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_date_range` (`start_date`, `end_date`),
  CONSTRAINT `fk_rest_user` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='休息记录表';
```

### 节假日表 (holiday)
```sql
CREATE TABLE `holiday` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT '节假日ID',
  `date` date NOT NULL COMMENT '日期',
  `name` varchar(50) NOT NULL COMMENT '节假日名称',
  `is_holiday` tinyint(1) NOT NULL COMMENT '是否为休息日（1-节假日，0-调休工作日）',
  `year` int(11) NOT NULL COMMENT '年份',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_date` (`date`),
  KEY `idx_year` (`year`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='节假日表';
```

## API接口设计

### 认证模块
- `POST /api/auth/login` - 用户登录
- `POST /api/auth/logout` - 用户登出
- `GET /api/auth/check` - 检查登录状态

### 用户状态模块
- `GET /api/user/status` - 获取用户状态
- `POST /api/user/trip-start` - 设置出差开始日期

### 休息记录模块
- `POST /api/rest` - 添加休息记录
- `PUT /api/rest/{id}` - 更新休息记录
- `DELETE /api/rest/{id}` - 删除休息记录

### 节假日模块
- `GET /api/holidays/{year}` - 获取指定年份节假日
- `GET /api/holidays/current` - 获取当前年份节假日
- `POST /api/holidays/{year}/refresh` - 刷新节假日数据

### 统计模块
- `GET /api/statistics/default` - 获取默认统计
- `POST /api/statistics` - 获取自定义范围统计

## 外部API集成

### 节假日API (提莫科技)
- **接口地址**: `http://timor.tech/api/holiday/year/{year}`
- **缓存策略**: 按年份缓存到本地数据库
- **数据格式**: 只保存核心字段（date、name、is_holiday）
- **错误处理**: API调用失败时返回空数据，不影响系统运行

## 前端架构设计

### 状态管理 (Pinia)
- **用户状态**: 登录信息、出差开始日期
- **休息记录**: 当前用户的所有休息记录
- **节假日数据**: 按年份缓存的节假日信息
- **统计数据**: 工作/休息时间统计

### 页面结构
- **登录页面**: 口令输入和验证
- **主面板**: 日历显示、统计概览、休息记录管理

### 组件设计
- **日历组件**: 月份切换、日期点击、状态显示
- **休息记录对话框**: 添加/编辑休息记录
- **简化日期选择器**: 强制选择结束日期的场景
- **统计面板**: 数据展示和车程选项

## 开发规范

### 代码规范
- **Java**: 遵循阿里巴巴Java开发手册
- **Vue**: 使用组合式API，遵循Vue 3最佳实践
- **数据库**: 统一使用下划线命名，添加适当注释

### 提交规范
- feat: 新功能
- fix: 修复bug
- docs: 文档更新
- style: 代码格式调整
- refactor: 代码重构
- test: 测试相关
- chore: 构建/工具相关

### 分支管理
- `main`: 主分支，稳定版本
- `develop`: 开发分支
- `feature/*`: 功能分支
- `hotfix/*`: 热修复分支

## 部署说明

### 开发环境
- 前端: `npm run dev` (端口8080)
- 后端: `mvn spring-boot:run` (端口8081)
- 数据库: MySQL 8.0 (端口3306)

### 生产环境
- 前端: 构建后部署到Nginx
- 后端: 打包为JAR文件部署
- 数据库: 生产级MySQL配置

### 环境变量
- `MYSQL_URL`: 数据库连接地址
- `MYSQL_USERNAME`: 数据库用户名
- `MYSQL_PASSWORD`: 数据库密码
- `API_BASE_URL`: 后端API地址
