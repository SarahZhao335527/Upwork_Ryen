// 用户行为数据备份脚本
// 将useraction.js中的数据备份到MySQL数据库的user_actions_backup表中

const fs = require('fs/promises');
const path = require('path');
const mysql = require('mysql2/promise');
const dotenv = require('dotenv');

// 加载环境变量，优先尝试加载.env.local
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });
// 如果.env.local不存在，尝试加载.env
if (!process.env.DB_HOST) {
  dotenv.config();
}

// 记录环境变量加载情况
console.log('数据库配置:', {
  host: process.env.DB_USER_HOST || process.env.DB_HOST || '未设置',
  database: process.env.DB_USER_NAME || 'User',
  port: process.env.DB_USER_PORT || process.env.DB_PORT || '未设置'
});

// 用户行为数据文件路径
const USER_ACTIONS_FILE = path.join(process.cwd(), 'src', 'data', 'useraction.js');

// 数据库配置 - 改为User数据库
const dbConfig = {
  host: process.env.DB_USER_HOST || process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER_USER || process.env.DB_USER || 'root',
  password: process.env.DB_USER_PASSWORD || process.env.DB_PASSWORD || '',
  database: process.env.DB_USER_NAME || 'User', // 使用环境变量或默认值
  port: parseInt(process.env.DB_USER_PORT || process.env.DB_PORT || '3306', 10),
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
};

/**
 * 连接数据库
 * @returns {Promise<mysql.Pool>} 数据库连接池
 */
async function connectToDatabase() {
  try {
    const pool = mysql.createPool(dbConfig);
    console.log('数据库连接成功');
    return pool;
  } catch (error) {
    console.error('数据库连接失败:', error);
    throw error;
  }
}

/**
 * 创建user_actions_backup表（如果不存在）
 * @param {mysql.Pool} pool 数据库连接池
 */
async function createBackupTableIfNotExists(pool) {
  const createTableSQL = `
    CREATE TABLE IF NOT EXISTS user_actions_backup (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id VARCHAR(255) DEFAULT NULL,
      action_type VARCHAR(50) NOT NULL,
      action_time DATETIME NOT NULL,
      description TEXT,
      page_url VARCHAR(255),
      component_id VARCHAR(255),
      ip_address VARCHAR(50),
      user_agent TEXT,
      session_id VARCHAR(255),
      additional_data JSON,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `;

  try {
    await pool.execute(createTableSQL);
    console.log('已确保user_actions_backup表存在');
  } catch (error) {
    console.error('创建备份表失败:', error);
    throw error;
  }
}

/**
 * 读取当前的用户行为数据
 * @returns {Promise<Array>} 用户行为数据数组
 */
async function readUserActions() {
  try {
    // 检查文件是否存在
    try {
      await fs.access(USER_ACTIONS_FILE);
    } catch (error) {
      console.error('用户行为数据文件不存在:', error);
      return [];
    }

    // 读取文件内容
    const fileContent = await fs.readFile(USER_ACTIONS_FILE, 'utf-8');
    
    // 提取数组内容
    const match = fileContent.match(/export const userActions = (\[[\s\S]*?\]);/);
    if (match && match[1]) {
      // 将JS对象格式转换为JSON格式，然后解析
      const jsonStr = match[1]
        .replace(/([{,]\s*)(\w+):/g, '$1"$2":') // 给对象键添加引号
        .replace(/'/g, '"'); // 将单引号替换为双引号
      
      try {
        return JSON.parse(jsonStr);
      } catch (e) {
        console.error('解析用户行为数据失败:', e);
        return [];
      }
    }
    
    return [];
  } catch (error) {
    console.error('读取用户行为数据失败:', error);
    return [];
  }
}

/**
 * 获取数据库中已同步的最后一条记录ID
 * @param {mysql.Pool} pool 数据库连接池
 * @returns {Promise<number>} 最后同步的记录ID
 */
async function getLastSyncedId(pool) {
  try {
    const [rows] = await pool.execute('SELECT MAX(id) as last_id FROM user_actions_backup');
    return rows[0].last_id || 0;
  } catch (error) {
    console.error('获取最后同步ID失败:', error);
    return 0;
  }
}

/**
 * 将additional_data对象转换为JSON字符串
 * @param {Object} data 附加数据对象
 * @returns {string} JSON字符串
 */
function formatAdditionalData(data) {
  if (!data) return null;
  return JSON.stringify(data);
}

/**
 * 将用户行为数据同步到数据库
 * @param {mysql.Pool} pool 数据库连接池
 * @param {Array} actions 用户行为数据数组
 * @param {number} lastSyncedId 最后同步的ID
 */
async function syncUserActionsToDatabase(pool, actions, lastSyncedId) {
  if (actions.length === 0) {
    console.log('没有新的用户行为需要同步');
    return;
  }

  // 过滤出需要同步的新记录
  const newActions = actions.filter(action => action.id > lastSyncedId);
  
  if (newActions.length === 0) {
    console.log('没有新的用户行为需要同步');
    return;
  }

  console.log(`发现 ${newActions.length} 条新的用户行为记录待同步`);

  const insertSQL = `
    INSERT INTO user_actions_backup (
      id, user_id, action_type, action_time, description, 
      page_url, component_id, ip_address, user_agent, 
      session_id, additional_data
    ) VALUES ?
    ON DUPLICATE KEY UPDATE
      user_id = VALUES(user_id),
      action_type = VALUES(action_type),
      action_time = VALUES(action_time),
      description = VALUES(description),
      page_url = VALUES(page_url),
      component_id = VALUES(component_id),
      ip_address = VALUES(ip_address),
      user_agent = VALUES(user_agent),
      session_id = VALUES(session_id),
      additional_data = VALUES(additional_data)
  `;

  try {
    // 准备批量插入的数据
    const values = newActions.map(action => [
      action.id,
      action.user_id || null,  // 确保当user_id为undefined或空字符串时设为null
      action.action_type,
      new Date(action.action_time),
      action.description,
      action.page_url,
      action.component_id,
      action.ip_address,
      action.user_agent,
      action.session_id,
      formatAdditionalData(action.additional_data)
    ]);

    // 执行批量插入
    const [result] = await pool.query(insertSQL, [values]);
    console.log(`成功同步 ${result.affectedRows} 条用户行为记录到数据库`);
  } catch (error) {
    console.error('同步用户行为到数据库失败:', error);
    throw error;
  }
}

/**
 * 主函数：执行备份操作
 */
async function backupUserActions() {
  let pool;
  
  try {
    // 连接数据库
    pool = await connectToDatabase();
    
    // 确保备份表存在
    await createBackupTableIfNotExists(pool);
    
    // 获取最后同步的ID
    const lastSyncedId = await getLastSyncedId(pool);
    console.log('最后同步的记录ID:', lastSyncedId);
    
    // 读取用户行为数据
    const userActions = await readUserActions();
    console.log(`共读取 ${userActions.length} 条用户行为记录`);
    
    // 同步数据到数据库
    await syncUserActionsToDatabase(pool, userActions, lastSyncedId);
    
    console.log('用户行为数据备份完成');
  } catch (error) {
    console.error('备份用户行为数据失败:', error);
  } finally {
    // 关闭数据库连接
    if (pool) {
      await pool.end();
      console.log('数据库连接已关闭');
    }
  }
}

// 如果直接运行脚本，执行备份操作
if (require.main === module) {
  backupUserActions();
}

// 设置定时任务，每5分钟同步一次
const SYNC_INTERVAL = 5 * 60 * 1000; // 5分钟
setInterval(backupUserActions, SYNC_INTERVAL);

module.exports = {
  backupUserActions
}; 