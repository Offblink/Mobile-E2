# Mobile-E2

> 一个只运行 H5 的内容发现应用：UniApp（Vue 3）前端 + Spring Boot 3 / MySQL 后端。
>
> A UniApp H5 content discovery app with a Spring Boot 3 + MySQL backend.

## 它解决什么

把 32 条预置内容做成一个可浏览、可反馈的发现流：双列错位卡片、详情横向翻页、搜索、收藏、推荐覆盖雷达图。后端负责内容与昵称登录，H5 构建产物直接由 Spring Boot 托管，浏览器只需要打开一个地址。

- **前端**：卡片流、长按 500ms 不感兴趣、标签降权、详情/搜索/收藏/我的、推荐覆盖雷达图。
- **后端**：内容列表与搜索、昵称登录、MySQL 持久化、H5 静态托管。
- **本地**：收藏、反馈、搜索历史、推荐种子放在浏览器 `localStorage`；账号在 MySQL `app_user`。

## 功能

| 页面 | 能力 |
|---|---|
| 发现 | 32 条内容、双列错位、下拉刷新、触底分页、长按遮罩、不再推荐 |
| 详情 | 整页左滑进入 / 右滑返回、收藏、不感兴趣、相关推荐链 |
| 搜索 | 独立搜索页、服务端搜索、搜索历史、空态与失败重试 |
| 收藏 | tab 根页无返回；从「我的 → 收藏」进入子页，带返回 |
| 我的 | 昵称登录、收藏/已减少推荐统计、八边形推荐覆盖雷达图、清缓存 |
| 路由演示 | `pages/lab/routes`，用于课程任务 2 的四种路由 API 验收 |

## 技术栈

| 层 | 选型 |
|---|---|
| 前端 | UniApp、Vue 3 `<script setup>`、H5、rpx |
| 后端 | Spring Boot 3.3.5、MyBatis-Plus 3.5.9、内嵌 Tomcat |
| 数据库 | MySQL 8（`mobile_e2`） |
| 构建 | HBuilderX（H5）/ Maven Wrapper（后端） |
| 部署 | Spring Boot 同时托管 `/api/*` 与 `static/` 下的 H5 |

```mermaid
flowchart LR
  H5["uni-app H5<br/>Vue 3"] -->|"GET /api/contents<br/>POST /api/login"| Boot["Spring Boot 3.3<br/>:8090"]
  Boot --> DB[("MySQL 8<br/>mobile_e2")]
  Boot --> Static["static/<br/>内嵌 H5"]
  H5 -. "收藏 / 反馈 / 搜索历史" .-> Local[("localStorage")]
```

## 快速开始

### 0. 环境

- JDK 17（`JAVA_HOME` 指向 JDK 17）
- MySQL 8（默认 `127.0.0.1:3306`）
- Windows 下可直接双击脚本；其他系统用下面的手动命令
- 可选：HBuilderX 3.9+，只在修改前端源码时需要

### 1. 初始化数据库

用 MySQL root 执行：

```bash
mysql -uroot -p < server/docs/schema.sql
```

`server/docs/schema.sql` 会创建 `mobile_e2` 库、`mobile_e2` 用户和 `content` / `app_user` 表。把脚本里的 `CHANGE_ME` 换成你的口令。

### 2. 配置本机口令

```bash
# macOS / Linux / Git Bash
cp server/src/main/resources/application-local.yml.example \
   server/src/main/resources/application-local.yml
```

```bat
:: Windows cmd
copy server\src\main\resources\application-local.yml.example server\src\main\resources\application-local.yml
```

编辑 `application-local.yml`，把 `password` 改成上一步的口令。该文件已被 `.gitignore` 忽略，不会进仓库。

### 3. 一键启动

双击项目根目录的 `启动服务器.cmd`：

1. 检查 8090 是否已有服务；
2. 检查 MySQL 3306；
3. `mvnw.cmd -DskipTests package`；
4. 启动 `server/target/mobile-e2-server-1.0.0.jar`；
5. 轮询 `/api/health`；
6. 自动打开 <http://127.0.0.1:8090/>。

也可以手动启动（Windows 用 `mvnw.cmd`，macOS / Linux 用 `./mvnw`）：

```bash
cd server
mvnw.cmd spring-boot:run
```

或：

```bash
cd server
mvnw.cmd -DskipTests package
java -jar target/mobile-e2-server-1.0.0.jar
```

### 4. 用 HBuilderX 开发前端

用 HBuilderX 打开 `frontend/`，运行到浏览器（H5）。前端会自动选择接口地址：

