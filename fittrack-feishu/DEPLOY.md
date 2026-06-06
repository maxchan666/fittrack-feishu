# 🚀 FitTrack 部署指南（飞书表格 + Netlify）

把这份文档跟着做完，你会拥有：
- 一个**永久免费**的公网网址（你和朋友都能注册账号使用）
- 所有数据**存在你自己的飞书多维表格里**，飞书 App 随时能看
- **零运维**：不用管服务器、不用管数据库

预计耗时：**45 分钟**（其中飞书配置约 25 分钟，Netlify 部署 10 分钟）

---

## 总览

```
浏览器 ──→ Netlify 静态前端
              │
              ↓ /api/* 路径
       Netlify Functions（无服务器函数，永久免费）
              │
              ├──→ 飞书多维表格 API（存数据）
              └──→ Anthropic API（识别饮食图片，可选）
```

---

## 第 1 步：在飞书创建多维表格（5 分钟）

1. 打开 https://www.feishu.cn/ 登录你的账号
2. 进入工作台 → 新建 → **多维表格**
3. 起个名字，比如 `FitTrack 数据库`
4. 进入这个多维表格，**记下 URL**，类似：
   ```
   https://xxx.feishu.cn/base/XXXXXXXXXX?table=tblYYYYYYYY&view=...
   ```
5. URL 中 `base/` 后面那串是 **app_token**（如 `XXXXXXXXXX`），先记下
6. URL 中 `table=` 后面那串是默认表的 **table_id**（如 `tblYYYYYYYY`）

---

## 第 2 步：建 5 张数据表（15 分钟）

把默认数据表重命名为 `users`，然后再新建 4 张表（顶部的 `+` 加号）。每张表的字段类型务必精确匹配：

### 表 1：`users`（用户）

| 字段名 | 类型 |
| --- | --- |
| `id` | 文本 |
| `email` | 文本 |
| `password_hash` | 文本 |
| `name` | 文本 |
| `gender` | 文本 |
| `age` | 数字 |
| `height` | 数字 |
| `current_weight` | 数字 |
| `target_weight` | 数字 |
| `target_parts` | 文本 |
| `goal_type` | 文本 |
| `days_per_week` | 数字 |
| `daily_protein_target` | 数字 |
| `daily_carb_target` | 数字 |
| `daily_calorie_target` | 数字 |

> 删除自动生成的「文本」首列前，先把第一个字段重命名为 `id`。飞书要求第一列必须存在。

### 表 2：`plans`（训练计划）

| 字段名 | 类型 |
| --- | --- |
| `name` | 文本（首列） |
| `user_id` | 文本 |
| `days_per_week` | 数字 |
| `goal_type` | 文本 |
| `is_active` | 文本（值为 `true`/`false`） |
| `data` | 文本（多行文本，存 JSON） |
| `created_at` | 数字 |

### 表 3：`workouts`（训练记录）

| 字段名 | 类型 |
| --- | --- |
| `log_date` | 文本（首列，格式 `YYYY-MM-DD`） |
| `user_id` | 文本 |
| `day_title` | 文本 |
| `sets` | 文本（多行文本，存 JSON） |
| `set_count` | 数字 |

### 表 4：`meals`（饮食记录）

| 字段名 | 类型 |
| --- | --- |
| `log_date` | 文本（首列） |
| `user_id` | 文本 |
| `meal_type` | 文本 |
| `calories` | 数字 |
| `protein` | 数字 |
| `carbs` | 数字 |
| `fat` | 数字 |
| `items` | 文本（多行文本，存 JSON） |
| `summary` | 文本 |

### 表 5：`weights`（体重记录）

| 字段名 | 类型 |
| --- | --- |
| `log_date` | 文本（首列） |
| `user_id` | 文本 |
| `weight` | 数字 |

> ⚠️ **关键提示**：
> - 飞书"文本"和"多行文本"是不同类型，**只用文本即可**（程序会把 JSON 当字符串存）
> - 字段名必须**完全一致**（区分大小写）
> - 每张表创建后，**记下它的 table_id**：在表格 URL 中 `?table=` 后面的 `tbl...` 那串

把 5 个 table_id 整理到记事本，类似：
```
users:    tblAAAAAA
plans:    tblBBBBBB
workouts: tblCCCCCC
meals:    tblDDDDDD
weights:  tblEEEEEE
```

---

## 第 3 步：创建飞书自建应用（5 分钟）

1. 打开 https://open.feishu.cn/app
2. 点 **创建企业自建应用** → 填名字 `FitTrack` → 保存
3. 进入应用，左侧点 **凭证与基础信息**
4. 复制 **App ID**（cli_xxx 开头）和 **App Secret**（mxxxx）

### 3.1 开通权限

1. 左侧 **权限管理** → 搜索 `bitable` → 勾选下面这些权限：
   - `bitable:app` 查看、评论、编辑和管理多维表格
2. 点右上角 **保存** / **申请发布**

### 3.2 发布版本

1. 左侧 **版本管理与发布** → 创建版本（版本号填 `1.0.0`） → **申请发布**
2. 个人版飞书：直接生效；企业版：等管理员审批

### 3.3 把多维表格添加协作者

⚠️ **这一步最容易漏，导致 API 返回 "no permission"**：

1. 回到第 1 步创建的多维表格
2. 右上角 **·· 更多** → **添加文档应用**（或者通过 ⚙️ 设置 → 添加协作者）
3. 搜索你刚创建的 `FitTrack` 应用 → 添加为 **可编辑** 权限

---

## 第 4 步：把代码推到 GitHub（5 分钟）

