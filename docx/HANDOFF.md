# Mobile-E2 · 开发交接（HANDOFF）

> 日期：2026-12-13
> 交接状态：**前端 + Spring Boot 后端 + 服务器登录已实现；详情横向翻页；一键脚本已接入**
> 接手后先读：本文件 → `SPEC.md` → `DESIGN.md`
> 目标机器：已装 JDK 17 + MySQL 8；HBuilderX 可选

## 0. 一分钟结论

- 项目：《移动应用开发（AI 赋能版）》实验二，UniApp **只做 H5**。
- 已锁定：单人、**Spring Boot 3 + MySQL 8 内容服务**、服务器昵称登录、绿色主题、搜索独立页、详情横向翻页（左进右退）、我的页雷达图。
- 当前：`frontend/` 与 `server/` 均已实现；H5 构建产物已内嵌 `server/src/main/resources/static/`；已推 GitHub `Offblink/Mobile-E2`（main）。
- 双击项目根目录 `启动服务器.cmd`：检查 MySQL → Maven 打包 → 启动 Boot → 健康检查 → 自动打开 `http://127.0.0.1:8090/`。
- 后端端口 8090；API `/api/contents`、`/api/contents/search`、`/api/health`。
- 推荐排序、收藏、搜索历史、反馈仍在浏览器本地；昵称账号写入 MySQL `app_user`。

## 1. 当前状态

| 路径 | 状态 | 说明 |
|---|---|---|
| `Mobile-E2/docx/SPEC.md` | v1.3 | 产品、功能、数据、推荐、路由、验收；§0.1 为后端改造增量 |
| `Mobile-E2/docx/DESIGN.md` | v1.2 | UI/UX、tokens、组件、页面线框、动效 |
| `Mobile-E2/docx/HANDOFF.md` | 本文件 | 交接说明 |
| `Mobile-E2/frontend/` | 完成 | HBuilderX uni-app（Vue 3）H5 工程 |
| `Mobile-E2/server/` | 完成 | Spring Boot 3.3.5 + MyBatis-Plus 3.5.9 + MySQL 8 |
| `Mobile-E2/启动服务器.cmd` | 完成 | 一键启动后端并打开前端 |
| git 仓库 | 完成 | GitHub `Offblink/Mobile-E2` main；本地 main 跟踪 origin/main |

已完成：

- 需求整理：`../../实验二-要求整理.md`（在 `实验/2/` 根目录）。
- 实验二任务 1~5 的落点与页面已实现。
- 前端 H5、Spring Boot 后端、MySQL 播种、一键脚本均已联调。
- 设计决策见 §2；改之前先改 `SPEC.md` / `DESIGN.md`。

未完成：

- 实验报告、截图、AI 使用记录（按用户要求不写）。
- 推送远端仓库。

## 2. 已锁定决策（不要擅自改）

| 项 | 决定 |
|---|---|
| 分组 | 单人独立完成，任务 5 也不分组 |
| 运行端 | 只做 H5；Boot 托管，也支持 HBuilderX 运行 H5 |
| 后端 / API | **Spring Boot 3.3.5 + MyBatis-Plus 3.5.9 + MySQL 8**，端口 8090 |
| 数据源 | MySQL `mobile_e2.content`；首启由 `server/src/main/resources/seed/contents.json` 播种 |
| 推荐 | 前端本地计算；服务端只提供内容与搜索 |
| 反馈 | 本地 `m2_feedback_v1` |
| 主题色 | 松绿 `#2F6B4F`，按下 `#24543D`；**不用红色做主题色** |
| 封面 | 8 个枚举色块 + 标题；**无图片** |
| 标题 | ≤ 20 个汉字，卡片最多 2 行 |
| 搜索 | 独立页 `pages/search/search`；搜索历史**只在该页**，我的页不显示 |
| 相关推荐 | **做**；详情页 2~3 条；点击 `navigateTo` 入栈，返回逐层回退 |
| 我的页 | 统计两列（收藏 / 已减少推荐）+ 推荐覆盖雷达图；无搜索历史 |
| 我的收藏子页 | 「我的 → 统计收藏」打开 `pages/my-favorites/my-favorites`，带返回；收藏 tab 根页不带返回 |
| 雷达图 | 正八边形，8 个分类，4 圈；canvas 绘制 |
| 路由演示 | `pages/lab/routes` 仅课程任务 2 验收，非产品功能 |
| AI 工具 | omp |
| 创作者端 | 不做；内容全部预置 |
| 文档目录 | 就叫 `docx`，不要改成 `docs` |

