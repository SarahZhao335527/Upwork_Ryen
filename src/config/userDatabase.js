import mysql from 'mysql2/promise';

// User数据库连接配置
export const createUserDatabasePool = () => {
  return mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '3306'),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_USER_NAME || 'User', // 使用环境变量或默认值
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 20,
    acquireTimeout: 60000,
    timeout: 60000,
    reconnect: true,
    charset: 'utf8mb4',
    timezone: '+00:00'
  });
};

// 创建User数据库连接池
export const userDbPool = createUserDatabasePool();

// 用户相关的数据库操作类
export class UserDatabase {
  constructor() {
    this.pool = userDbPool;
  }

  // 获取连接
  async getConnection() {
    return await this.pool.getConnection();
  }

  // 创建用户
  async createUser(userData) {
    const connection = await this.getConnection();
    try {
      const {
        clerk_id,
        email,
        name,
        phone = null,
        avatar_url = null,
        preferred_language = 'en',
        registration_source = null
      } = userData;

      const [result] = await connection.execute(
        `INSERT INTO users (clerk_id, email, name, phone, avatar_url, preferred_language, registration_source, last_active_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, NOW())`,
        [clerk_id, email, name, phone, avatar_url, preferred_language, registration_source]
      );
      return { success: true, userId: result.insertId };
    } catch (error) {
      console.error('创建用户失败:', error);
      return { success: false, error: error.message };
    } finally {
      connection.release();
    }
  }

  // 根据clerk_id获取用户
  async getUserByClerkId(clerk_id) {
    const connection = await this.getConnection();
    try {
      const [rows] = await connection.execute(
        'SELECT * FROM users WHERE clerk_id = ?',
        [clerk_id]
      );
      return rows[0] || null;
    } catch (error) {
      console.error('获取用户失败:', error);
      return null;
    } finally {
      connection.release();
    }
  }

  // 更新用户最后活跃时间
  async updateLastActive(userId) {
    const connection = await this.getConnection();
    try {
      await connection.execute(
        'UPDATE users SET last_active_at = NOW() WHERE id = ?',
        [userId]
      );
    } catch (error) {
      console.error('更新用户活跃时间失败:', error);
    } finally {
      connection.release();
    }
  }

  // 记录用户活动
  async logUserActivity(activityData) {
    const connection = await this.getConnection();
    try {
      const {
        user_id = null,
        session_id,
        activity_type,
        page_url = null,
        page_title = null,
        referrer_url = null,
        property_id = null,
        search_filters = null,
        user_agent = null,
        ip_address = null,
        device_type = null,
        browser = null,
        operating_system = null
      } = activityData;

      await connection.execute(
        `INSERT INTO user_activities 
         (user_id, session_id, activity_type, page_url, page_title, referrer_url, 
          property_id, search_filters, user_agent, ip_address, device_type, browser, operating_system)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [user_id, session_id, activity_type, page_url, page_title, referrer_url,
         property_id, search_filters ? JSON.stringify(search_filters) : null,
         user_agent, ip_address, device_type, browser, operating_system]
      );

      return { success: true };
    } catch (error) {
      console.error('记录用户活动失败:', error);
      return { success: false, error: error.message };
    } finally {
      connection.release();
    }
  }

  // 记录邮件发送
  async logEmailSent(emailData) {
    const connection = await this.getConnection();
    try {
      const {
        user_id,
        search_id = null,
        email_type,
        recipient_email,
        subject,
        content_preview = null,
        listings_count = 0,
        message_id = null
      } = emailData;

      const [result] = await connection.execute(
        `INSERT INTO email_logs 
         (user_id, search_id, email_type, recipient_email, subject, content_preview, 
          listings_count, message_id, status, sent_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'sent', NOW())`,
        [user_id, search_id, email_type, recipient_email, subject, 
         content_preview, listings_count, message_id]
      );

      return { success: true, emailLogId: result.insertId };
    } catch (error) {
      console.error('记录邮件发送失败:', error);
      return { success: false, error: error.message };
    } finally {
      connection.release();
    }
  }

  // 保存用户搜索
  async saveUserSearch(searchData) {
    const connection = await this.getConnection();
    try {
      const {
        user_id,
        search_name,
        search_data,
        search_type = 'map_draw',
        email_alerts = 'off'
      } = searchData;

      const [result] = await connection.execute(
        `INSERT INTO user_searches 
         (user_id, search_name, search_data, search_type, email_alerts)
         VALUES (?, ?, ?, ?, ?)`,
        [user_id, search_name, JSON.stringify(search_data), search_type, email_alerts]
      );

      return { success: true, searchId: result.insertId };
    } catch (error) {
      console.error('保存用户搜索失败:', error);
      return { success: false, error: error.message };
    } finally {
      connection.release();
    }
  }

  // 获取用户的搜索列表
  async getUserSearches(userId) {
    const connection = await this.getConnection();
    try {
      const [rows] = await connection.execute(
        'SELECT * FROM user_searches WHERE user_id = ? AND is_active = TRUE ORDER BY created_at DESC',
        [userId]
      );
      return rows;
    } catch (error) {
      console.error('获取用户搜索失败:', error);
      return [];
    } finally {
      connection.release();
    }
  }

  // 获取需要发送邮件提醒的搜索
  async getSearchesForEmailAlerts() {
    const connection = await this.getConnection();
    try {
      const [rows] = await connection.execute(
        `SELECT us.*, u.email, u.name as user_name
         FROM user_searches us
         JOIN users u ON us.user_id = u.id
         WHERE us.email_alerts IN ('daily', 'every_other_day', 'weekly')
         AND us.is_active = TRUE
         AND u.status = 'active'
         AND u.email IS NOT NULL`
      );
      return rows;
    } catch (error) {
      console.error('获取邮件提醒搜索失败:', error);
      return [];
    } finally {
      connection.release();
    }
  }

  // 更新搜索的检查时间
  async updateSearchCheckTime(searchId) {
    const connection = await this.getConnection();
    try {
      await connection.execute(
        'UPDATE user_searches SET last_check_time = NOW() WHERE id = ?',
        [searchId]
      );
      return { success: true };
    } catch (error) {
      console.error('更新搜索检查时间失败:', error);
      return { success: false, error: error.message };
    } finally {
      connection.release();
    }
  }

  // 获取用户活动统计
  async getUserActivityStats(userId) {
    const connection = await this.getConnection();
    try {
      const [rows] = await connection.execute(
        'SELECT * FROM user_activity_stats WHERE user_id = ?',
        [userId]
      );
      return rows[0] || null;
    } catch (error) {
      console.error('获取用户活动统计失败:', error);
      return null;
    } finally {
      connection.release();
    }
  }

  // 获取用户邮件统计
  async getUserEmailStats(userId) {
    const connection = await this.getConnection();
    try {
      const [rows] = await connection.execute(
        'SELECT * FROM email_stats WHERE user_id = ?',
        [userId]
      );
      return rows[0] || null;
    } catch (error) {
      console.error('获取用户邮件统计失败:', error);
      return null;
    } finally {
      connection.release();
    }
  }

  // 关闭连接池
  async close() {
    await this.pool.end();
  }
}

// 默认导出User数据库实例
export const userDb = new UserDatabase();