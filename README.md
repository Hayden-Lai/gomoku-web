# 五子棋游戏 (Gomoku)

一个简洁美观的前端五子棋游戏，支持双人对战。

## 功能特点

- 15×15 标准棋盘
- 黑白双方轮流对战
- 连五获胜判断
- 分数统计
- 悔棋功能
- 重新开始

## 快速开始

### 方式一：本地运行

1. 克隆项目到本地
2. 在浏览器中直接打开 `index.html`

### 方式二：使用开发服务器

```bash
npm install -g serve
serve .
```

然后访问 http://localhost:3000

## 游戏规则

- 黑方先手，双方轮流落子
- 任一方在横、竖、斜任意方向连成五子即为获胜
- 可以通过"悔棋"按钮撤销最后一步

## 项目结构

```
gomoku-web/
├── index.html   # 游戏页面
├── style.css    # 样式表
├── game.js      # 游戏逻辑
├── package.json # 项目配置
└── README.md    # 项目说明
```

## 技术栈

- HTML5
- CSS3
- JavaScript (ES6+)
- Canvas API

## 许可证

MIT
