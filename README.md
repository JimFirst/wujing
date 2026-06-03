# wujing

基于 Monorepo 架构的多端合一基础设施项目。

## 技术栈

| 端          | 技术栈                                | 端口 |
| ----------- | ------------------------------------- | ---- |
| **server**  | Express + Pino + Prisma + MySQL       | 5000 |
| **web**     | React + Antd + Zustand + Axios + Vite | 5100 |
| **sdk**     | React + Antd + Vite                   | 5200 |
| **desktop** | Electron + React + Antd               | 5300 |
| **common**  | TypeScript 工具函数                   | -    |

## 项目结构

```
wujing/
├── apps/
│   ├── desktop/       # Electron 桌面端
│   ├── sdk/           # SDK（嵌入 Web 端右下角）
│   ├── server/        # Express 服务端
│   └── web/           # Web 端
└── packages/
    └── common/        # 可复用工具包
```

## 快速开始

### 安装依赖

```bash
npm install
```

### 启动各端

```bash
# Server 端 (端口 5000)
npm run dev:server

# Web 端 (端口 5100)
npm run dev:web

# SDK 端 (端口 5200)
npm run dev:sdk

# Desktop 端 (端口 5300)
npm run dev:desktop
```

### 构建

```bash
npm run build
```

## 开发规范

- **代码规范**: Prettier + ESLint + TypeScript
- **提交规范**: 遵循 conventional commits
- **类型检查**: 所有代码必须通过 TypeScript 类型检查

## Common 包

提供跨端共享的工具函数和类型定义：

- `types/` - 可复用类型声明
- `utils/formatDate` - 日期格式化
- `utils/debounce` - 防抖（基于 lodash）
- `utils/throttle` - 节流（基于 lodash）
- `utils/request` - Axios 请求封装

## 环境变量

Server 端需要配置环境变量，参考 `.env.example`:

```bash
cp apps/server/.env.example apps/server/.env
```

## 技术选型

- 包管理: npm workspaces
- 构建: Vite
- 代码规范: Prettier, ESLint, TypeScript
- 桌面端: Electron
- 前端: React, Ant Design, Zustand, Axios
- 服务端: Express, Pino, Prisma, MySQL
