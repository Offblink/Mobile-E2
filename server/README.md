# Mobile-E2 Server

Spring Boot 3.3.5 + MyBatis-Plus 3.5.9 + MySQL 8，同时托管 H5 前端。

## 一键启动

双击项目根目录的 `启动服务器.cmd`：

1. 检查 8090 是否已有服务，有则直接打开页面；
2. 检查 MySQL 3306；
3. `mvnw.cmd -DskipTests package`；
4. 新窗口启动 `target/mobile-e2-server-1.0.0.jar`；
5. 轮询 `/api/health`，就绪后用默认浏览器打开 `http://127.0.0.1:8090/`。

关闭服务器窗口即可停止服务。

## 手动启动

```bat
cd server
mvnw.cmd spring-boot:run
```

或：

```bat
cd server
mvnw.cmd -DskipTests package
java -jar target/mobile-e2-server-1.0.0.jar
```

## 数据库

首次准备（用 MySQL root 执行）：

```sql
CREATE DATABASE IF NOT EXISTS mobile_e2
  DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
CREATE USER IF NOT EXISTS 'mobile_e2'@'localhost' IDENTIFIED BY '你的口令';
GRANT ALL PRIVILEGES ON mobile_e2.* TO 'mobile_e2'@'localhost';
FLUSH PRIVILEGES;
```

复制 `src/main/resources/application-local.yml.example` 为 `application-local.yml`，填入同一个口令。该文件已在 `.gitignore` 中，不进仓库。

表由 `src/main/resources/schema.sql` 在启动时创建（`CREATE TABLE IF NOT EXISTS`，可重复执行）；首次启动时 `ContentSeeder` 用 MyBatis-Plus 读取 `src/main/resources/seed/contents.json` 写入 32 条数据，表里已有数据则跳过。

昵称登录由 `AuthService` 写入 `app_user`：同一昵称复用同一条记录，每次登录刷新 token；本项目没有密码体系。

## 接口

| 方法 | 路径 | 说明 |
|---|---|---|
| GET | `/api/health` | 启动健康检查 |
| GET | `/api/contents` | 32 条内容，按 id 升序 |
| GET | `/api/contents/search?q=收纳` | 标题 / 正文 / 标签包含匹配 |
| POST | `/api/login` | `{ "nickname": "阿岚" }`，写入/复用 `app_user`，返回 `userId / nickname / token` |

字段与前端原 mock JSON 完全一致：`id / title / colorKey / ratio / tags[] / authorName / likeCount / baseScore / publishedDaysAgo / body`。

## H5 托管

`src/main/resources/static/` 存放 HBuilderX 发行出来的 H5 页面，Boot 在 `/` 直接托管，接口同源。

前端源码改动后重新构建：

1. HBuilderX 打开 `frontend/`，发行 → 网站-H5手机版；
2. 清空 `server/src/main/resources/static/`；
3. 把 `frontend/unpackage/dist/build/h5/` 下的内容复制进去；
4. 重新双击 `启动服务器.cmd`。

## 配置

- 端口：`8090`（避开 HBuilderX H5 默认的 8080）
- 数据库：`mobile_e2`（表 `content`、`app_user`），用户 `mobile_e2`
- CORS：`/api/**` 允许任意来源，便于 HBuilderX 开发服务器直接访问
- 真实口令只在 `application-local.yml`（gitignore）
