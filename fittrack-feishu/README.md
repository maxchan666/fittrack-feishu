# 🏋️ FitTrack — 飞书表格驱动的健身管理系统

零运维健身计划与记录系统：
- ✅ 部署到 **Netlify**（永久免费）
- ✅ 数据存在你自己的 **飞书多维表格** 里
- ✅ 多用户系统，邮箱注册登录
- ✅ AI 识别饮食图片营养（可选）

## ✨ 为什么这套方案

| 传统做法 | 这套方案 |
| --- | --- |
| 自己买服务器 | Netlify 永久免费 |
| 自己装 PostgreSQL | 飞书多维表格当数据库 |
| 用 phpMyAdmin 查数据 | **打开飞书 App 直接看** |
| 自己写报表 | **飞书原生支持透视、图表、看板** |
| 月成本 50-100 元 | **0 元** |

## 🧱 架构

```
浏览器 ──→ Netlify 静态前端
              │
              ↓ /api/*
       Netlify Functions（按需运行）
              │
              ├──→ 飞书 Bitable API
              └──→ Anthropic API（饮食识别）
```

## 🚀 立即部署

详见 [DEPLOY.md](./DEPLOY.md) — 零基础部署指南，**约 45 分钟完成**。

## 💻 本地开发

```bash
npm install
cp .env.example .env       # 填入飞书 + JWT 配置
npx netlify dev            # 同时启动 vite + functions（推荐）
# 或者只跑前端，用 vite 代理到生产 functions：
# npx vite
```

## 📂 项目结构

```
fittrack-feishu/
├── netlify/
│   └── functions/
│       ├── api.mjs              单一 catch-all API（注册/登录/CRUD/AI）
│       ├── _feishu.mjs          飞书 Bitable 封装
│       └── _exercises.mjs       25 个标准动作 + 计划模板
├── src/
│   ├── App.jsx                  路由 + 鉴权守卫
│   ├── AuthContext.jsx          全局登录态
│   ├── api.js                   axios 实例（自动带 token）
│   └── pages/
│       ├── Login.jsx / Register.jsx
│       ├── Dashboard.jsx        首页看板
│       ├── Plan.jsx             训练计划
│       ├── Calendar.jsx         日历
│       ├── Meals.jsx            饮食 + AI 识别
│       ├── Library.jsx          动作库
│       └── Profile.jsx          档案
├── netlify.toml                 Netlify 配置（含 redirects + functions）
├── DEPLOY.md                    完整部署指南
└── README.md
```

## 🔑 数据存哪里

5 张飞书多维表格：

| 表 | 内容 |
| --- | --- |
| `users` | 用户档案、目标 |
| `plans` | 训练计划（按用户） |
| `workouts` | 每日训练打卡 |
| `meals` | 每餐饮食记录 |
| `weights` | 每日体重 |

每条记录都带 `user_id`，飞书原生支持按列筛选——**你想看哪个用户的数据，飞书 App 里直接筛**。

## 🛡️ 安全

- 密码 bcrypt 加密
- JWT token 30 天有效
- 所有数据按 `user_id` 严格隔离
- 飞书 App Secret 仅在 Netlify Functions 中使用，不暴露给前端

## 📜 License

MIT