- 由 Boot 托管（端口 8090）→ 同源 `/api`；
- HBuilderX 开发服务器（如 8080）→ `http://<host>:8090/api`，后端已开 CORS。

## API

| 方法 | 路径 | 说明 |
|---|---|---|
| GET | `/api/health` | 健康检查 |
| GET | `/api/contents` | 32 条内容，按 id 升序 |
| GET | `/api/contents/search?q=收纳` | 标题 / 正文 / 标签包含匹配 |
| POST | `/api/login` | `{ "nickname": "阿岚" }`，写入/复用 `app_user`，返回 `userId / nickname / token` |

内容字段与前端约定一致：

```json
{
  "id": 1,
  "title": "小户型收纳的五个隐藏角落",
  "colorKey": "INK",
  "ratio": "PORTRAIT",
  "tags": ["家居", "收纳"],
  "authorName": "阿岚",
  "likeCount": 512,
  "baseScore": 72,
  "publishedDaysAgo": 1,
  "body": "第一段…\n第二段…\n第三段…"
}
```

## 目录

```text
Mobile-E2/
├─ 启动服务器.cmd              一键启动 Boot + 打开 H5
├─ frontend/                   uni-app H5 源码
│  ├─ pages/                   index / search / detail / favorites / my-favorites / mine / lab
│  ├─ components/              ContentCard / MasonryFeed / NotInterestedMask / SearchBar
│  │                           StateView / SkeletonCard / CoverageRadar / FavoritesView
│  ├─ composables/             useFavorites.js
│  ├─ services/                content.js / account.js
│  ├─ utils/                   request / config / storage / recommend / colors / format / motion
│  └─ static/                  HBuilderX 静态目录
├─ server/                     Spring Boot 后端
│  ├─ src/main/java/…          content / account / config / system
│  ├─ src/main/resources/
│  │  ├─ seed/contents.json    32 条播种数据
│  │  ├─ application.yml       端口 8090、数据源
│  │  └─ static/               内嵌 H5 构建产物
│  ├─ docs/schema.sql          MySQL 建库/建表参考
│  └─ README.md                后端运行与接口细节
└─ docx/                       SPEC.md / DESIGN.md / HANDOFF.md
```

## 数据与状态

| 位置 | 内容 |
|---|---|
| MySQL `content` | 32 条内容；首次启动由 `seed/contents.json` 播种，已有数据则跳过 |
| MySQL `app_user` | 昵称账号；同一昵称复用同一条记录，登录刷新 token |
| `localStorage` | `m2_favorites_v1`、`m2_search_history_v1`、`m2_profile_v1`、`m2_feedback_v1`、`m2_rec_seed` |

推荐排序、相关推荐、收藏、反馈、搜索历史都在前端完成；服务端只负责内容和账号。登录目前是**昵称账号**，没有密码，也没有第三方登录。

## 重新构建 H5

`server/src/main/resources/static/` 是已内嵌的 H5 构建产物。修改 `frontend/` 后：

1. HBuilderX 发行 → 网站-H5 手机版；
2. 清空 `server/src/main/resources/static/`；
3. 把 `frontend/unpackage/dist/build/h5/` 下的内容复制进去；
4. 重新运行 `启动服务器.cmd`（会自动重新打包 jar）。

## 已验证

2026-12-13 本机实测：

- `GET /api/contents` 返回 32 条；`GET /api/contents/search?q=收纳` 返回 1 条。
- 同一昵称重复 `POST /api/login` 复用同一 `userId`，刷新 token。
- 浏览器 375 / 1440 宽无横向滚动；1440 下内容 480px 居中。
- 详情进入 `translateX(100%) → 0`（280ms），返回 `0 → 100%`（240ms）。
- 收藏 tab 无返回；从「我的 → 收藏」进入的子页有返回，返回后回到我的。
- 登录遮罩 `z-index: 1200`，高于 H5 原生 tabBar 的 998，按钮不被遮挡。

## 已知边界

- 只做 H5，不含小程序 / App 端。
- 登录没有密码 / 注册，只按昵称创建账号；没有权限体系。
- 无云端；数据库和 Boot 都运行在本机。
- 浏览器自带返回不会播放页面翻页动画。
- 一键脚本是 Windows `.cmd`；其他系统按上面的手动命令运行。

## 文档与许可

- 产品/功能规格：`docx/SPEC.md`
- UI/UX：`docx/DESIGN.md`
- 开发交接：`docx/HANDOFF.md`
- 后端细节：`server/README.md`

MIT License，见 `LICENSE`。