改任何一条之前，先改 `SPEC.md` / `DESIGN.md`，并让用户确认。

## 3. 新机器环境

### 3.1 需要

- JDK 17（`JAVA_HOME` 指向 JDK 17）。
- MySQL 8（本机服务名 `MySQL80`，端口 3306）。
- 项目自带 Maven Wrapper（`server/mvnw.cmd`），不需要单独装 Maven。
- 浏览器（Chrome / Edge）。
- 可选：HBuilderX 3.9+，用于改前端源码后重新发行 H5。
- 可选：Git。

### 3.2 不需要

- Android SDK / Android Studio / 模拟器（本项目只做 H5）。
- Tomcat（Boot 内嵌 Tomcat 10）。
- Node / npm（一键脚本使用已内嵌的 H5 构建产物；只有重新构建 H5 才需要 HBuilderX）。

### 3.3 目录落点

```text
<桌面>\mobile\实验\2\Mobile-E2\
├─ docx\
├─ frontend\          HBuilderX uni-app（Vue 3）源码
├─ server\            Spring Boot 后端 + 内嵌 H5
└─ 启动服务器.cmd      双击启动
```

## 4. 目标目录

```text
Mobile-E2/
├─ docx/                      SPEC / DESIGN / HANDOFF
├─ 启动服务器.cmd             一键启动 Boot + 打开 H5
├─ frontend/                  uni-app H5 源码
│  ├─ pages/                  index / search / detail / favorites / my-favorites / mine / lab
│  ├─ components/             ContentCard / MasonryFeed / NotInterestedMask / SearchBar
│  │                          FavoritesView / CoverageRadar
│  │                          StateView / SkeletonCard / CoverageRadar
│  ├─ services/               content.js（列表/搜索/分页）· account.js（登录）
│  ├─ composables/            useFavorites.js（收藏 tab 与我的收藏子页共用）
│  ├─ utils/                  request / config / storage / recommend / colors / format / motion
│  └─ static/                 无 mock；静态资源为空
└─ server/
   ├─ pom.xml                 Spring Boot 3.3.5
   ├─ mvnw / mvnw.cmd          Maven Wrapper
   ├─ run.cmd                 启动 jar
   ├─ docs/schema.sql         MySQL 建库 / 建表参考
   ├─ src/main/java/com/offblink/mobilee2/
   │  ├─ content/             实体 / DTO / Mapper / Service / Controller / Seeder
   │  ├─ account/             AppUser / 登录 Controller / Service / Mapper
   │  ├─ config/WebConfig     CORS
   │  └─ system/HealthController
   └─ src/main/resources/
      ├─ application.yml      端口 8090、数据源
      ├─ application-local.yml.example
      ├─ seed/contents.json   32 条播种数据
      └─ static/              H5 构建产物（Boot 托管）
```

## 5. 开工与启动步骤

1. 读 `SPEC.md` §0.1 与 `DESIGN.md` 第 0~5 节。
2. 确认 MySQL 8 已启动（`MySQL80`，3306）。
3. 首次准备数据库：用 root 执行 `server/docs/schema.sql`，或在 MySQL 里建 `mobile_e2` 库与 `mobile_e2` 用户。
4. 复制 `server/src/main/resources/application-local.yml.example` 为 `application-local.yml`，填真实口令。
5. 双击 `启动服务器.cmd`，等脚本自动打开 `http://127.0.0.1:8090/`。
6. 首个验证：首页 10 条卡片；Network 里能看到 `GET /api/contents`。
7. 改前端源码：用 HBuilderX 打开 `frontend/` 运行 H5（API 会指向 8090）；
   要更新一键脚本托管页面时，发行 H5 并把 `unpackage/dist/build/h5/` 内容复制到 `server/src/main/resources/static/`。
8. 改后端源码：重启脚本（脚本每次会重新 `mvnw package`）。

