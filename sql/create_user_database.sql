-- 创建User数据库
CREATE DATABASE IF NOT EXISTS `User` 
CHARACTER SET utf8mb4 
COLLATE utf8mb4_unicode_ci;

USE `User`;

-- 1. 用户基本信息表
CREATE TABLE IF NOT EXISTS `users` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `clerk_id` VARCHAR(255) UNIQUE NOT NULL COMMENT 'Clerk用户唯一标识',
    `email` VARCHAR(255) UNIQUE NOT NULL COMMENT '用户邮箱',
    `name` VARCHAR(255) NOT NULL COMMENT '用户姓名',
    `phone` VARCHAR(50) NULL COMMENT '手机号码',
    `avatar_url` TEXT NULL COMMENT '头像URL',
    `preferred_language` ENUM('en', 'zh') DEFAULT 'en' COMMENT '首选语言',
    `email_verified` BOOLEAN DEFAULT FALSE COMMENT '邮箱是否已验证',
    `status` ENUM('active', 'inactive', 'suspended') DEFAULT 'active' COMMENT '用户状态',
    `registration_source` VARCHAR(100) NULL COMMENT '注册来源',
    `last_login_at` TIMESTAMP NULL COMMENT '最后登录时间',
    `last_active_at` TIMESTAMP NULL COMMENT '最后活跃时间',
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '注册时间',
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    INDEX `idx_clerk_id` (`clerk_id`),
    INDEX `idx_email` (`email`),
    INDEX `idx_status` (`status`),
    INDEX `idx_created_at` (`created_at`),
    INDEX `idx_last_active_at` (`last_active_at`)
) ENGINE=InnoDB COMMENT='用户基本信息表';

-- 2. 用户注册信息详细表
CREATE TABLE IF NOT EXISTS `user_registrations` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `user_id` INT NOT NULL COMMENT '用户ID',
    `registration_ip` VARCHAR(45) NULL COMMENT '注册IP地址',
    `user_agent` TEXT NULL COMMENT '用户代理信息',
    `referrer` TEXT NULL COMMENT '来源页面',
    `utm_source` VARCHAR(100) NULL COMMENT '推广来源',
    `utm_medium` VARCHAR(100) NULL COMMENT '推广媒介',
    `utm_campaign` VARCHAR(100) NULL COMMENT '推广活动',
    `device_type` VARCHAR(50) NULL COMMENT '设备类型',
    `browser` VARCHAR(100) NULL COMMENT '浏览器',
    `operating_system` VARCHAR(100) NULL COMMENT '操作系统',
    `location_country` VARCHAR(100) NULL COMMENT '国家',
    `location_city` VARCHAR(100) NULL COMMENT '城市',
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '注册时间',
    
    FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
    INDEX `idx_user_id` (`user_id`),
    INDEX `idx_registration_ip` (`registration_ip`),
    INDEX `idx_created_at` (`created_at`)
) ENGINE=InnoDB COMMENT='用户注册详细信息表';

-- 3. 用户保存的搜索表
CREATE TABLE IF NOT EXISTS `user_searches` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `user_id` INT NOT NULL COMMENT '用户ID',
    `search_name` VARCHAR(255) NOT NULL COMMENT '搜索名称',
    `search_data` JSON NOT NULL COMMENT '搜索数据（多边形坐标和筛选条件）',
    `search_type` ENUM('map_draw', 'filter_only', 'location_based') DEFAULT 'map_draw' COMMENT '搜索类型',
    `email_alerts` ENUM('off', 'daily', 'every_other_day', 'weekly') DEFAULT 'off' COMMENT '邮件提醒频率',
    `is_active` BOOLEAN DEFAULT TRUE COMMENT '是否激活',
    `last_check_time` TIMESTAMP NULL COMMENT '最后检查时间',
    `sent_listings` JSON NULL COMMENT '已发送的房源列表',
    `total_matches` INT DEFAULT 0 COMMENT '匹配房源总数',
    `last_match_count` INT DEFAULT 0 COMMENT '最后一次匹配数量',
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
    INDEX `idx_user_id` (`user_id`),
    INDEX `idx_email_alerts` (`email_alerts`),
    INDEX `idx_is_active` (`is_active`),
    INDEX `idx_last_check_time` (`last_check_time`),
    INDEX `idx_created_at` (`created_at`)
) ENGINE=InnoDB COMMENT='用户保存的搜索表';

