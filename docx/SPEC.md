# Mobile-E2 · 产品与技术规格（SPEC）

> 版本 v1.4 · 2026-12-13
> 关联：`DESIGN.md`（UI/UX 设计）、`../../实验二-要求整理.md`（课程要求）
> v1.4 变更：详情改为整页横向翻页（左进右退），移除缩放转场；「我的 → 收藏」独立成带返回的子页；昵称登录走 Spring Boot / MySQL，UI 只显示「已登录」；移除收藏副标题与雷达摘要/说明文字。
> v1.3 变更（用户口径）：新增 Spring Boot 3 + MySQL 8 内容服务，H5 由 Boot 托管；双击 `启动服务器.cmd` 自动启动并打开前端。
> v1.2 变更：恢复详情页「相关推荐」，点击用 `navigateTo` 入栈、返回逐层回退；搜索独立成页，历史只在该页。
> v1.1 变更：主题色改绿；删除后端 API 与 MySQL，改本地 mock 数据；我的页新增推荐覆盖雷达图；新增课程路由演示页。

## 0. 摘要

Mobile-E2 是一个**只运行 H5 端**的 UniApp 内容发现应用。全部内容存放在 MySQL，由 Spring Boot 提供 `/api/contents`；H5 构建产物由同一个 Boot 进程托管。用户以**双列错位卡片流**浏览，每张卡片是**枚举色块 + 标题**，长按 500ms 出现 blur 遮罩，选择「不再推荐」后卡片移除、相关标签降权，后续排序随之变化。

不做创作者端、不做真实账号、不做图片上传；内容服务由本机 Spring Boot + MySQL 提供。

### 0.1 v1.3 后端改造（本节优先于下文旧描述）

- 后端：Spring Boot 3.3.5 + MyBatis-Plus 3.5.9 + MySQL 8，端口 `8090`。
- 数据：MySQL `mobile_e2.content`；首次启动由 `server/src/main/resources/seed/contents.json` 播种 32 条。
- 接口：`GET /api/contents`、`GET /api/contents/search?q=`、`POST /api/login`、`GET /api/health`。
- 账号：昵称登录写入 MySQL `app_user`，返回 `userId / nickname / token`；前端只保存登录态。
- H5：构建产物内嵌 `server/src/main/resources/static/`，由 Boot 在 `/` 托管；同源时 `API_BASE=/api`，HBuilderX 开发端口用 `http://<host>:8090/api`。
- 一键启动：双击 `启动服务器.cmd` → 检查 MySQL → Maven 打包 → 启动 Boot → 健康检查 → 打开 `http://127.0.0.1:8090/`。
- 仍保持本地：推荐排序、收藏、搜索历史、昵称登录、不感兴趣反馈（没有多用户账号）。
- 真实数据库口令只在 `server/src/main/resources/application-local.yml`（gitignore）。

## 1. 产品定义

### 1.1 一句话

> 一个只有 H5 的小红书式内容发现页：本地预置内容 + 本地标签反馈推荐 + 双列错位色块卡片 + 推荐覆盖雷达图。

### 1.2 已确认的设计约束

| 约束 | 决定 | 来源 |
|---|---|---|
| 分组 | **单人独立完成** | 划线 1「改为都一个人」 |
| 运行端 | **只做 H5**；Boot 直接托管，也支持 HBuilderX 运行 H5 | 划线 7「只运行到 h5 即可」 |
| 后端 / API | **做**：Spring Boot 3.3.5 + MyBatis-Plus 3.5.9 + MySQL 8，端口 8090 | 本轮指令 |
| 数据源 | MySQL `mobile_e2.content`，首次启动由服务端 `seed/contents.json` 播种 | 本轮指令 |
| 推荐计算 | **前端本地计算**，不依赖服务端 | 本轮指令 |
| 反馈存储 | 本地 `m2_feedback_v1` | 本轮指令 |
| 主题色 | **绿色**（松绿 `#2F6B4F`），不用红色 | 本轮指令 |
| 封面 | **枚举色块 + 标题模块**，无图片 | 划线 8 + 问答 |
| 标题长度 | **≤ 20 个汉字**，卡片最多 2 行 | 问答确认 |
| 推荐信号 | **标签权重 + 「不再推荐」负反馈** | 问答确认 |
| 相关推荐 | **做（详情页 2~3 条）**；点击 `navigateTo` 入栈，返回逐层回退 | 本轮指令 |
| AI 工具 | **omp** | 划线 2「改为 Omp」 |
| 创作者端 | 不开发；内容全部预置 | 划线 8④ |

### 1.3 非目标

- 不做多用户账号、内容管理后台、评论 / 私信 / 关注；不做小程序 / App 端。
- 不做密码 / 注册体系；昵称登录由 Spring Boot 记录到 `app_user`。
- 不做评论、私信、关注、发布、上传。
- 不做小程序 / App 端，不做原生插件。
- 不做机器学习推荐，只做可解释的加权排序。
- 不做管理后台；内容维护直接改 `contents.json`。
- 不做多语言、深色模式（V1 只做浅色）。

### 1.4 成功标准

1. H5 启动后，首屏 3 秒内通过 `/api/contents` 出现卡片流。
2. 32 条预置内容可按 10 条/页滚动加载，不重复、不丢卡片。
3. 长按任意卡片出现 blur 遮罩；确认「不再推荐」后卡片移除，刷新后同类标签内容排序下降。
4. 收藏、登录昵称、搜索历史、反馈记录在刷新 / 重启浏览器后仍在。
5. 我的页雷达图能反映当前 8 个分类的可推荐数量；反馈后图形变化。
6. 详情页有 2~3 条相关推荐；A → B → C 连续下钻后，返回依次 C → B → A → 首页。
7. 指导书任务 1~5 的每一条要求都有可演示入口与截图证据（见 §9）。

## 2. 信息架构与路由

### 2.1 页面地图

```text
Mobile-E2 (H5)
├─ 首页 /pages/index/index            [tab]
│   ├─ 搜索入口 ──navigateTo──> /pages/search/search
│   └─ 详情 /pages/detail/detail?id=<id>
├─ 收藏 /pages/favorites/favorites    [tab]
│   └─ 详情
├─ 我的 /pages/mine/mine              [tab]
│   ├─ 登录弹层（同页，无路由）
│   ├─ 推荐覆盖雷达图（同页）
│   ├─ 路由演示 /pages/lab/routes      [课程验收，非产品功能]
│   └─ 退出登录 ──reLaunch──> 首页
└─ 搜索 /pages/search/search          [独立页，非 tab]
    ├─ 搜索历史（仅此页展示）
    └─ 搜索结果 ──navigateTo──> 详情
```

> 详情页可由首页、搜索页、收藏页进入；详情页的「相关推荐」用 `navigateTo` 继续入栈，返回逐层回退（C → B → A → 首页）。

### 2.2 路由表