第一个可验证点：**双击脚本后浏览器出现 10 条卡片，接口与页面都由 8090 提供。**

## 6. 实现顺序

| 阶段 | 内容 | 完成判据 |
|---|---|---|
| M0 | HBuilderX 项目、页面骨架、pages.json / manifest | H5 能打开空页 |
| M1 | `seed/contents.json` 32 条、MySQL 播种、`content.js`、`recommend.js` | `GET /api/contents` 返回 32 条 |
| M2 | 首页骨架、双列错位、ContentCard | 首屏 10 条、三比例错开 |
| M3 | 长按遮罩、反馈存储、排序变化 | 长按出遮罩；确认后卡片消失、刷新排序变化 |
| M4 | 详情、横向翻页、相关推荐链 | 详情左滑进 / 右滑出；相关推荐 A→B→C 逐层返回 |
| M5 | 搜索独立页、搜索历史 | 历史只在搜索页；结果/空态可用 |
| M6 | 收藏、我的、登录、雷达图 | 刷新不丢；雷达随反馈变化 |
| M7 | 错误态、响应式、路由演示、可访问性 | 验收清单全绿 |
| M8 | 截图、报告、AI 记录 | 提交包齐全 |

## 7. 页面与路由速查

| 页面 | 路径 | tab | 要点 |
|---|---|---|---|
| 首页 | `pages/index/index` | 是 | 推荐流；搜索框只是入口 |
| 搜索 | `pages/search/search` | 否 | 自动聚焦；历史；结果；`q` 可选 |
| 详情 | `pages/detail/detail` | 否 | `id`；收藏；不感兴趣；相关推荐 |
| 收藏 | `pages/favorites/favorites` | 是 | tab 根页；本地快照；无返回 |
| 我的收藏 | `pages/my-favorites/my-favorites` | 否 | 「我的 → 收藏」子页；带返回 |
| 我的 | `pages/mine/mine` | 是 | 登录、两列统计、雷达、设置 |
| 路由演示 | `pages/lab/routes` | 否 | 四种路由 API 验收，非产品 |

路由行为：

- 首页卡片 → 详情：`navigateTo`，详情整页左滑进入。
- 详情相关推荐 → 详情：`navigateTo`，同样左滑进入；返回右滑逐层回退。
- 首页搜索框 → 搜索页：`navigateTo`。
- 搜索 / 详情返回：`navigateBack`；栈底 `reLaunch` 首页。
- 我的统计收藏 → `pages/my-favorites/my-favorites`：`navigateTo`，左上角返回我的。
- 退出登录：`reLaunch` 首页。
- `redirectTo` 只在 `pages/lab/routes` 演示。

## 8. 数据与本地存储

### 8.1 内容对象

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

- `tags[0]` 必须是 8 个主分类之一：家居、穿搭、美食、旅行、阅读、数码、运动、手作。
- 每类 4 条，共 32 条。
- `publishedDaysAgo` 在加载时映射成 `publishedAt`。
- 颜色枚举：`INK / MOSS / CLAY / PLUM / TEAL / SAND / INDIGO / OLIVE`。
- 比例枚举：`PORTRAIT / SQUARE / TALL`。

### 8.2 本地存储键

| key | 类型 | 说明 |
|---|---|---|
| `m2_favorites_v1` | array | 收藏卡片快照 |
| `m2_search_history_v1` | array | 搜索历史，最多 8 条 |
| `m2_profile_v1` | object | 服务器返回的 `userId / nickname / token` |
| `m2_feedback_v1` | array | 不感兴趣的内容 id，去重 |
| `m2_rec_seed` | string | 推荐扰动种子，首次生成 |

账号在服务器 `app_user`；收藏、搜索历史、反馈、推荐种子仍在本机。

## 9. 推荐算法

### 9.1 首页排序

```text
freshness  = max(0, 28 - publishedDaysAgo)
negCount(t)= 已反馈内容中带标签 t 的条数
affinity(t)= -min(1.0, 0.25 * negCount(t))
tagPenalty = 10 * Σ affinity(t)
jitter     = (hash(m2_rec_seed + ":" + contentId) & 0x7fffffff) % 7
score      = baseScore + freshness + tagPenalty + jitter
```

排序 `score DESC, id ASC`；排除 `m2_feedback_v1` 中的 id。按页切片。

