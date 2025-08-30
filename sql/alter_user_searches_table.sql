-- 更新user_searches表结构以支持邮件提醒功能

-- 1. 修改user_id字段为clerk_id以保持一致性
ALTER TABLE user_searches CHANGE COLUMN user_id clerk_id VARCHAR(255) NOT NULL COMMENT 'Clerk用户ID';

-- 2. 修改name字段为search_name以更明确
ALTER TABLE user_searches CHANGE COLUMN name search_name VARCHAR(255) NOT NULL COMMENT '用户自定义的搜索名称';

-- 3. 添加最后检查时间字段，用于邮件提醒调度
ALTER TABLE user_searches ADD COLUMN last_check_time TIMESTAMP NULL COMMENT '最后检查时间，用于邮件提醒调度' AFTER email_alerts;

-- 4. 添加发送列表追踪字段（JSON格式），用于记录已发送过的房源ID，避免重复发送
ALTER TABLE user_searches ADD COLUMN sent_listings JSON NULL COMMENT '已发送的房源列表，避免重复发送' AFTER last_check_time;

-- 5. 更新索引
ALTER TABLE user_searches DROP INDEX idx_user_id;
ALTER TABLE user_searches ADD INDEX idx_clerk_id (clerk_id);
ALTER TABLE user_searches ADD INDEX idx_email_alerts (email_alerts);
ALTER TABLE user_searches ADD INDEX idx_last_check_time (last_check_time);

-- 6. 添加外键约束（如果users表存在）
-- ALTER TABLE user_searches ADD CONSTRAINT fk_user_searches_clerk_id 
-- FOREIGN KEY (clerk_id) REFERENCES users(clerk_id) ON DELETE CASCADE;