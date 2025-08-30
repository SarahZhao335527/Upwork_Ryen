CREATE TABLE `user-actions` (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id VARCHAR(255) COMMENT 'Clerk用户ID',
  action_type ENUM('login', 'logout', 'page_view', 'search', 'click', 'form_submit', 'property_view', 'contact_agent', 'save_property', 'share_property', 'apply_filter', 'download', 'email_signup') NOT NULL,
  action_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  description TEXT COMMENT '行为详细描述',
  page_url VARCHAR(255) COMMENT '行为发生的页面URL',
  component_id VARCHAR(100) COMMENT '触发行为的组件ID',
  ip_address VARCHAR(45),
  user_agent VARCHAR(255),
  session_id VARCHAR(255),
  additional_data JSON COMMENT '其他相关数据，JSON格式',
  INDEX idx_user_id (user_id),
  INDEX idx_action_type (action_type),
  INDEX idx_action_time (action_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci; 