如果你之前已经做过这步，跳到第 5 步。

1. 注册 GitHub https://github.com/signup
2. 创建空仓库 `fittrack-feishu`（Public/Private 都行）
3. 在你电脑上：
   ```bash
   cd 路径/fittrack-feishu
   git init
   git add .
   git commit -m "first commit"
   git branch -M main
   git remote add origin https://github.com/<你的用户名>/fittrack-feishu.git
   git push -u origin main
   ```
   首次 push 需要 Personal Access Token（在 https://github.com/settings/tokens 创建，权限勾 `repo`）

---

## 第 5 步：部署到 Netlify（5 分钟）

1. 打开 https://app.netlify.com/signup → **用 GitHub 账号登录**
2. 点 **Add new site** → **Import an existing project** → 选 GitHub → 选刚才的 `fittrack-feishu` 仓库
3. 部署配置（应该自动识别）：
   - Build command：`npm run build`
   - Publish directory：`dist`
   - Functions directory：`netlify/functions`
4. **不要立即点 Deploy**，先点 **Add environment variables**，添加下列变量：

| 变量名 | 值 |
| --- | --- |
| `FEISHU_APP_ID` | 第 3 步复制的 App ID（`cli_...`） |
| `FEISHU_APP_SECRET` | 第 3 步复制的 App Secret |
| `FEISHU_APP_TOKEN` | 第 1 步 URL 里 `base/` 后面那串 |
| `FEISHU_TABLE_USERS` | 第 2 步 users 表的 `tbl...` |
| `FEISHU_TABLE_PLANS` | plans 表的 `tbl...` |
| `FEISHU_TABLE_WORKOUTS` | workouts 表的 `tbl...` |
| `FEISHU_TABLE_MEALS` | meals 表的 `tbl...` |
| `FEISHU_TABLE_WEIGHTS` | weights 表的 `tbl...` |
| `JWT_SECRET` | 一长串随机字符（自己乱敲 30+ 个） |
| `ANTHROPIC_API_KEY` | （可选）用于饮食图片识别。在 https://console.anthropic.com/ 申请 |

5. 点 **Deploy**，等 1-3 分钟

部署完成后，Netlify 会给你一个网址，类似 `https://fittrack-xxx.netlify.app`。

---

## 🎉 完成！

打开你的 Netlify 网址（电脑/手机都行）：

1. 注册一个账号（邮箱+密码）
2. 进入「我的」设置目标体重和锻炼部位
3. 点「计划」一键生成专属计划
4. 开始训练打卡 + 上传餐食照片

把网址发给朋友，他们也能各自注册使用。

**所有数据都同步到你的飞书多维表格里**——打开飞书 App，进入那个多维表格，能看到每个用户的训练、饮食、体重记录，直接看、改、做透视。

---

## 🛠️ 常见问题

### Q1：注册时报 "飞书鉴权失败" / "no permission"

**最常见原因**：第 3.3 步漏了——飞书自建应用没添加为多维表格的协作者。

**检查**：进入飞书多维表格 → ⚙️ 设置 → 协作者列表里要能看到你的 `FitTrack` 应用，且权限是"可编辑"。

### Q2：Netlify 部署失败 "Module not found bcryptjs"

**解决**：检查 `netlify.toml` 中 `external_node_modules = ["bcryptjs", "jsonwebtoken"]` 是否存在。这告诉 Netlify 不要把这些包打包进 Functions（Functions 容器会自己 install）。

### Q3：注册成功但登录显示 "邮箱或密码错误"

**原因**：可能是字段类型不对。检查 `users` 表的 `password_hash` 字段是不是"文本"类型，不是"多行文本"。

### Q4：生成训练计划报错 "filter 字段不支持"

**原因**：`is_active` 字段是数字而不是文本。飞书 filter API 要求文本类型才能 `is`/`isNot` 比较。

**解决**：把 `is_active` 改成文本类型，存 `'true'` / `'false'` 字符串（程序已经按这种方式写）。

### Q5：日历不显示训练记录

**检查**：`log_date` 字段必须是**文本**类型存 `YYYY-MM-DD` 字符串，不能用飞书的"日期"类型。

### Q6：怎么直接看 / 改数据

打开飞书多维表格，每个用户的所有记录都在里面，按 `user_id` 列筛选就能看到某人的全部数据。可以做透视图、看图表、也能直接修改数据。

### Q7：怎么备份

飞书多维表格 → ⚙️ → 导出为 Excel/CSV。

### Q8：免费额度够用吗

- **Netlify**：每月 100GB 流量、12.5 万次 Functions 调用、300 分钟构建时间。个人用 100 个朋友共用都用不完。
- **飞书**：个人版多维表格免费且无限制。
- **Anthropic API**：仅在上传饮食图片时才调用，每次约 $0.01。如果不放心可以在 https://console.anthropic.com/ 设月度上限。

---

## 后续维护

每次本地改了代码：

```bash
git add .
git commit -m "更新功能"
git push
```

Netlify 会自动检测到 push 并重新部署，1-2 分钟生效。

---

## 安全建议

1. `JWT_SECRET` 务必用长随机字符串
2. `FEISHU_APP_SECRET` 不要泄露（已在 `.gitignore` 中）
3. 飞书自建应用的权限**只授予 bitable**，不要给多余权限
4. 如不再使用，去飞书后台**停用**那个自建应用即可

---

祝部署顺利！遇到具体步骤卡住，把 Netlify Functions 日志（Site → Functions → 点函数名 → Logs）截图发出来，可以帮你定位。