| 页面 | 路径 | tabBar | 入参 | 用途 |
|---|---|---|---|---|
| 首页 | `pages/index/index` | 是 | 无 | 推荐流；搜索入口 |
| 搜索 | `pages/search/search` | 否 | `q`（可选） | 搜索输入、历史、结果 |
| 详情 | `pages/detail/detail` | 否 | `id` | 正文、收藏、不感兴趣、相关推荐 |
| 收藏 | `pages/favorites/favorites` | 是 | 无 | 收藏 tab 根页；无返回 |
| 我的收藏 | `pages/my-favorites/my-favorites` | 否 | 无 | 「我的 → 收藏」子页；带返回 |
| 我的 | `pages/mine/mine` | 是 | 无 | 登录态、统计、雷达图、设置 |
| 路由演示 | `pages/lab/routes` | 否 | `from` | 任务 2 四种路由 API 验收 |

### 2.3 四种路由 API 的落点（任务 2 验收）

| API | 落点 | 现象 |
|---|---|---|
| `navigateTo` | 首页搜索框 → 搜索页；首页卡片 → 详情；搜索结果 → 详情；**详情相关推荐 → 新详情（逐层入栈）**；我的 → 路由演示 | 可返回，上一页保留 |
| `redirectTo` | 路由演示页 → 自身 `?from=redirect` | 当前页被替换，返回栈不增加 |
| `switchTab` | 底部 tabBar 三页互跳 | 只能跳 tab 页，无返回栈 |
| `reLaunch` | 我的「退出登录」→ 首页；详情无栈 → 首页 | 关闭所有页面后打开首页 |
| `navigateBack` | 详情 / 搜索页左上角返回；**相关推荐链逐层回退** | 回到上一页原位置 |

> 路由演示页是**课程任务 2 的验收入口**，不是产品功能；入口放在「我的 → 实验信息」，报告截图后可从产品 UI 移除。

### 2.4 指导书任务映射

| 指导书任务 | 本产品落点 | 验收证据 |
|---|---|---|
| 任务 1 环境与项目基础 | HBuilderX 打开 `frontend/`，`pages.json` / `manifest.json` / 目录结构 | 项目结构截图、H5 运行截图、标题配置生效 |
| 任务 2 页面与路由 | 五页（首页 / 搜索 / 详情 / 收藏 / 我的）+ tabBar；四种路由 API；详情相关推荐链入栈与逐层返回；`onLoad` 收参；EventChannel；生命周期日志 | 路由操作录屏、控制台 `[lifecycle]` 日志截图 |
| 任务 3 组件与 Flex | 三段式布局、卡片组件、`scroll-view` 标签条、rpx、条件编译 | 375 / 430 / 桌面宽度截图；`#ifdef H5` 代码截图 |
| 任务 4 存储与网络 | `m2_*` 本地存储；`utils/request.js` 调 Boot API；下拉刷新 + 触底分页；断网 / 超时兜底 | 存储键截图、Network 面板、异常态截图 |
| 任务 5 综合项目 | 卡片流 / 详情 / 收藏 / 我的；本地推荐；长按不感兴趣；推荐覆盖雷达图；H5 验收；原生 vs 跨端对比 | 全流程录屏、推荐前后排序对比、雷达图前后对比、≥300 字总结 |

## 3. 功能规格

### 3.1 首页 Feed

#### FR-01 首屏加载

- 进入首页，立即渲染 **6 张骨架卡**（左 3 右 3，高度按三种比例交错）。
- 同时调用 `loadContents()`（内部 `uni.request` GET `/api/contents`），再用本地反馈计算排序。
- 成功：替换骨架，按错位算法分配到左右两列。
- 失败：显示错误态（§3.5），保留「重新加载」。

#### FR-02 双列错位（Masonry）

- 两列独立容器，列宽 `(容器宽 - 左右内边距 - 列间距) / 2`。
- 卡片高度由**封面比例**决定，不由标题字数决定：

| 比例枚举 | 含义 | 高度公式 |
|---|---|---|
| `PORTRAIT` | 3:4 | `宽 × 4 / 3` |
| `SQUARE` | 1:1 | `宽` |
| `TALL` | 4:5 | `宽 × 5 / 4` |

- 追加规则：新卡片进入当前**累计高度较小**的一列；相等时进左列。
- 卡片总高 = 封面高 + 固定页脚高（72rpx），高度可精确预估，不需要渲染后测量。
- 追加时只向左右数组 push，不重排已有卡片。
- H5 resize：清空两列，按当前宽度重新分配。

```text
distribute(items):
  left = []; right = []; lh = 0; rh = 0
  for item in items:
    h = coverHeight(item.ratio) + FOOTER_H
    if lh <= rh: left.push(item); lh += h + GAP
    else:       right.push(item); rh += h + GAP
```

#### FR-03 下拉刷新

- `pages.json` 开启 `enablePullDownRefresh`。
- 下拉触发：`page = 1`，清空左右列与去重集合，重新请求 / 重新排序。
- 完成调用 `uni.stopPullDownRefresh()`；失败也调用，并显示错误态。

#### FR-04 触底加载

- `onReachBottom` 触发，距底 80rpx。
- 条件：`hasMore && !loading`。
- 本地数据按排序结果切片，`page` 递增；footer 显示「加载中…」/「已经到底啦」。
- 客户端按 `id` 去重，防止重排造成重复。

#### FR-05 卡片点击与横向翻页

- 点击卡片直接 `uni.navigateTo({ url: '/pages/detail/detail?id=' + id })`，不量源矩形、不写 storage。
- 详情页是 `position: fixed; inset: 0` 的整页面板：
  - 初帧 `translateX(100%)`（在屏幕右侧）；
  - 下一帧切到 `translateX(0)`，280ms `cubic-bezier(.4,0,.2,1)`，即**左滑进入**；
  - 顶部栏、正文滚动区、底部操作栏一起平移。
- 返回：面板 `translateX(0) → 100%`，240ms 后 `navigateBack()`，即**右滑返回**。
- `prefers-reduced-motion: reduce`：跳过动画，直接显示 / 返回。
- 刚触发过长按则忽略本次 click（`suppressClick` 布尔标记，由 click 处理器消费）。

#### FR-06 长按遮罩

- 长按 **500ms** 触发（对齐 Mobile-Design 的 `HOLD_MS = 500`）；移动超过 **10px** 立即作废——那是滚动。
- 实现：不用 `@longpress`（UniApp 内置约 350ms，不可调）；用 `@touchstart` 起 500ms 定时器、`@touchmove` 超 10px 清除、`@touchend` 清除并置 `suppressClick`。
- 遮罩只覆盖**当前卡片**：
  - `backdrop-filter: blur(12px) saturate(0.9)`；
  - 叠加 `rgba(24,21,18,0.48)` 雨幕；
  - 圆角继承卡片 `24rpx`。
- 内容：说明「不再推荐这张卡片？」、副文案「将减少「<主标签>」相关内容」、主按钮「不再推荐」、次按钮「取消」。
- 点卡片其他区域 / 「取消」关闭。

#### FR-07 确认不感兴趣

1. 点「不再推荐」→ 按钮 loading，禁止重复点击。
2. 乐观更新：遮罩淡出，卡片 200ms 退出后从数组移除。
3. 把 `contentId` 写入 `m2_feedback_v1`（去重）。
4. 成功：Toast「已减少「<主标签>」类推荐」。
5. 失败（本地写失败）：卡片插回原列原位置，Toast「操作失败，请重试」。
6. 反馈记录是本地数组，重复写入按 id 去重。