-- 4. 邮件发送记录表
CREATE TABLE IF NOT EXISTS `email_logs` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `user_id` INT NOT NULL COMMENT '用户ID',
    `search_id` INT NULL COMMENT '相关搜索ID（如果是搜索提醒）',
    `email_type` ENUM('search_alert', 'welcome', 'verification', 'listing_share', 'newsletter', 'system') NOT NULL COMMENT '邮件类型',
    `recipient_email` VARCHAR(255) NOT NULL COMMENT '收件人邮箱',
    `subject` VARCHAR(500) NOT NULL COMMENT '邮件主题',
    `content_preview` TEXT NULL COMMENT '内容预览（前200字符）',
    `listings_count` INT DEFAULT 0 COMMENT '包含的房源数量',
    `status` ENUM('sent', 'failed', 'pending', 'delivered', 'opened', 'clicked') DEFAULT 'pending' COMMENT '发送状态',
    `error_message` TEXT NULL COMMENT '错误信息',
    `message_id` VARCHAR(255) NULL COMMENT '邮件服务商返回的消息ID',
    `sent_at` TIMESTAMP NULL COMMENT '发送时间',
    `delivered_at` TIMESTAMP NULL COMMENT '投递时间',
    `opened_at` TIMESTAMP NULL COMMENT '首次打开时间',
    `last_clicked_at` TIMESTAMP NULL COMMENT '最后点击时间',
    `click_count` INT DEFAULT 0 COMMENT '点击次数',
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    
    FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
    FOREIGN KEY (`search_id`) REFERENCES `user_searches`(`id`) ON DELETE SET NULL,
    INDEX `idx_user_id` (`user_id`),
    INDEX `idx_search_id` (`search_id`),
    INDEX `idx_email_type` (`email_type`),
    INDEX `idx_status` (`status`),
    INDEX `idx_sent_at` (`sent_at`),
    INDEX `idx_created_at` (`created_at`)
) ENGINE=InnoDB COMMENT='邮件发送记录表';

-- 5. 用户访问记录表
CREATE TABLE IF NOT EXISTS `user_activities` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `user_id` INT NULL COMMENT '用户ID（登录用户）',
    `session_id` VARCHAR(255) NOT NULL COMMENT '会话ID',
    `activity_type` ENUM('page_view', 'search', 'property_view', 'contact_form', 'email_sent', 'download', 'login', 'logout', 'registration') NOT NULL COMMENT '活动类型',
    `page_url` TEXT NULL COMMENT '页面URL',
    `page_title` VARCHAR(500) NULL COMMENT '页面标题',
    `referrer_url` TEXT NULL COMMENT '来源URL',
    `property_id` VARCHAR(50) NULL COMMENT '相关房源ID',
    `search_filters` JSON NULL COMMENT '搜索筛选条件',
    `user_agent` TEXT NULL COMMENT '用户代理',
    `ip_address` VARCHAR(45) NULL COMMENT 'IP地址',
    `device_type` VARCHAR(50) NULL COMMENT '设备类型',
    `browser` VARCHAR(100) NULL COMMENT '浏览器',
    `operating_system` VARCHAR(100) NULL COMMENT '操作系统',
    `screen_resolution` VARCHAR(20) NULL COMMENT '屏幕分辨率',
    `location_country` VARCHAR(100) NULL COMMENT '国家',
    `location_city` VARCHAR(100) NULL COMMENT '城市',
    `duration_seconds` INT NULL COMMENT '页面停留时间（秒）',
    `scroll_depth` DECIMAL(5,2) NULL COMMENT '滚动深度百分比',
    `is_bounce` BOOLEAN DEFAULT FALSE COMMENT '是否跳出',
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '访问时间',
    
    FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE SET NULL,
    INDEX `idx_user_id` (`user_id`),
    INDEX `idx_session_id` (`session_id`),
    INDEX `idx_activity_type` (`activity_type`),
    INDEX `idx_property_id` (`property_id`),
    INDEX `idx_ip_address` (`ip_address`),
    INDEX `idx_created_at` (`created_at`),
    INDEX `idx_user_activity` (`user_id`, `activity_type`, `created_at`)
) ENGINE=InnoDB COMMENT='用户访问活动记录表';

-- 6. 用户偏好设置表
CREATE TABLE IF NOT EXISTS `user_preferences` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `user_id` INT NOT NULL COMMENT '用户ID',
    `preference_key` VARCHAR(100) NOT NULL COMMENT '偏好设置键',
    `preference_value` TEXT NULL COMMENT '偏好设置值',
    `preference_type` ENUM('string', 'number', 'boolean', 'json') DEFAULT 'string' COMMENT '数据类型',
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
    UNIQUE KEY `unique_user_preference` (`user_id`, `preference_key`),
    INDEX `idx_user_id` (`user_id`),
    INDEX `idx_preference_key` (`preference_key`)
) ENGINE=InnoDB COMMENT='用户偏好设置表';

