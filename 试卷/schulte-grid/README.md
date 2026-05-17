# Schulte Grid · 舒尔特方格训练

3×3～6×6 舒尔特方格 · 中英双语 · 四套主题 · 零失误排行榜

## 功能

- 四档难度（3×3 / 4×4 / 5×5 / 6×6）
- 四套主题配色（樱花 / 海洋 / 柠檬 / 夜空）
- 中英双语
- 注册登录（允许多账户）
- **仅零失误**进入排行榜；有错误仍记入练习历史
- 总榜 + 本周榜

## 环境要求

- [Node.js](https://nodejs.org/) 18 或更高（含 npm）

## 启动（只需 3 步）

```bash
cd f:\试卷\schulte-grid
npm install
npm start
```

浏览器打开：**http://localhost:3001**

开发模式（改代码自动重启）：

```bash
npm run dev
```

## 项目结构

```
schulte-grid/
├── server.js          # Express 服务 + API
├── db.js              # SQLite 数据库
├── package.json
└── public/            # 前端静态文件
    ├── index.html
    ├── css/app.css
    └── js/
        ├── app.js     # 主逻辑
        ├── game.js    # 游戏核心
        ├── api.js     # 接口
        └── i18n.js    # 双语
```

## 常见问题

### ERR_CONNECTION_REFUSED

说明服务未启动。请先执行 `npm install` 再 `npm start`，确认终端出现：

```
Schulte Grid running at http://localhost:3001
```

### npm 不是内部命令

请先安装 Node.js，**关闭并重新打开**终端后再试。

### better-sqlite3 安装失败

安装 [Visual Studio Build Tools](https://visualstudio.microsoft.com/visual-cpp-build-tools/) 的「使用 C++ 的桌面开发」，然后重新执行 `npm install`。

## 排行榜规则

1. 本局错误次数为 0 才可上榜
2. 登录后提交成绩
3. 同账号同难度仅保留最快一条记录