#### FR-08 搜索入口与搜索页

- 首页顶部搜索框是**入口**，不是输入框：点击 `uni.navigateTo({ url: '/pages/search/search' })`。
- 搜索独立成页 `pages/search/search`，非 tabBar；页面结构：
  - 顶部：返回、搜索输入（自动聚焦）、「取消」/「×」；
  - 初始态：搜索历史（最多 8 个 chip）+「清空」；无历史显示「还没有搜索记录」；
  - 结果态：「找到 N 条」+ 双列错位卡片 + 触底分页；
  - 空结果：「没有找到相关内容 / 换个关键词试试」；
  - 错误：「搜索失败」+「重试」。
- 输入 `confirm-type="search"`，回车触发：
  1. `trim()`；空串不搜索；
  2. 写入 `m2_search_history_v1`（去重、新的在前、最多 8 条）；
  3. 本地 `search(contents, q)` 匹配标题、正文、标签；
  4. 结果分页同首页；`onReachBottom` 追加；下拉刷新重跑当前查询。
- 点历史 chip：填入输入框并立即搜索。
- 若带 `q` 入参进入搜索页：自动填入并执行一次搜索（历史 chip 也可用这种方式打开）。
- 「清空」：二次确认后删除 `m2_search_history_v1`。
- 清空输入 / 点「×」：回到历史态，不退出页面。
- 返回：`navigateBack()`；若页面栈只有 1 层，`reLaunch` 首页。
- **搜索历史只在搜索页展示，不在我的页出现。**

#### FR-09 首页状态

| 状态 | 触发 | 表现 |
|---|---|---|
| 骨架屏 | 首屏 / 刷新中 | 6 张 shimmer 卡 |
| 正常 | 有数据 | 双列错位卡片 |
| 加载更多 | 触底 | 底部「加载中…」 |
| 到底 | `hasMore=false` | 底部「已经到底啦」 |
| 空 | 全部反馈完 | 图标 + 文案 + 操作按钮 |
| 错误 | 后端不可用 / 非 2xx | 「内容走丢了」+ 原因 + 「重新加载」 |

### 3.2 详情页

#### FR-10 加载详情

- `onLoad(options)` 读取 `id`；无 id / 非法 → 错误态。
- 从已加载的本地内容中 `findById`；找不到显示「内容不存在」+「回首页」（`reLaunch`）。
- 读取本地收藏，决定按钮「收藏 / 已收藏」。

#### FR-11 收藏 / 取消收藏

- 只存本地，key `m2_favorites_v1`，元素是卡片快照：

```json
{
  "id": 12,
  "title": "雨天在家煮一锅味噌汤",
  "colorKey": "INK",
  "ratio": "PORTRAIT",
  "tags": ["美食", "汤"],
  "authorName": "山与",
  "likeCount": 52,
  "savedAt": 1765580000000
}
```

- 点击切换；Toast「已收藏 / 已取消收藏」。
- 通过 EventChannel 通知首页更新对应卡片的收藏态。

#### FR-12 相关推荐

- 详情页正文与标签下方展示「相关推荐」2~3 条；没有结果时整个区块不显示。
- 数据由 `related(currentId, contents, feedbackIds, seed, 3)` 计算：
  - 排除当前内容与 `m2_feedback_v1` 中的内容；
  - 优先与当前内容共享至少一个标签；
  - 使用 §4 同一套分数排序（热度 + 新鲜度 + 标签负反馈 + 稳定扰动）；
  - 共享标签不足 2 条时，用全局最高分补足，最多 3 条。
- 每条是紧凑行：96rpx 色块 + 标题（1 行）+ 主标签；点击 `uni.navigateTo({ url: '/pages/detail/detail?id=' + id })`，同样左滑进入。
- **用 `navigateTo` 入栈，不用 `redirectTo`**：A → B → C 后返回是 C → B → A → 首页。
- 相关推荐里不做长按遮罩；不感兴趣只在首页卡片与当前详情操作。
- 相关推荐为空：不显示该区块，不留空白占位。

#### FR-13 详情页不感兴趣

- 底部操作栏提供「不感兴趣」文字按钮（长按的无障碍替代入口）。
- 点击 `uni.showModal` 确认；确认后写入 `m2_feedback_v1`，返回上一页并 Toast。

#### FR-14 返回

- 详情页左上角返回 → 面板右滑 240ms → `navigateBack()`。
- 从相关推荐进入的详情同样左滑进入、右滑返回；返回逐层回退。
- 页面栈只有 1 层：`reLaunch` 首页。
- 浏览器自带返回不会播放动画，属 H5 限制。

### 3.3 收藏页

#### FR-15 列表

- `onShow` 读取 `m2_favorites_v1`，按 `savedAt` 倒序。
- 复用卡片组件与双列错位；离线可用。
- 收藏 tab 是根页：顶部只显示「收藏 N」，不设返回。
- 「我的 → 统计收藏」进入子页 `pages/my-favorites/my-favorites`，左上角有返回；这是「我的」的子页，不是 tab 根页。

#### FR-16 取消收藏

- 长按收藏卡片 → `uni.showActionSheet({ itemList: ['取消收藏'] })`。
- 确认后从本地数组删除并刷新；Toast「已取消收藏」。
- 点击卡片正常进详情；详情取消收藏后，返回收藏页 `onShow` 自动同步。

#### FR-17 空态

- 无收藏：居中色块插图（CSS）+「还没有收藏」+「去发现」（`switchTab` 首页）。

### 3.4 我的页

#### FR-18 登录态

- 登录调用 `POST /api/login`，请求 `{ nickname }`；Spring Boot 在 MySQL `app_user` 中创建/复用昵称，返回 `{ userId, nickname, token }`。
- 前端把返回结果存入 `m2_profile_v1`：`{ userId, nickname, token, loggedAt }`；刷新后仍在。
- 未登录：头像位「+」，文案「点击登录」，副文案「登录后开始使用」。
- 点击弹出底部面板：昵称输入（1~12 字）+「进入」；后端不可用时 Toast「登录失败，请检查后端」，面板不关闭。
- 登录成功 Toast「欢迎，<昵称>」，资料卡只显示「已登录」；未登录副文案「登录后开始使用」，不展示技术实现。
- 没有密码；退出登录只清本地 token，服务器记录保留。

#### FR-19 统计

- 收藏数：`m2_favorites_v1.length`。
- 已减少推荐：`m2_feedback_v1.length`。

#### FR-20 清除本地缓存

- 二次确认；清除收藏、搜索历史、登录态、反馈、推荐种子。
- Toast「已清除」。

#### FR-21 退出登录

- 仅已登录显示；二次确认 → 删除 `m2_profile_v1` → `uni.reLaunch({ url: '/pages/index/index' })`。

#### FR-22 推荐覆盖雷达图