### 9.2 相关推荐

```text
pool   = 排除当前 id 与已反馈 id
shared = pool 中与当前内容共享至少一个标签的内容
ranked = 按上面同一套分数排序
不足 2 条时用全局最高分补足，最多 3 条
```

- 只用于详情页，不写回首页排序。
- 点击 `navigateTo` 入栈；返回逐层回退。

### 9.3 雷达图

- 8 轴 = 8 个主分类；轴值 = 当前可推荐内容按主分类计数；轴最大 4。
- 不显示可见摘要/说明；卡片 `aria-label` 含覆盖数。
- 页面 `onShow` 重算；canvas 未就绪时 `setTimeout(0)` 重绘。
- 全 0：中心「暂无推荐」。

## 10. 关键交互

### 10.1 长按遮罩

- 500ms 触发，移动超过 10px 取消。
- **不要用 `@longpress`**（UniApp 内置约 350ms，不可调）。
- 用 `touchstart` 起定时器、`touchmove` 判位移、`touchend` 清理。
- 长按收尾的 click 用 `suppressClick` 吞掉，否则误跳详情。
- 遮罩只覆盖当前卡片：`backdrop-filter: blur(12px) saturate(.9)` + `rgba(24,21,18,.48)`。
- 不支持 `backdrop-filter` 时回退纯色雨幕。

### 10.2 详情横向翻页

- 详情是一个 `position: fixed; inset: 0` 的整页面板，顶栏 / 滚动正文 / 操作栏一起平移。
- 进入：初帧 `translateX(100%)`，下一帧 `translateX(0)`，280ms，不回弹。
- 返回：`translateX(0) → 100%`，240ms 后 `navigateBack()`。
- 正文在面板内部滚动；不量卡片矩形、不写 `m2_zoom_src`。
- 相关推荐、搜索结果、收藏页进入详情都使用同一套翻页。
- `prefers-reduced-motion` 时直接显示 / 返回。

### 10.3 搜索页

- 首页搜索框只是入口，不在首页弹键盘。
- 搜索页自动聚焦；回车写入历史并搜索。
- 初始态只显示历史；结果态显示「找到 N 条」+ 双列卡片。
- 历史最多 8 条、去重、新的在前；「清空」二次确认。
- 我的页**没有**搜索历史区块。

### 10.4 相关推荐链

- A → B → C 用 `navigateTo`，页面栈逐层增长。
- 返回 C → B → A → 首页。
- 32 条内容最多 32 层；演示走 3~5 层。
- 不要改用 `redirectTo`，会丢逐层返回。

## 11. 视觉要点

- 主题松绿 `#2F6B4F`；危险操作才用语义红 `#A33A2E`。
- 纸底 `#FBF7EF`，墨色 `#211C14`，发丝线 `rgba(33,28,20,.10)`。
- 卡片：341rpx 列宽，20rpx 列间距；封面三种高度 455 / 341 / 426rpx；页脚 72rpx。
- 卡片零阴影；只有底部面板有阴影。
- 全站只有长按遮罩使用 blur；导航、tabBar、卡片都实心。
- 参考 `Offblink/Mobile-Design`：横向翻页、500ms 长按、暖纸 / 墨色、动效双轨；不要引入它的静态库。

## 12. 验收与报告

### 12.1 功能验收

- 首屏 10 条，滚动到 32 条不重复。
- 下拉刷新、触底加载、到底文案。
- 长按遮罩、取消、确认后卡片消失、排序变化。
- 详情参数、收藏、进入左滑、返回右滑。
- 相关推荐 2~3 条，A→B→C 逐层返回。
- 搜索页历史 / 结果 / 空态；我的页无历史。
- 收藏 / 登录 / 反馈刷新不丢；收藏 tab 无返回，我的收藏子页有返回。
- 雷达图 8 轴、4 圈；反馈后变化。
- 路由演示四种 API。
- 停止后端时错误态，重启后可「重新加载」。
- 375 / 390 / 430 / 768 / 1440 无横向滚动。
- 控制台有 `[lifecycle]` 日志。

### 12.2 报告截图

按 `SPEC.md` §9.2 的 S01~S16 拍；重点：

