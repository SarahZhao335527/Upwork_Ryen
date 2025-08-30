-- 创建用户表
CREATE TABLE IF NOT EXISTS users (
    clerk_id VARCHAR(255) PRIMARY KEY COMMENT 'Clerk用户ID',
    email VARCHAR(255) NOT NULL COMMENT '用户邮箱',
    name VARCHAR(255) NOT NULL COMMENT '用户名称',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    INDEX idx_email (email),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户基本信息表';