- 位置：我的页统计行下方。
- 图形：**正八边形雷达图（radar chart / spider chart）**，8 个轴 = 8 个主分类。
- 数据：当前**可推荐内容**（排除 `m2_feedback_v1` 中的 id）按主标签计数，每类最多 4 条，轴最大值 4。
- 展示：
  - 雷达图：4 圈网格（1/2/3/4）、8 条轴线、填充多边形、顶点圆点；
  - 轴标签：家居、穿搭、美食、旅行、阅读、数码、运动、手作；
  - 不在图下显示「覆盖 X/8 类 · 可推荐 N 条」或「每类预置 4 条」等说明文字；
  - 卡片的 `aria-label` 承载「推荐覆盖 X/8 类，可推荐 N 条」，保留无障碍信息。
- 更新：`onShow` 重新计算并重绘；反馈后回到我的页即可看到变化。
- 空数据：所有值为 0 时，中心显示「暂无推荐」，多边形不绘制。
- 实现：UniApp 内置 `<canvas>` + `uni.createCanvasContext`；不引入图表库。

#### FR-23 路由演示（课程验收）

- 入口：我的页底部「实验信息 → 路由演示」。
- 页面 `pages/lab/routes` 提供四个按钮：
  - `navigateTo` → 详情或返回；
  - `redirectTo` → 自身 `?from=redirect`，页面显示「redirectTo 成功」；
  - `switchTab` → 首页；
  - `reLaunch` → 首页。
- 明确标注「课程任务 2 验收，非产品功能」；报告截图后可移除入口。

### 3.5 全局

#### FR-24 请求封装

- `utils/request.js` 统一处理：
  - `uni.request` GET `http://<host>:8090/api/contents`；由 Boot 托管时同源 `/api/contents`；
  - 超时 8000ms；
  - HTTP 2xx → resolve `data`；非 2xx / 网络失败 → reject；
  - 页面层负责错误态与 Toast，避免重复提示。
- 后端已开启 `/api/**` CORS，HBuilderX 开发服务器可直接访问。

#### FR-25 错误兜底

- 后端 500 / 404 / 解析失败：错误态「内容走丢了」+「重新加载」。
- 超时 / 断网 / 后端未启动：同上。
- 详情 id 不存在：「内容不存在」+「回首页」。

#### FR-26 生命周期日志

- 前缀 `[lifecycle]`，格式 `[lifecycle] <page> <hook> <payload>`。
- 覆盖 `App.vue` 的 `onLaunch / onShow / onHide`；每页 `onLoad / onShow / onReady / onHide / onUnload`。
- 用于任务 2 截图与报告。

#### FR-27 本地推荐种子

- 首次启动生成 `m2_rec_seed = 'seed-' + Date.now() + '-' + random(6)`，存本地。
- 推荐 jitter 用 `hash(seed + contentId)`，保证同一浏览器排序稳定。
- 清除缓存会重建种子，等于重置个性化。

## 4. 推荐算法（前端本地）

### 4.1 信号

| 信号 | 来源 | 作用 |
|---|---|---|
| 编辑热度 `baseScore` | `contents.json` 字段，40~80 | 基础排序 |
| 新鲜度 `freshness` | `publishedDaysAgo` | 新内容靠前 |
| 标签负反馈 `tagPenalty` | `m2_feedback_v1` 对应内容的标签 | 同类降权 |
| 稳定扰动 `jitter` | `hash(m2_rec_seed + contentId)` | 避免静态顺序 |
| 硬排除 | 已反馈的内容 id | 不再出现 |

不做浏览 / 收藏正反馈（V1 只做标签负反馈）。

### 4.2 公式

对每个未反馈的内容：

```text
freshness  = max(0, 28 - publishedDaysAgo)                // 0..28
negCount(t)= 已反馈内容中，带标签 t 的条数
affinity(t)= -min(1.0, 0.25 * negCount(t))                // 0 .. -1
tagPenalty = 10 * Σ affinity(t)                            // 每个标签最多 -10
jitter     = (hash(m2_rec_seed + ":" + contentId) & 0x7fffffff) % 7
score      = baseScore + freshness + tagPenalty + jitter
```

排序：`score DESC, id ASC`。

### 4.3 示例

设备反馈过两条内容：

- A 标签 `[家居, 收纳]`
- B 标签 `[家居, 清洁]`

则 `affinity(家居) = -0.5`，`affinity(收纳) = affinity(清洁) = -0.25`。

候选 C：`tags=[家居, 软装]`，`baseScore=60`，`freshness=20`，`jitter=3`：

```text
score = 60 + 20 + 10*(-0.5) + 3 = 78
```

候选 D：`tags=[美食, 一人食]`，`baseScore=60`，`freshness=20`，`jitter=1`：

```text
score = 60 + 20 + 0 + 1 = 81
```

D 排在 C 前，符合「少看家居」的预期。

### 4.4 稳定性与分页

- `jitter` 由本地种子 + contentId 决定，同一浏览器同一内容得分稳定。
- 没有新反馈时排序稳定，按页切片不会重复或跳过。
- 新反馈写入后排序变化；下拉刷新重新计算即可看到。
- 客户端仍按 id 去重，作为防御。

### 4.5 边界

- 无反馈：`tagPenalty = 0`。
- 全部反馈完：列表为空，首页显示「暂时没有更多内容」。
- 内容标签为空：`tagPenalty = 0`，仍参与排序。
- 清缓存：种子重建，等于新用户。

### 4.6 推荐覆盖统计（雷达图数据）

```text
available = contents.filter(c => !feedbackIds.includes(c.id))
coverage[category] = available.filter(c => c.tags[0] === category).length
maxAxis = max(4, ...coverage)   // V1 固定 4
coveredCategories = coverage.filter(n => n > 0).length
totalAvailable = available.length
```

- 8 个分类顺序固定：家居、穿搭、美食、旅行、阅读、数码、运动、手作。
- 雷达图轴值 = `coverage[category]`，轴最大 4。
- 该统计只依赖本地内容与反馈，不经过排序分数。

### 4.7 相关推荐

```text
related(currentId, contents, feedbackIds, seed, limit = 3):
  current = findById(currentId)
  pool    = contents.filter(c =>
              c.id !== currentId && !feedbackIds.includes(c.id))
  shared  = pool.filter(c =>
              c.tags.some(t => current.tags.includes(t)))
  ranked  = rank(shared, feedbackIds, seed)   // 同一套分数
  if ranked.length < 2:
    fill   = rank(pool.filter(c => !shared.includes(c)), feedbackIds, seed)
    ranked = ranked.concat(fill)
  return ranked.slice(0, limit)
```

- 优先共享至少一个标签的内容；共享的不足 2 条时，用全局最高分补足，最多 3 条。
- 结果只用于详情页展示，不写回首页推荐流，不影响首页排序。
- 点击用 `navigateTo` 继续入栈；返回逐层回退。

### 4.8 可解释性

- 我的页「推荐说明」展示三项：编辑热度、新鲜度、标签反馈；并列出当前降权标签 Top 3（本地计算）。
- 雷达图展示「覆盖范围」，不展示分数，避免伪精确。

## 5. 数据与本地存储

