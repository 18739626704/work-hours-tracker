# 工作时间记录系统 - 前端

基于 Vue 3 + Element Plus 的现代化前端应用。

## 🚀 快速开始

### 环境要求
- Node.js 18+
- npm 或 yarn

### 安装依赖
```bash
npm install
```

### 开发模式
```bash
npm run dev
```
访问 http://localhost:8080

### 生产构建
```bash
npm run build
```

### 预览生产构建
```bash
npm run preview
```

## 🏗️ 技术栈

- **Vue 3** - 组合式API，响应式系统
- **Element Plus** - Vue 3 UI组件库
- **Pinia** - 轻量级状态管理
- **Vue Router** - 官方路由管理器
- **Axios** - HTTP客户端
- **Vite** - 快速构建工具

## 📁 项目结构

```
src/
├── components/          # 可复用组件
│   ├── RestRecordDialog.vue    # 休息记录对话框
│   └── SimpleDatePicker.vue    # 简化日期选择器
├── views/              # 页面组件
│   ├── Login.vue       # 登录页面
│   └── Dashboard.vue   # 主面板页面
├── stores/             # Pinia状态管理
│   └── index.js        # 主状态store
├── main.js             # 应用入口
└── App.vue             # 根组件
```

## 🎨 主要功能

### 📅 智能日历
- 月份切换和年份导航
- 节假日和调休日期显示
- 休息期间可视化标记
- 点击日期快速操作

### 🏖️ 休息记录管理
- 直观的记录添加/编辑界面
- 复杂休息场景智能处理
- 车程时间灵活配置
- 实时数据验证

### 📊 统计概览
- 实时统计数据展示
- 自定义时间范围查询
- 车程时间包含/排除选项
- 清晰的数据可视化

## 🔧 配置说明

### API 基础地址
在 `src/stores/index.js` 中配置：
```javascript
const API_BASE_URL = 'http://localhost:8081/api'
```

### 开发端口
在 `vite.config.js` 中配置：
```javascript
export default defineConfig({
  server: {
    port: 8080
  }
})
```

## 🎯 核心特性

### 状态管理
使用 Pinia 进行全局状态管理：
- 用户认证状态
- 休息记录数据
- 节假日缓存
- 统计信息

### 组件设计
- **响应式布局**：适配不同屏幕尺寸
- **组件复用**：高度模块化的组件设计
- **类型安全**：完整的数据验证机制
- **用户体验**：流畅的交互和反馈

### 数据处理
- **本地缓存**：节假日数据按年份缓存
- **实时同步**：操作后自动刷新相关数据
- **错误处理**：完善的错误提示和恢复机制
- **数据验证**：前端数据完整性检查

## 🐛 常见问题

### 开发环境启动失败
1. 检查 Node.js 版本是否 >= 18
2. 清除缓存：`rm -rf node_modules package-lock.json && npm install`
3. 检查端口是否被占用

### API 请求失败
1. 确认后端服务已启动（http://localhost:8081）
2. 检查 CORS 配置
3. 查看浏览器控制台错误信息

### 构建失败
1. 检查代码语法错误
2. 确认所有依赖已正确安装
3. 清除构建缓存：`rm -rf dist`

## 📝 开发规范

### 代码风格
- 使用 2 空格缩进
- 组件名使用 PascalCase
- 文件名使用 kebab-case
- 遵循 Vue 3 组合式API规范

### 提交规范
- feat: 新功能
- fix: 修复bug
- docs: 文档更新
- style: 代码格式调整
- refactor: 代码重构
- test: 测试相关
- chore: 构建/工具相关