- HBuilderX 目录与配置。
- 首页双列。
- 长按遮罩。
- 反馈前后排序对比。
- 详情 + 相关推荐。
- 相关推荐链 A→B→C 与逐层返回。
- 搜索页历史 / 结果 / 空态。
- 我的页雷达图（反馈前后）。
- Network 面板请求 `/api/contents`（由 Boot 托管时同源）。
- 桌面宽度居中。

### 12.3 报告要求

- 六部分：基础信息、目的与任务、过程与代码注释、错误与改正、总结、AI 使用记录。
- 错误至少 2 个真实案例：现象 / 排查 / 解决 / 结果。
- AI 记录用 omp：场景、提示词要点、AI 产出、人工修正。
- 原生 vs 跨端对比 ≥300 字。
- 后端已实现（Spring Boot + MySQL），不再是裁剪项；仍只做 H5，报告里说明双端截图按用户决定裁剪。

## 13. 坑与禁忌

### 13.1 实现坑

- `rpx` 在桌面会放大：必须配 `rpxCalcBaseDeviceWidth: 480`。
- 后端未启动时 `uni.request` 会 fail；页面显示「内容走丢了」，不要把它当成 mock 路径问题。
- 数据库口令只在 `application-local.yml`；不要把它写进 `application.yml` 或文档。
- canvas 首次进入可能未就绪：`onShow` + `setTimeout(0)` 重绘。
- `backdrop-filter` 旧浏览器不支持：纯色回退。
- 长按与滚动冲突：移动 10px 必须清定时器。
- 相关推荐链过深：32 层可接受；要限制就在第 10 层提示。
- 搜索历史只放搜索页；不要又加回我的页。
- 相关推荐用 `navigateTo`，不要用 `redirectTo`。

### 13.2 不要做

- 不要再退回本地 mock；后端已经是 Spring Boot + MySQL。
- 不要把 `application-local.yml` 提交进仓库。
- 不要用红色做主题色。
- 不要加图片、图库、CDN 字体。
- 不要加创作者端、评论、私信、关注。
- 不要在我的页放搜索历史。
- 不要在相关推荐里做长按遮罩。
- 不要用 `@longpress` 代替 500ms 定时器。
- 不要把 `docx` 改成 `docs`。

## 14. 待确认 / 可调整

- HBuilderX 项目名、`appid`、应用标题：默认 `Mobile-E2`，可按老师要求改。
- 报告中的姓名 / 班级 / 学号 / 实验时间：接手人填写。
- `pages/lab/routes` 是否在最终演示版本隐藏：报告截图后可从「我的 → 实验信息」移除。
- 32 条标题与正文可按风格微调，但必须保持每类 4 条、标题 ≤20 字、颜色 / 比例枚举不变。
- 雷达图轴最大值当前固定 4；若内容改成每类 5 条，同步改轴上限。

## 15. 接手后的第一个验证

按顺序做，任一步失败就停在那一步排查：

1. 双击 `启动服务器.cmd`，浏览器自动打开且首页出现 10 条卡片。
2. 滚动到底，累计 32 条且无重复。
3. 长按一张卡片 500ms，出现遮罩；取消可关闭。
4. 确认「不再推荐」，卡片消失；刷新后同类排序下降。
5. 点首页卡片进详情，返回能缩回原卡片。
6. 详情点相关推荐进 B，再进 C；返回 C→B→A→首页。
7. 搜索页有历史；搜索「收纳」有结果；我的页没有搜索历史。
8. 我的页雷达图 8 轴；反馈后对应轴收缩。
9. 路由演示页四种 API 都能触发。
10. 停掉后端（关闭服务器窗口），首页显示错误态；重启后「重新加载」恢复。

## 16. 交接完成判据

- 双击 `启动服务器.cmd` 能在新机器启动 Boot 并打开 H5（需 JDK 17、MySQL 8、数据库已初始化）。
- `docx/` 三份文档随项目一起拷走。
- 第一个验证的 10 步全过。
- 报告截图按 `SPEC.md` §9.2 能拍齐。
- Git 每任务至少一次有效提交（若使用 Git）。

---

需要改设计时，先改 `SPEC.md` 与 `DESIGN.md`，再改代码；不要只改代码让文档漂移。