### 5.1 内容对象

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
  "body": "搬进 38 平的小房子之后……\n第一步是……\n最后留下来的……"
}
```

- `tags[0]` 是主分类，必须属于 8 个分类之一；`tags[1]` 是副标签。
- `publishedDaysAgo` 在加载时映射成 `publishedAt`，避免 JSON 日期过期。
- `body` 为 3 段、每段 40~80 字，段落用 `\n` 分隔。

### 5.2 枚举

**封面颜色 `colorKey`**

| key | 渐变起 | 渐变止 | 文字 |
|---|---|---|---|
| `INK` | `#22303C` | `#16212B` | 白 |
| `MOSS` | `#3F5B45` | `#2C4331` | 白 |
| `CLAY` | `#A85C42` | `#7E3F2C` | 白 |
| `PLUM` | `#5B3A4E` | `#3F2636` | 白 |
| `TEAL` | `#2F5D62` | `#1F4145` | 白 |
| `SAND` | `#8C6A4A` | `#654A31` | 白 |
| `INDIGO` | `#3B3B6D` | `#28284F` | 白 |
| `OLIVE` | `#5C5B2E` | `#40401E` | 白 |

> 封面色是**内容编码**，不是主题色；主题色只有松绿 `#2F6B4F`。

**比例 `ratio`**

| key | 宽:高 |
|---|---|
| `PORTRAIT` | 3:4 |
| `SQUARE` | 1:1 |
| `TALL` | 4:5 |

### 5.3 预置内容

`server/src/main/resources/seed/contents.json` 内 32 条，8 个主分类，每类 4 条；首次启动播种进 MySQL。

| id | 标题 | 主标签 | 副标签 | colorKey | ratio | base | daysAgo |
|---|---|---|---|---|---|---|---|
| 1 | 小户型收纳的五个隐藏角落 | 家居 | 收纳 | INK | PORTRAIT | 72 | 1 |
| 2 | 一张胡桃木书桌的三年使用报告 | 家居 | 木作 | SAND | SQUARE | 64 | 4 |
| 3 | 租房也能改的厨房灯光方案 | 家居 | 灯光 | TEAL | TALL | 58 | 7 |
| 4 | 把阳台变成阅读角的低成本做法 | 家居 | 阅读角 | MOSS | PORTRAIT | 66 | 2 |
| 5 | 通勤衣橱的十件基础款清单 | 穿搭 | 通勤 | PLUM | SQUARE | 75 | 1 |
| 6 | 秋天叠穿不臃肿的三个比例 | 穿搭 | 叠穿 | CLAY | TALL | 61 | 5 |
| 7 | 一双乐福鞋的四种周末搭法 | 穿搭 | 鞋履 | INDIGO | PORTRAIT | 55 | 9 |
| 8 | 小个子长外套的长度选择 | 穿搭 | 小个子 | OLIVE | SQUARE | 49 | 12 |
| 9 | 一人食番茄牛腩的省事做法 | 美食 | 一人食 | CLAY | PORTRAIT | 78 | 0 |
| 10 | 周末烤箱早餐的三套组合 | 美食 | 早餐 | SAND | TALL | 63 | 3 |
| 11 | 冰箱常备酱汁的万能公式 | 美食 | 酱汁 | MOSS | SQUARE | 57 | 6 |
| 12 | 雨天在家煮一锅味噌汤 | 美食 | 汤 | INK | PORTRAIT | 52 | 10 |
| 13 | 京都清晨六点的散步路线 | 旅行 | 京都 | TEAL | TALL | 70 | 2 |
| 14 | 海边小城的四十八小时 | 旅行 | 海边 | INDIGO | PORTRAIT | 67 | 4 |
| 15 | 一个人的轻装徒步清单 | 旅行 | 徒步 | OLIVE | SQUARE | 60 | 8 |
| 16 | 坐夜车去山里的注意事项 | 旅行 | 夜车 | PLUM | TALL | 46 | 15 |
| 17 | 今年反复翻看的五本小书 | 阅读 | 书单 | SAND | PORTRAIT | 73 | 3 |
| 18 | 在通勤路上读完一本长篇 | 阅读 | 通勤 | INK | SQUARE | 59 | 6 |
| 19 | 书桌旁的三种阅读灯对比 | 阅读 | 灯具 | TEAL | TALL | 54 | 9 |
| 20 | 做读书笔记的极简方法 | 阅读 | 笔记 | MOSS | PORTRAIT | 62 | 5 |
| 21 | 桌面无线化的四年心得 | 数码 | 桌面 | INDIGO | SQUARE | 71 | 2 |
| 22 | 一台旧相机的第二次生命 | 数码 | 相机 | CLAY | PORTRAIT | 65 | 7 |
| 23 | 通勤包里的充电组合 | 数码 | 充电 | OLIVE | TALL | 53 | 11 |
| 24 | 键盘手感与桌面高度 | 数码 | 键盘 | INK | SQUARE | 48 | 14 |
| 25 | 从零开始跑五公里的八周 | 运动 | 跑步 | MOSS | PORTRAIT | 69 | 1 |
| 26 | 居家拉伸的十五分钟流程 | 运动 | 拉伸 | TEAL | SQUARE | 58 | 4 |
| 27 | 一双跑鞋的里程与更换 | 运动 | 跑鞋 | SAND | TALL | 51 | 8 |
| 28 | 骑行通勤的路线与装备 | 运动 | 骑行 | PLUM | PORTRAIT | 64 | 3 |
| 29 | 第一次做陶杯的失败记录 | 手作 | 陶艺 | CLAY | SQUARE | 56 | 10 |
| 30 | 用旧衬衫改一个托特包 | 手作 | 改造 | OLIVE | TALL | 61 | 6 |
| 31 | 周末做一支天然香薰蜡烛 | 手作 | 香薰 | INDIGO | PORTRAIT | 47 | 13 |
| 32 | 手账排版的留白练习 | 手作 | 排版 | INK | SQUARE | 44 | 18 |

作者池轮转：`阿岚`、`小满`、`山与`、`南枝`、`老周`、`一禾`、`林间`、`白露`。点赞数 12~999，固定不抖。

### 5.4 本地存储键

| key | 类型 | 说明 |
|---|---|---|
| `m2_favorites_v1` | array | 收藏卡片快照 |
| `m2_search_history_v1` | array | 搜索历史，最多 8 条 |
| `m2_profile_v1` | object | 服务器返回的 `userId / nickname / token` |
| `m2_feedback_v1` | array | 不感兴趣的内容 id，去重 |
| `m2_rec_seed` | string | 推荐扰动种子，首次生成 |

### 5.5 加载流程

```text
App 启动
  ├─ 确保 m2_rec_seed 存在
  ├─ 读取 m2_feedback_v1 / favorites / profile / history
  └─ 首页 onLoad
       ├─ loadContents()：uni.request GET '/api/contents'
       ├─ 失败 → 错误态
       └─ 成功 → rank(contents, feedbackIds, seed) → 分页 → Masonry
```

## 6. 数据访问层（Spring Boot + MySQL）

### 6.1 后端职责

