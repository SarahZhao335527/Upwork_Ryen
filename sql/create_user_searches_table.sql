-- 创建用户搜索保存表
CREATE TABLE IF NOT EXISTS user_searches (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id VARCHAR(255) NOT NULL COMMENT 'Clerk用户ID',
    name VARCHAR(255) NOT NULL COMMENT '用户自定义的搜索名称',
    search_data JSON NOT NULL COMMENT '搜索数据（包含地图区域坐标和筛选条件）',
    email_alerts ENUM('off', 'daily', 'every_other_day') DEFAULT 'off' COMMENT '邮件提醒设置',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    INDEX idx_user_id (user_id),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户保存的搜索区域表';

-- 添加搜索数据示例结构注释
-- search_data JSON字段应包含以下结构：
-- {
--   "polygon": [
--     {"lat": 45.421532, "lng": -75.697189},
--     {"lat": 45.421532, "lng": -75.697189}
--   ],
--   "filters": {
--     "priceMin": 200000,
--     "priceMax": 800000,
--     "bedrooms": "2+",
--     "bathrooms": "1+",
--     "propertyType": ["House", "Condo"]
--   },
--   "mapCenter": {"lat": 45.421532, "lng": -75.697189},
--   "mapZoom": 12
-- }