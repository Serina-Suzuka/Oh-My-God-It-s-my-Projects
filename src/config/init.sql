-- ============================================
-- Boker 数据库初始化脚本
-- ============================================

CREATE DATABASE IF NOT EXISTS boker_db
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE boker_db;

-- ----------------------------
-- 用户表
-- ----------------------------
CREATE TABLE IF NOT EXISTS `users` (
  `id`         INT           AUTO_INCREMENT PRIMARY KEY,
  `username`   VARCHAR(50)   NOT NULL UNIQUE COMMENT '用户名',
  `email`      VARCHAR(100)  NOT NULL UNIQUE COMMENT '邮箱',
  `password`   VARCHAR(255)  NOT NULL        COMMENT '加密后的密码',
  `avatar`     VARCHAR(255)  DEFAULT NULL    COMMENT '头像 URL',
  `created_at` TIMESTAMP     DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户表';

-- ----------------------------
-- 分类表
-- ----------------------------
CREATE TABLE IF NOT EXISTS `categories` (
  `id`          INT          AUTO_INCREMENT PRIMARY KEY,
  `name`        VARCHAR(50)  NOT NULL UNIQUE COMMENT '分类名称',
  `description` VARCHAR(255) DEFAULT NULL    COMMENT '分类描述'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='分类表';

-- ----------------------------
-- 文章表
-- ----------------------------
CREATE TABLE IF NOT EXISTS `articles` (
  `id`          INT           AUTO_INCREMENT PRIMARY KEY,
  `title`       VARCHAR(200)  NOT NULL              COMMENT '标题',
  `content`     LONGTEXT      NOT NULL              COMMENT '内容 (Markdown)',
  `cover`       VARCHAR(255)  DEFAULT NULL           COMMENT '封面图 URL',
  `category_id` INT           DEFAULT NULL           COMMENT '分类 ID',
  `tags`        JSON          DEFAULT NULL           COMMENT '标签 JSON 数组',
  `author_id`   INT           NOT NULL               COMMENT '作者 ID',
  `views`       INT           DEFAULT 0              COMMENT '浏览次数',
  `created_at`  TIMESTAMP     DEFAULT CURRENT_TIMESTAMP,
  `updated_at`  TIMESTAMP     DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  INDEX `idx_author`   (`author_id`),
  INDEX `idx_category` (`category_id`),
  INDEX `idx_created`  (`created_at`),

  CONSTRAINT `fk_article_author`   FOREIGN KEY (`author_id`)   REFERENCES `users`(`id`)      ON DELETE CASCADE,
  CONSTRAINT `fk_article_category` FOREIGN KEY (`category_id`) REFERENCES `categories`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='文章表';