内容由本机 Spring Boot 提供，前端只负责个性化：

- 内容存 MySQL `mobile_e2.content`，首次启动由 `seed/contents.json` 播种；
- 全量列表与搜索走 `/api/contents` 与 `/api/contents/search`；
- 推荐排序、相关推荐、收藏、反馈、覆盖统计仍在前端完成（没有多用户账号）；
- 服务端与 H5 同源托管；HBuilderX 开发时通过 CORS 访问 8090。

### 6.2 服务模块

`services/content.js`：

| 函数 | 作用 |
|---|---|
| `loadContents()` | `uni.request` GET `/api/contents`；内存缓存；映射 `publishedAt` |
| `findById(id)` | 详情 |
| `rank(contents, feedbackIds, seed)` | 按 §4 打分排序 |
| `paginate(list, page, size)` | 切片 + `hasMore` |
| `searchContents(q)` | 调用 `/api/contents/search` 做标题 / 正文 / 标签匹配 |
| `services/account.js` | `loginToServer(nickname)` 调 `POST /api/login`，返回账号信息 |
| `related(currentId, contents, feedbackIds, seed, limit)` | 详情页相关推荐（共享标签优先） |
| `coverage(contents, feedbackIds)` | 雷达图数据 |
| `penalizedTags(contents, feedbackIds)` | 推荐说明 Top 3 |

### 6.3 失败与缓存

- `loadContents()` 成功后在模块内存缓存，页面切换不重复请求。
- 失败返回 reject；页面显示错误态，重试重新请求。
- 不做本地持久化内容缓存；JSON 本身随包发布。

## 7. 前端技术方案

### 7.1 技术栈

| 项 | 选择 |
|---|---|
| 框架 | UniApp（Vue 3，`<script setup>`） |
| 运行端 | H5 |
| 样式 | 原生 CSS / SCSS，rpx |
| 状态 | 页面本地 ref + `uni.setStorageSync`，不引入 Pinia |
| 请求 | 自封装 `utils/request.js`（Promise + `uni.request`） |
| 图表 | 内置 `<canvas>` + `uni.createCanvasContext` |
| 构建 | HBuilderX 3.9+ |

### 7.2 目录

```text
Mobile-E2/
├─ docx/
│  ├─ SPEC.md
│  └─ DESIGN.md
└─ frontend/
   ├─ App.vue
   ├─ main.js
   ├─ pages.json
   ├─ manifest.json
   ├─ uni.scss
   ├─ pages/
   │  ├─ index/index.vue
   │  ├─ search/search.vue
   │  ├─ detail/detail.vue
   │  ├─ favorites/favorites.vue
   │  ├─ mine/mine.vue
   │  └─ lab/routes.vue
   ├─ components/
   │  ├─ ContentCard/ContentCard.vue
   │  ├─ MasonryFeed/MasonryFeed.vue
   │  ├─ NotInterestedMask/NotInterestedMask.vue
   │  ├─ SearchBar/SearchBar.vue
   │  ├─ StateView/StateView.vue
   │  ├─ SkeletonCard/SkeletonCard.vue
   │  └─ CoverageRadar/CoverageRadar.vue
   ├─ services/
   │  └─ content.js
   ├─ utils/
   │  ├─ request.js
   │  ├─ storage.js
   │  ├─ colors.js
   │  ├─ recommend.js
   │  └─ format.js
   └─ static/
      └─ seed/contents.json（服务端播种）
```

### 7.3 pages.json

- `navigationStyle: "custom"`：所有页面自绘头部。
- 首页与搜索页 `enablePullDownRefresh: true`、`onReachBottomDistance: 80`。
- tabBar 三个文字项（首页 / 收藏 / 我的），选中色 `#2F6B4F`。
- `pages/search/search` 与 `pages/lab/routes` 不在 tabBar。
- 若 HBuilderX 校验要求图标，再补 3 组 81×81 PNG；V1 先按纯文字配置。

### 7.4 manifest.json（H5）

```json
{
  "h5": {
    "title": "Mobile-E2",
    "router": { "mode": "hash" },
    "rpxCalcMaxDeviceWidth": 960,
    "rpxCalcBaseDeviceWidth": 480
  }
}
```

- 无 devServer 代理、无 baseURL、无端口。
- `rpxCalcBaseDeviceWidth: 480`：宽屏按 480px 作为 750rpx 基准，避免桌面 rpx 放大。

### 7.5 本地存储

见 §5.4。`utils/storage.js` 统一封装：

```js
export function get(key, fallback) {
  const v = uni.getStorageSync(key);
  return v === '' || v == null ? fallback : v;
}
export function set(key, value) {
  uni.setStorageSync(key, value);
}
```

### 7.6 请求封装

```js
// utils/request.js
import { API_BASE } from '@/utils/config';

export function fetchContents(timeout = 8000) {
  return new Promise((resolve, reject) => {
    uni.request({
      url: API_BASE + '/contents',
      method: 'GET',
      timeout,
      success: (res) => {
        try {
          const data = typeof res.data === 'string' ? JSON.parse(res.data) : res.data;
          if (res.statusCode >= 200 && res.statusCode < 300 && Array.isArray(data)) {
            resolve(data);
          } else {
            reject(new Error('内容格式错误'));
          }
        } catch (e) {
          reject(new Error('内容解析失败'));
        }
      },
      fail: (err) => reject(new Error(err.errMsg || '网络异常'))
    });
  });
}
```

### 7.7 错位布局

- `MasonryFeed` 内部维护 `leftList / rightList / leftH / rightH`。
- 初始与追加走 `append(items)`；`reset(items)` 用于刷新 / resize。
- 列宽用 `uni.createSelectorQuery().select('.feed').boundingClientRect()` 获取，单位 px。
- 列容器 `display: flex; flex-direction: column; gap: 20rpx`。
- 封面高度用内联 style；页脚固定高度。
- 不用 CSS `column-count`（破坏追加顺序）。

### 7.8 生命周期日志

```js
// App.vue
onLaunch(() => console.log('[lifecycle] app onLaunch'));
onShow(() => console.log('[lifecycle] app onShow'));
onHide(() => console.log('[lifecycle] app onHide'));

// 页面
onLoad((q) => console.log('[lifecycle] index onLoad', q));
onShow(() => console.log('[lifecycle] index onShow'));
onReady(() => console.log('[lifecycle] index onReady'));
onHide(() => console.log('[lifecycle] index onHide'));
onUnload(() => console.log('[lifecycle] index onUnload'));
```

### 7.9 条件编译

```css
/* #ifdef H5 */
.card:hover { transform: translateY(-2rpx); }
/* #endif */
```

```js
// #ifdef H5
window.addEventListener('resize', onResize);
// #endif
```

### 7.10 组件选型：内置优先

原则：**能用 UniApp 内置组件/API 的，不自己造**；只有签名面写自定义组件。

