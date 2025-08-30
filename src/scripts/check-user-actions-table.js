const mysql = require('mysql2/promise');
require('dotenv').config({ path: '.env.local' });

async function checkUserActionsTable() {
  console.log('开始检查 user-actions 表...');
  
  let connection;
  try {
    // 连接到数据库
    console.log('连接到数据库...');
    console.log('数据库配置:', {
      host: process.env.DB_USER_HOST || process.env.DB_HOST,
      port: process.env.DB_USER_PORT || process.env.DB_PORT,
      user: process.env.DB_USER_USER || process.env.DB_USER,
      database: process.env.DB_USER_NAME || 'User',
    });
    
    connection = await mysql.createConnection({
      host: process.env.DB_USER_HOST || process.env.DB_HOST,
      port: parseInt(process.env.DB_USER_PORT || process.env.DB_PORT),
      user: process.env.DB_USER_USER || process.env.DB_USER,
      password: process.env.DB_USER_PASSWORD || process.env.DB_PASSWORD,
      database: process.env.DB_USER_NAME || 'User'
    });
    
    console.log('数据库连接成功');
    
    // 检查表是否存在 - 使用正确的表名 user-actions
    const [tables] = await connection.execute(
      `SHOW TABLES LIKE 'user-actions'`
    );
    
    if (tables.length === 0) {
      console.log('user-actions 表不存在，准备创建...');
      
      // 创建表 - 使用正确的表名 user-actions
      await connection.execute(`
        CREATE TABLE \`user-actions\` (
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
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
      `);
      
      console.log('user-actions 表创建成功');
    } else {
      console.log('user-actions 表已存在');
      
      // 检查表结构
      const [columns] = await connection.execute(
        `SHOW COLUMNS FROM \`user-actions\``
      );
      
      console.log('表结构:', columns.map(col => col.Field));
      
      // 检查表中的数据
      const [count] = await connection.execute(
        `SELECT COUNT(*) as count FROM \`user-actions\``
      );
      
      console.log(`表中有 ${count[0].count} 条记录`);
      
      if (count[0].count > 0) {
        const [records] = await connection.execute(
          `SELECT * FROM \`user-actions\` ORDER BY action_time DESC LIMIT 5`
        );
        
        console.log('最近5条记录:', records);
      }
    }
    
    // 测试插入数据
    console.log('测试插入数据...');
    
    const [result] = await connection.execute(
      `INSERT INTO \`user-actions\` (
        user_id, action_type, description, page_url, 
        ip_address, user_agent, session_id
      ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        'test-user-id',
        'page_view',
        '测试记录',
        'http://localhost:3000/test',
        '127.0.0.1',
        'Test Script',
        'test-session-id'
      ]
    );
    
    console.log('测试数据插入成功:', result);
    
    console.log('检查完成');
  } catch (error) {
    console.error('检查失败:', error);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

checkUserActionsTable(); 