-- Mobile-E2 数据库初始化（用 MySQL root 执行一次）
-- 应用启动时 resources/schema.sql 也会用 IF NOT EXISTS 建表；
-- 本文件用于首次建库/账号与换机复现。

CREATE DATABASE IF NOT EXISTS mobile_e2
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_general_ci;

CREATE USER IF NOT EXISTS 'mobile_e2'@'localhost' IDENTIFIED BY 'CHANGE_ME';
GRANT ALL PRIVILEGES ON mobile_e2.* TO 'mobile_e2'@'localhost';
FLUSH PRIVILEGES;

USE mobile_e2;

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