| 界面 / 行为 | 选型 |
|---|---|
| 页面结构、行、列、间距 | `view` |
| 文案、标题、标签 | `text` |
| 按钮、收藏、重试、登录 | `button` |
| 搜索输入 | `input`（`confirm-type="search"`） |
| 横向标签条 / 局部滚动 | `scroll-view` |
| 底部导航 | 原生 `tabBar` |
| 确认 / 退出 / 清缓存 | `uni.showModal` |
| 收藏页取消收藏 | `uni.showActionSheet` |
| 轻提示 | `uni.showToast` |
| 本地存储 | `uni.setStorageSync` / `getStorageSync` / `removeStorageSync` |
| 网络 | `uni.request`（`utils/request.js`） |
| 路由 | `uni.navigateTo` / `redirectTo` / `switchTab` / `reLaunch` / `navigateBack` |
| 测量 | `uni.createSelectorQuery().boundingClientRect()` |
| 雷达图 | 内置 `<canvas>` + `uni.createCanvasContext` |
| 色块卡片 | 自定义 `ContentCard` |
| 双列错位 | 自定义 `MasonryFeed` |
| 长按遮罩 | 自定义 `NotInterestedMask` |
| 详情翻页 | 详情页内自绘 fixed 面板 + `translateX` 过渡（仅 H5） |
| 雷达封装 | 自定义 `CoverageRadar` |
| 空态 / 错误 / 骨架 | 自定义 `StateView` / `SkeletonCard` |

参考仓库：`Offblink/Mobile-Design`（MIT）。只借鉴交互与动效纪律，不引入其静态库。

### 7.11 横向翻页实现（H5）

```text
首页卡片 tap
  └─ navigateTo /pages/detail/detail?id=<id>

详情 onReady
  ├─ 面板初始 class=phase-enter → translateX(100%)
  ├─ 24ms 后 class=phase-active → translateX(0)，280ms
  └─ 滚动区在面板内部，顶栏 / 操作栏固定于面板上下

详情返回
  ├─ class=phase-exit → translateX(100%)，240ms
  └─ 270ms 后 navigateBack()
```

约束：

- 面板 `position: fixed; inset: 0`，`display:flex; flex-direction:column`；中段 `overflow-y:auto`。
- 顶部栏与底部操作栏是面板的 flex 子项，不随正文滚动。
- 不写 storage、不量矩形、不用飞行层；`zoom` 参数已移除。
- `prefers-reduced-motion: reduce` 时直接显示 / 返回。
- 相关推荐、搜索结果、收藏页进入详情使用同一套翻页。

### 7.12 雷达图实现

- 组件 `CoverageRadar`，props：`values: number[8]`、`labels: string[8]`、`max: 4`。
- `<canvas canvas-id="coverageRadar" id="coverageRadar">`，尺寸 360rpx × 360rpx。
- `uni.createCanvasContext('coverageRadar', instance)`；坐标用 `uni.upx2px()` 转换。
- 绘制顺序：
  1. 4 圈正八边形网格，`rgba(33,28,20,.12)`；
  2. 8 条轴线；
  3. 数据多边形：填充 `rgba(47,107,79,.18)`，描边 `#2F6B4F`；
  4. 顶点圆点 r=4rpx；
  5. 8 个轴标签，20rpx，`#6E675C`。
- 轴顺序从正上方开始顺时针：家居、穿搭、美食、旅行、阅读、数码、运动、手作。
- 角度 `-90° + i * 45°`；半径按 `value / max` 缩放。
- 页面 `onShow` 调 `draw()`；`setTimeout(0)` 等 canvas 就绪。
- 所有值为 0：中心绘制「暂无推荐」。

## 8. 非功能

### 8.1 性能

- 首屏：本地 JSON + 前端排序，3 秒内出现首屏。
- 32 条数据全量排序，无性能压力。
- 单页 10 条，最多累计 32 条。
- 遮罩只对当前卡片使用 `backdrop-filter`，滚动时无模糊层。

### 8.2 兼容性

- Chrome / Edge 最新两个大版本（H5）。
- 移动浏览器 360~430px；桌面 1024+ 居中 480px。
- iOS Safari 支持 `backdrop-filter`；不支持时回退纯色雨幕。

### 8.3 安全与隐私

- 不采集真实姓名、手机号、位置；昵称仅本地。
- 无多用户账号；数据库口令只在本机 `application-local.yml`（gitignore），不进仓库。
- 所有数据在浏览器本地；清除缓存即清空。
- 仓库不提交任何密钥。

### 8.4 可访问性

- 可点击区域 ≥ 88rpx。
- 色块白字对比度 ≥ 4.9:1。
- 长按有替代入口（详情页「不感兴趣」）。
- 雷达图卡片的 `aria-label` 包含「推荐覆盖 X/8 类，可推荐 N 条」，不只靠图形；不显示可见说明文字。
- `prefers-reduced-motion` 关闭 shimmer 与位移动画。

## 9. 验收

### 9.1 功能验收清单

- [ ] H5 启动后首屏 10 条，左右两列高度错开，滚动加载到 32 条不重复。
- [ ] 下拉刷新重置到第一页。
- [ ] 首页搜索框点击进入搜索页；返回后首页滚动位置保留。
- [ ] 搜索页初始态显示搜索历史；按「收纳」有结果，按「不存在词」显示空态。
- [ ] 点历史 chip 能填入并搜索；「清空」二次确认后历史为空。
- [ ] 长按卡片出现卡片内 blur 遮罩，点「取消」关闭。
- [ ] 点「不再推荐」卡片移除、Toast 正确、刷新后同类排序下降。
- [ ] 详情页参数正确、收藏切换、进入左滑、返回右滑。
- [ ] 详情页展示 2~3 条相关推荐；点击左滑进入新详情；返回右滑逐层回到上一条；为空时不显示区块。
- [ ] 收藏 tab 刷新后仍有数据；长按可取消收藏；空态可回首页；tab 根页无返回。
- [ ] 从「我的 → 收藏」进入子页，左上角返回我的。
- [ ] 我的页可设置昵称，刷新后仍在；退出登录 `reLaunch` 回首页。
- [ ] 搜索历史只在搜索页展示，可记录、可清空；我的页不出现搜索历史。
- [ ] 我的页雷达图显示 8 类数据；反馈后图形变化；图下无说明文字，aria-label 含覆盖数。
- [ ] 路由演示页四种 API 均可触发并显示结果。
- [ ] 停止后端：首页显示错误态，重启后可「重新加载」。
- [ ] 控制台可见 `[lifecycle]` 五类钩子日志。
- [ ] 375 / 390 / 430 / 768 / 1440 宽度无横向滚动。

### 9.2 报告截图清单