-- 7. 用户收藏房源表
CREATE TABLE IF NOT EXISTS `user_favorites` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `user_id` INT NOT NULL COMMENT '用户ID',
    `property_id` VARCHAR(50) NOT NULL COMMENT '房源ID',
    `property_data` JSON NULL COMMENT '房源快照数据',
    `notes` TEXT NULL COMMENT '用户备注',
    `is_active` BOOLEAN DEFAULT TRUE COMMENT '是否有效',
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '收藏时间',
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
    UNIQUE KEY `unique_user_property` (`user_id`, `property_id`),
    INDEX `idx_user_id` (`user_id`),
    INDEX `idx_property_id` (`property_id`),
    INDEX `idx_is_active` (`is_active`)
) ENGINE=InnoDB COMMENT='用户收藏房源表';

-- 8. 用户会话表
CREATE TABLE IF NOT EXISTS `user_sessions` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `user_id` INT NULL COMMENT '用户ID',
    `session_id` VARCHAR(255) NOT NULL COMMENT '会话ID',
    `ip_address` VARCHAR(45) NULL COMMENT 'IP地址',
    `user_agent` TEXT NULL COMMENT '用户代理',
    `device_fingerprint` VARCHAR(255) NULL COMMENT '设备指纹',
    `first_visit` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '首次访问时间',
    `last_activity` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '最后活动时间',
    `page_views` INT DEFAULT 0 COMMENT '页面浏览数',
    `is_authenticated` BOOLEAN DEFAULT FALSE COMMENT '是否已认证',
    `ended_at` TIMESTAMP NULL COMMENT '会话结束时间',
    
    FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE SET NULL,
    UNIQUE KEY `unique_session` (`session_id`),
    INDEX `idx_user_id` (`user_id`),
    INDEX `idx_ip_address` (`ip_address`),
    INDEX `idx_last_activity` (`last_activity`),
    INDEX `idx_is_authenticated` (`is_authenticated`)
) ENGINE=InnoDB COMMENT='用户会话表';

-- 插入一些示例偏好设置键值
INSERT INTO `user_preferences` (`user_id`, `preference_key`, `preference_value`, `preference_type`) VALUES
(1, 'email_notifications', 'true', 'boolean'),
(1, 'preferred_currency', 'CAD', 'string'),
(1, 'map_default_zoom', '12', 'number'),
(1, 'search_radius_km', '50', 'number'),
(1, 'price_range_max', '1000000', 'number')
ON DUPLICATE KEY UPDATE `preference_value` = VALUES(`preference_value`);

-- 创建视图：用户活动统计
CREATE OR REPLACE VIEW `user_activity_stats` AS
SELECT 
    u.id as user_id,
    u.email,
    u.name,
    COUNT(ua.id) as total_activities,
    COUNT(DISTINCT ua.session_id) as total_sessions,
    COUNT(CASE WHEN ua.activity_type = 'page_view' THEN 1 END) as page_views,
    COUNT(CASE WHEN ua.activity_type = 'property_view' THEN 1 END) as property_views,
    COUNT(CASE WHEN ua.activity_type = 'search' THEN 1 END) as searches,
    MAX(ua.created_at) as last_activity,
    u.created_at as registration_date,
    DATEDIFF(NOW(), u.created_at) as days_since_registration
FROM users u
LEFT JOIN user_activities ua ON u.id = ua.user_id
GROUP BY u.id, u.email, u.name, u.created_at;

-- 创建视图：邮件发送统计
CREATE OR REPLACE VIEW `email_stats` AS
SELECT 
    u.id as user_id,
    u.email,
    u.name,
    COUNT(el.id) as total_emails_sent,
    COUNT(CASE WHEN el.status = 'sent' THEN 1 END) as successful_emails,
    COUNT(CASE WHEN el.status = 'failed' THEN 1 END) as failed_emails,
    COUNT(CASE WHEN el.email_type = 'search_alert' THEN 1 END) as search_alerts,
    COUNT(CASE WHEN el.opened_at IS NOT NULL THEN 1 END) as emails_opened,
    COUNT(CASE WHEN el.click_count > 0 THEN 1 END) as emails_clicked,
    MAX(el.sent_at) as last_email_sent
FROM users u
LEFT JOIN email_logs el ON u.id = el.user_id
GROUP BY u.id, u.email, u.name;