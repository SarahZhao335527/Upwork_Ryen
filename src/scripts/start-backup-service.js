// 启动用户行为备份服务
const { backupUserActions } = require('./backup-user-actions');
const path = require('path');
const fs = require('fs').promises;

// 日志文件路径
const LOG_DIR = path.join(process.cwd(), 'logs');
const LOG_FILE = path.join(LOG_DIR, `user-actions-backup-${new Date().toISOString().split('T')[0]}.log`);

// 确保日志目录存在
async function ensureLogDir() {
  try {
    await fs.access(LOG_DIR);
  } catch (error) {
    await fs.mkdir(LOG_DIR, { recursive: true });
    console.log('创建日志目录:', LOG_DIR);
  }
}

// 写入日志
async function writeLog(message) {
  const timestamp = new Date().toISOString();
  const logEntry = `[${timestamp}] ${message}\n`;
  
  // 输出到控制台
  console.log(logEntry.trim());
  
  // 写入日志文件
  try {
    await fs.appendFile(LOG_FILE, logEntry);
  } catch (error) {
    console.error('写入日志失败:', error);
  }
}

// 重定向控制台输出到日志文件
function redirectConsole() {
  const originalConsoleLog = console.log;
  const originalConsoleError = console.error;
  
  console.log = function() {
    const message = Array.from(arguments).join(' ');
    writeLog(`[INFO] ${message}`);
    originalConsoleLog.apply(console, arguments);
  };
  
  console.error = function() {
    const message = Array.from(arguments).join(' ');
    writeLog(`[ERROR] ${message}`);
    originalConsoleError.apply(console, arguments);
  };
}

// 主函数
async function main() {
  try {
    // 确保日志目录存在
    await ensureLogDir();
    
    // 重定向控制台输出
    redirectConsole();
    
    // 初始备份
    console.log('正在启动用户行为备份服务...');
    
    // 立即执行首次备份
    await backupUserActions();
    
    // 定时任务已经在 backup-user-actions.js 中设置
    console.log('用户行为备份服务已启动，每5分钟自动同步一次');
    
    // 防止脚本退出
    setInterval(() => {
      console.log('备份服务正在运行...');
    }, 60 * 60 * 1000); // 每小时输出一次日志
  } catch (error) {
    console.error('启动备份服务失败:', error);
  }
}

// 启动服务
main(); 