| 编号 | 内容 | 对应任务 |
|---|---|---|
| S01 | HBuilderX 项目目录 | 任务 1 |
| S02 | `pages.json` 与 `manifest.json` 关键配置 | 任务 1 |
| S03 | H5 首页首屏 | 任务 1 / 5 |
| S04 | 长按 blur 遮罩 | 任务 5 |
| S05 | 「不再推荐」后 Toast 与卡片消失 | 任务 5 |
| S06 | 反馈前后首页排序对比（两张） | 任务 5 |
| S07 | 详情页 + 相关推荐区块 | 任务 2 / 5 |
| S07a | 相关推荐链 A→B→C 与逐层返回 | 任务 2 / 5 |
| S08 | 路由演示页四种 API | 任务 2 |
| S09 | 搜索页：历史态 / 结果 / 空结果 | 任务 4 / 5 |
| S10 | 收藏页与空态 | 任务 4 / 5 |
| S11 | 我的页（无搜索历史）与登录面板 | 任务 4 / 5 |
| S12 | 雷达图（反馈前 / 反馈后） | 任务 5 |
| S13 | Network 面板请求 `/api/contents` | 任务 4 |
| S14 | 后端停止 / 加载失败错误态 | 任务 4 |
| S15 | 桌面宽度居中效果 | 任务 3 |
| S16 | 控制台生命周期日志 | 任务 2 |

### 9.3 评分维度映射

| 评分维度 | 本项目证据 |
|---|---|
| 基础信息与格式 | 报告模板六部分；本文档与 DESIGN 作为过程材料 |
| 目的与任务 | §1、§2.4；报告开头引用 |
| 过程与代码注释 | 五页实现、推荐算法、雷达图、请求封装 |
| 错误与改正 | 实施中真实记录 ≥2 个问题（候选见 §10.3） |
| 总结与思考 | 推荐算法解释、H5 适配、AI 协作体会 |
| AI 使用记录 | omp 的提示词、生成代码、人工修正清单 |

### 9.4 AI 使用记录模板

| 场景 | 提示词要点 | AI 产出 | 人工修正 |
|---|---|---|---|
| 推荐服务 | 给出公式与数据结构，要求 Vue 3 | 初版 `recommend.js` | 补确定性 jitter、空标签分支 |
| 错位布局 | 给出三比例与列高规则 | 初版分配函数 | 改为容器实测宽度、处理 resize |
| 遮罩交互 | 要求 blur + 两按钮 + 取消 | 初版组件 | 补 500ms 定时器、10px 取消、click 抑制 |
| 雷达图 | 给出 8 轴与 4 圈 | 初版 canvas 绘制 | 补 rpx 转换、0 值、重绘时机 |

> 实施时按真实交互填写；不得编造未发生的提示词与修正。

### 9.5 原生 vs 跨端对比提纲（报告需 ≥300 字）

| 维度 | Android 原生 | UniApp H5 |
|---|---|---|
| 代码量 | 四页 + 适配器 + 网络层，Java/Kotlin 文件多 | 单文件页面 + 组件，模板与逻辑同文件 |
| 开发效率 | 编译安装慢，改样式需重启 | 保存即热更新，浏览器调试 |
| 性能 | 原生渲染，长列表更稳 | WebView 渲染，32 条无压力；大列表需优化 |
| 原生能力 | 相机、定位、通知直接可用 | 依赖插件 / 桥接，H5 受限 |
| 适用 | 重交互、重性能、强原生 | 内容展示、快速迭代、多端复用 |

## 10. 偏离与风险

### 10.1 与指导书的偏离

| 项 | 指导书 | 本项目 | 影响 |
|---|---|---|---|
| 运行端 | H5 + 小程序 / 真机双端截图 | 仅 H5 | 报告「双端截图」项缺失，需说明 |
| 内容形态 | 资讯列表 | 色块卡片 + 双列错位 | 自选选题，需说明 |
| 图片来源 | 未限制 | 无图片，枚举色块 | 需说明视觉方案 |
| 后端 | SSM / Spring 接口 | **Spring Boot 3 + MySQL 8**，端口 8090 | 用户 v1.3 口径 |
| 数据存储 | MySQL 8 | 本地 JSON + Storage | 无数据库 |
| 账号 | 未要求 | 本地模拟登录 | 满足存储要求 |
| 相关推荐 | 未要求 | **做（详情页 2~3 条）** | 本轮指令；点击入栈、逐层返回 |
| 分组 | 任务 5 可 3~5 人 | 单人 | 用户确认 |

### 10.2 风险

- **双端截图缺失**：报告要求双端；如老师严格按条目扣分，需提前说明或补一张小程序壳截图（不实现功能）。
- **本机依赖 MySQL**：一键脚本会检查 3306；换机需先建库、复制 `application-local.yml` 并填口令。
- **rpx 桌面放大**：必须配置 `rpxCalcBaseDeviceWidth`。
- **`backdrop-filter` 兼容**：旧浏览器退化为纯色雨幕。
- **长按与滚动冲突**：移动 10px 必须取消定时器。
- **雷达图 canvas 时机**：`onShow` 时 canvas 可能未就绪，用 `setTimeout(0)` 或 `nextTick` 后绘制。
- **相关推荐链过深**：用 `navigateTo` 会累积页面栈，32 条内容最多 32 层，演示可接受；若要限制，可在第 10 层提示或改用 `redirectTo`，但会失去逐层返回。

### 10.3 实施期候选问题（真实发生后写入报告）

1. 静态 JSON 路径写错（`/static/...` vs `static/...`）导致 404。
2. 桌面宽度下 rpx 放大导致卡片溢出 → 配置 `rpxCalcBaseDeviceWidth`。
3. 长按后触发 click 误跳详情 → 加 `suppressClick`。
4. 反馈后分页重复 / 跳过 → 确定性 jitter + 客户端去重。
5. 雷达图首次进入空白 → canvas 未就绪，延后绘制。
6. `backdrop-filter` 无效果 → 纯色回退。

> 以上是风险清单，不是已发生事实；报告只写真实踩到的。

## 11. 里程碑

| 阶段 | 内容 | 产出 |
|---|---|---|
| M0 | 建仓、HBuilderX 项目、页面骨架 | 可运行空壳 |
| M1 | `contents.json` 32 条、`content.js` 加载 / 排序 | 首页可出 10 条 |
| M2 | 首页骨架、错位布局、卡片组件 | H5 首屏 |
| M3 | 长按遮罩、反馈存储、排序变化 | 推荐闭环 |
| M4 | 详情、搜索、EventChannel、横向翻页 | 任务 2 / 5 证据 |
| M5 | 收藏、我的、登录、搜索页 | 任务 4 / 5 证据 |
| M6 | 推荐覆盖雷达图、推荐说明 | 我的页完整 |
| M7 | 错误态、响应式、可访问性、路由演示、验收 | 全量自测 |
| M8 | 截图、报告素材、AI 记录 | 提交包 |

## 附录 A · 快速参考

**本地存储键**：`m2_favorites_v1`、`m2_search_history_v1`、`m2_profile_v1`、`m2_feedback_v1`、`m2_rec_seed`

**颜色枚举**：`INK / MOSS / CLAY / PLUM / TEAL / SAND / INDIGO / OLIVE`

**比例枚举**：`PORTRAIT / SQUARE / TALL`

**主题色**：松绿 `#2F6B4F`（按下 `#24543D`）

**数据来源**：`GET http://127.0.0.1:8090/api/contents`；播种文件 `server/src/main/resources/seed/contents.json`

**核心函数**：

```text
loadContents()
rank(contents, feedbackIds, seed)
paginate(list, page, size)
search(contents, q)
coverage(contents, feedbackIds)
penalizedTags(contents, feedbackIds)
```
