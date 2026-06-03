# 悟净桌面应用

基于 Electron + React + TypeScript + Vite 构建的跨平台桌面应用程序。

## 技术栈

- **Electron** - 跨平台桌面应用框架
- **React 18** - UI 库
- **TypeScript** - 类型安全
- **Vite** - 快速构建工具
- **Zustand** - 状态管理
- **Ant Design** - UI 组件库
- **electron-builder** - 应用打包工具

## 项目结构

```
desktop/
├── electron/              # Electron 主进程代码
│   ├── main.ts           # 主进程入口
│   └── preload.ts        # 预加载脚本
├── src/                  # React 渲染进程代码
│   ├── App.tsx           # React 根组件
│   ├── main.tsx          # React 入口
│   ├── index.css         # 全局样式
│   └── stores/           # Zustand 状态管理
│       └── counterStore.ts
├── dist/                 # 编译后的渲染进程代码
├── dist-electron/        # 编译后的 Electron 代码
├── dist-package/         # 打包输出目录
├── scripts/              # 构建脚本
│   └── build-electron.ps1
├── package.json          # 项目配置
├── tsconfig.json         # TypeScript 配置
├── tsconfig.electron.json # Electron TypeScript 配置
└── vite.config.ts        # Vite 配置
```

## 快速开始

### 环境要求

- Node.js >= 18.0.0
- npm >= 9.0.0

### 安装依赖

```bash
npm install
```

### 开发模式

启动 Vite 开发服务器和 Electron 应用：

```bash
npm run dev:electron
```

应用将在 `http://localhost:5300` 启动，并打开 Electron 窗口。

### 生产构建

#### Windows 构建（推荐）

```bash
npm run build:win
```

自动完成：

1. 编译 Electron 主进程代码 (`tsc -p tsconfig.electron.json`)
2. 编译渲染进程代码 (`vite build`)
3. 打包为 Windows 可执行文件 (`electron-builder --win --dir`)

构建产物位于 `dist-package/win-unpacked/wujing.exe`

#### 使用构建脚本

```bash
npm run build:electron
```

执行完整的 PowerShell 构建脚本（包含进程清理和打包）。

### 构建产物

| 产物             | 路径                                           |
| ---------------- | ---------------------------------------------- |
| 便携版可执行文件 | `dist-package/win-unpacked/wujing.exe`         |
| 应用包 (asar)    | `dist-package/win-unpacked/resources/app.asar` |

## 可用脚本

| 命令                     | 描述                                     |
| ------------------------ | ---------------------------------------- |
| `npm run dev`            | 启动 Vite 开发服务器（不含 Electron）    |
| `npm run dev:electron`   | 启动 Electron 开发模式                   |
| `npm run build`          | 编译 TypeScript 并构建生产版本（仅前端） |
| `npm run build:win`      | Windows 平台打包构建                     |
| `npm run build:electron` | 执行完整构建脚本（Windows）              |
| `npm run lint`           | 运行 ESLint 检查                         |

## 配置说明

### electron-builder 配置

在 `package.json` 的 `build` 字段中配置：

```json
{
  "appId": "com.wujing.desktop",
  "productName": "wujing",
  "main": "dist-electron/main.js",
  "directories": {
    "output": "dist-package"
  },
  "files": ["dist/**/*", "dist-electron/**/*", "package.json"],
  "win": {
    "signAndEditExecutable": false,
    "target": [
      { "target": "nsis", "arch": ["x64"] },
      { "target": "portable", "arch": ["x64"] }
    ]
  }
}
```

## 常见问题

### 构建时文件被锁定

如果在构建时遇到 `app.asar` 文件被锁定的问题：

1. 重启计算机（最简单的方法）
2. 或手动删除 `dist-package` 目录
3. 确保没有 Electron 进程在运行

```powershell
Get-Process -Name electron -ErrorAction SilentlyContinue | Stop-Process -Force
```

### 代码签名问题

如果遇到 `winCodeSign` 相关错误：

1. 启用 Windows 开发者模式：设置 → 隐私和安全性 → 面向开发人员 → 开启开发者模式
2. 或以管理员权限运行构建命令

### 下载 Electron 失败

使用国内镜像源：

```bash
ELECTRON_MIRROR=https://npmmirror.com/mirrors/electron/ npm install
```

## 开发指南

### 添加新的 Electron 功能

1. 编辑 `electron/main.ts` 添加主进程逻辑
2. 编辑 `electron/preload.ts` 添加预加载 API
3. 在 React 中通过 `window.electronAPI` 调用

### 示例：添加 IPC 通信

**preload.ts:**

```typescript
contextBridge.exposeInMainWorld('electronAPI', {
  send: (channel: string, data: any) => {
    ipcRenderer.send(channel, data);
  },
  on: (channel: string, func: (...args: any[]) => void) => {
    ipcRenderer.on(channel, (event, ...args) => func(...args));
  },
});
```

**main.ts:**

```typescript
import { ipcMain } from 'electron';

ipcMain.handle('get-version', () => {
  return app.getVersion();
});
```

## License

MIT License
