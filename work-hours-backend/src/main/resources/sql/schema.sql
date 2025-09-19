-- 工作时间记录系统数据库初始化脚本
-- 创建日期：2025-09-19

-- 创建数据库
CREATE DATABASE IF NOT EXISTS `work_hours` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE `work_hours`;

-- 1. 用户表
CREATE TABLE `user` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT '用户ID',
  `token` varchar(20) NOT NULL COMMENT '登录口令（数字+字母）',
  `trip_start_date` date DEFAULT NULL COMMENT '出差开始日期',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_token` (`token`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表';

-- 2. 休息记录表
CREATE TABLE `rest_record` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT '记录ID',
  `user_id` bigint(20) NOT NULL COMMENT '用户ID',
  `start_date` date NOT NULL COMMENT '休息开始日期',
  `end_date` date DEFAULT NULL COMMENT '休息结束日期（NULL表示进行中）',
  `description` varchar(255) DEFAULT '' COMMENT '休息描述',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_date_range` (`start_date`, `end_date`),
  CONSTRAINT `fk_rest_user` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='休息记录表';

-- 3. 节假日表
CREATE TABLE `holiday` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT '节假日ID',
  `date` date NOT NULL COMMENT '日期',
  `name` varchar(50) NOT NULL COMMENT '节假日名称',
  `is_holiday` tinyint(1) NOT NULL COMMENT '是否为休息日（1-节假日，0-调休工作日）',
  `year` int(11) NOT NULL COMMENT '年份',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_date` (`date`),
  KEY `idx_year` (`year`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='节假日表';

-- 插入测试数据
INSERT INTO `user` (`token`, `trip_start_date`) VALUES 
('test123', '2025-01-15'),
('admin', '2025-02-01');

INSERT INTO `rest_record` (`user_id`, `start_date`, `end_date`, `description`) VALUES 
(1, '2025-02-01', '2025-02-10', '春节休假'),
(1, '2025-03-15', '2025-03-20', '休息调整'),
(1, '2025-04-10', NULL, '当前休息中');

-- 插入2025年部分节假日数据
INSERT INTO `holiday` (`date`, `name`, `is_holiday`, `year`) VALUES 
('2025-01-01', '元旦', 1, 2025),
('2025-01-26', '春节前补班', 0, 2025),
('2025-01-28', '除夕', 1, 2025),
('2025-01-29', '初一', 1, 2025),
('2025-01-30', '初二', 1, 2025),
('2025-01-31', '初三', 1, 2025),
('2025-02-01', '初四', 1, 2025),
('2025-02-02', '初五', 1, 2025),
('2025-02-03', '初六', 1, 2025),
('2025-02-04', '初七', 1, 2025),
('2025-02-08', '春节后补班', 0, 2025),
('2025-04-04', '清明节', 1, 2025),
('2025-04-05', '清明节', 1, 2025),
('2025-04-06', '清明节', 1, 2025),
('2025-04-27', '劳动节前补班', 0, 2025),
('2025-05-01', '劳动节', 1, 2025),
('2025-05-02', '劳动节', 1, 2025),
('2025-05-03', '劳动节', 1, 2025),
('2025-05-04', '劳动节', 1, 2025),
('2025-05-05', '劳动节', 1, 2025),
('2025-05-31', '端午节', 1, 2025),
('2025-06-01', '端午节', 1, 2025),
('2025-06-02', '端午节', 1, 2025),
('2025-09-28', '国庆节前补班', 0, 2025),
('2025-10-01', '国庆节', 1, 2025),
('2025-10-02', '国庆节', 1, 2025),
('2025-10-03', '国庆节', 1, 2025),
('2025-10-04', '国庆节', 1, 2025),
('2025-10-05', '国庆节', 1, 2025),
('2025-10-06', '中秋节', 1, 2025),
('2025-10-07', '国庆节', 1, 2025),
('2025-10-08', '国庆节', 1, 2025),
('2025-10-11', '国庆节后补班', 0, 2025);
