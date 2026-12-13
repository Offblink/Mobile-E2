-- Mobile-E2 表结构：spring.sql.init.mode=always 每次启动执行，IF NOT EXISTS 可重复。
-- 数据库 mobile_e2 与账号仍需用 server/docs/schema.sql 先创建。

CREATE TABLE IF NOT EXISTS content (
  id INT NOT NULL,
  title VARCHAR(60) NOT NULL,
  color_key VARCHAR(16) NOT NULL,
  ratio VARCHAR(16) NOT NULL,
  tags VARCHAR(120) NOT NULL,
  author_name VARCHAR(32) NOT NULL,
  like_count INT NOT NULL,
  base_score INT NOT NULL,
  published_days_ago INT NOT NULL,
  body VARCHAR(2000) NOT NULL,
  PRIMARY KEY (id)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS app_user (
  id BIGINT NOT NULL AUTO_INCREMENT,
  nickname VARCHAR(32) NOT NULL,
  token VARCHAR(64) NOT NULL,
  created_at DATETIME(6) NOT NULL,
  last_login_at DATETIME(6) NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uk_app_user_nickname (nickname)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_general_ci;
