const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

class SecurityMonitor {
  constructor() {
    this.dbConfig = {
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      ssl: process.env.NODE_ENV === 'production' ? {
        rejectUnauthorized: false
      } : false
    };
    
    this.logFile = path.join(__dirname, '../../logs/security-monitor.log');
    this.suspiciousPatterns = [
      /<script/i,
      /javascript:/i,
      /on\w+\s*=/i,
      /union\s+select/i,
      /drop\s+table/i,
      /delete\s+from/i,
      /insert\s+into/i,
      /update\s+set/i,
      /exec\s*\(/i,
      /eval\s*\(/i
    ];
  }

  async logSecurityEvent(event, details) {
    const timestamp = new Date().toISOString();
    const logEntry = `[${timestamp}] ${event}: ${JSON.stringify(details)}\n`;
    
    try {
      fs.appendFileSync(this.logFile, logEntry);
    } catch (error) {
      console.error('写入安全日志失败:', error);
    }
  }

  async checkDatabaseConnections() {
    try {
      const connection = await mysql.createConnection(this.dbConfig);
      
      // 检查当前连接数
      const [connections] = await connection.execute(
        'SHOW STATUS LIKE "Threads_connected"'
      );
      
      const activeConnections = parseInt(connections[0].Value);
      
      if (activeConnections > 50) {
        await this.logSecurityEvent('WARNING', {
          type: 'high_database_connections',
          count: activeConnections,
          threshold: 50
        });
      }
      
      await connection.end();
    } catch (error) {
      await this.logSecurityEvent('ERROR', {
        type: 'database_connection_failed',
        error: error.message
      });
    }
  }

  async checkUserActions() {
    try {
      const connection = await mysql.createConnection(this.dbConfig);
      
      // 检查最近1小时内的异常用户行为
      const [recentActions] = await connection.execute(`
        SELECT user_id, action_type, COUNT(*) as count, MAX(created_at) as last_action
        FROM user_actions 
        WHERE created_at >= DATE_SUB(NOW(), INTERVAL 1 HOUR)
        GROUP BY user_id, action_type
        HAVING count > 100
        ORDER BY count DESC
      `);
      
      for (const action of recentActions) {
        await this.logSecurityEvent('SUSPICIOUS_ACTIVITY', {
          type: 'high_frequency_actions',
          user_id: action.user_id,
          action_type: action.action_type,
          count: action.count,
          last_action: action.last_action
        });
      }
      
      await connection.end();
    } catch (error) {
      await this.logSecurityEvent('ERROR', {
        type: 'user_actions_check_failed',
        error: error.message
      });
    }
  }

  async checkFailedLogins() {
    try {
      const connection = await mysql.createConnection(this.dbConfig);
      
      // 检查最近30分钟内的失败登录
      const [failedLogins] = await connection.execute(`
        SELECT ip_address, COUNT(*) as failed_attempts
        FROM user_actions 
        WHERE action_type = 'login_failed' 
        AND created_at >= DATE_SUB(NOW(), INTERVAL 30 MINUTE)
        GROUP BY ip_address
        HAVING failed_attempts > 5
      `);
      
      for (const login of failedLogins) {
        await this.logSecurityEvent('BRUTE_FORCE_ATTEMPT', {
          type: 'multiple_failed_logins',
          ip_address: login.ip_address,
          failed_attempts: login.failed_attempts
        });
      }
      
      await connection.end();
    } catch (error) {
      await this.logSecurityEvent('ERROR', {
        type: 'failed_logins_check_failed',
        error: error.message
      });
    }
  }

  validateInput(input) {
    if (!input || typeof input !== 'string') {
      return false;
    }
    
    // 检查可疑模式
    for (const pattern of this.suspiciousPatterns) {
      if (pattern.test(input)) {
        return false;
      }
    }
    
    return true;
  }

  async scanForSuspiciousFiles() {
    const publicDir = path.join(__dirname, '../../public');
    const suspiciousExtensions = ['.php', '.asp', '.aspx', '.jsp', '.exe', '.bat', '.sh'];
    
    try {
      const files = fs.readdirSync(publicDir, { recursive: true });
      
      for (const file of files) {
        if (typeof file === 'string') {
          const ext = path.extname(file).toLowerCase();
          if (suspiciousExtensions.includes(ext)) {
            await this.logSecurityEvent('SUSPICIOUS_FILE', {
              type: 'suspicious_file_extension',
              file: file,
              extension: ext
            });
          }
        }
      }
    } catch (error) {
      await this.logSecurityEvent('ERROR', {
        type: 'file_scan_failed',
        error: error.message
      });
    }
  }

  async runSecurityCheck() {
    console.log('开始安全监控检查...');
    
    await this.checkDatabaseConnections();
    await this.checkUserActions();
    await this.checkFailedLogins();
    await this.scanForSuspiciousFiles();
    
    console.log('安全监控检查完成');
  }
}

// 如果直接运行此脚本
if (require.main === module) {
  require('dotenv').config({ path: '.env.local' });
  
  const monitor = new SecurityMonitor();
  monitor.runSecurityCheck()
    .then(() => {
      console.log('安全检查完成');
      process.exit(0);
    })
    .catch(error => {
      console.error('安全检查失败:', error);
      process.exit(1);
    });
}

module.exports = SecurityMonitor; 