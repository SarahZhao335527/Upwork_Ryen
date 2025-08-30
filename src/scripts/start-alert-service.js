#!/usr/bin/env node

const { runSearchAlerts } = require('./send-search-alerts');
const fs = require('fs').promises;
const path = require('path');

// 日志函数
function log(message, data = '') {
  const timestamp = new Date().toISOString();
  const logMessage = `[${timestamp}] [AlertService] ${message}`;
  console.log(logMessage, data);
  
  // 写入日志文件
  const logDir = path.join(__dirname, '../../logs');
  const logFile = path.join(logDir, `search-alerts-${new Date().toISOString().split('T')[0]}.log`);
  
  fs.mkdir(logDir, { recursive: true }).then(() => {
    return fs.appendFile(logFile, logMessage + (data ? ' ' + JSON.stringify(data) : '') + '\n');
  }).catch(err => {
    console.error('写入日志文件失败:', err);
  });
}

// 运行间隔配置 (默认每小时检查一次)
const CHECK_INTERVAL = parseInt(process.env.ALERT_CHECK_INTERVAL) || 60 * 60 * 1000; // 1小时

let isRunning = false;
let intervalId = null;

// 执行搜索提醒任务
async function executeAlerts() {
  if (isRunning) {
    log('搜索提醒任务正在运行中，跳过本次执行');
    return;
  }
  
  isRunning = true;
  
  try {
    log('开始执行搜索提醒任务...');
    await runSearchAlerts();
    log('搜索提醒任务完成');
  } catch (error) {
    log('搜索提醒任务执行失败:', error.message);
  } finally {
    isRunning = false;
  }
}

// 启动提醒服务
function startAlertService() {
  log(`启动搜索提醒服务，检查间隔: ${CHECK_INTERVAL / 1000 / 60} 分钟`);
  
  // 立即执行一次
  executeAlerts();
  
  // 设置定时器
  intervalId = setInterval(executeAlerts, CHECK_INTERVAL);
  
  // 处理进程退出
  process.on('SIGINT', () => {
    log('收到退出信号，正在关闭提醒服务...');
    stopAlertService();
    process.exit(0);
  });
  
  process.on('SIGTERM', () => {
    log('收到终止信号，正在关闭提醒服务...');
    stopAlertService();
    process.exit(0);
  });
  
  log('搜索提醒服务已启动');
}

// 停止提醒服务
function stopAlertService() {
  if (intervalId) {
    clearInterval(intervalId);
    intervalId = null;
    log('搜索提醒服务已停止');
  }
}

// 手动触发一次提醒检查
async function triggerManualCheck() {
  log('手动触发搜索提醒检查...');
  await executeAlerts();
}

// 命令行接口
if (require.main === module) {
  const command = process.argv[2];
  
  switch (command) {
    case 'start':
      startAlertService();
      break;
    case 'run-once':
      triggerManualCheck().then(() => {
        log('手动检查完成');
        process.exit(0);
      }).catch(error => {
        log('手动检查失败:', error.message);
        process.exit(1);
      });
      break;
    case 'stop':
      // 这个命令主要用于脚本中，实际停止需要通过进程信号
      stopAlertService();
      break;
    default:
      console.log(`
使用方法: node start-alert-service.js [command]

命令:
  start     - 启动搜索提醒服务 (持续运行)
  run-once  - 手动执行一次搜索提醒检查
  stop      - 停止搜索提醒服务

环境变量:
  ALERT_CHECK_INTERVAL - 检查间隔 (毫秒), 默认: 3600000 (1小时)
  DB_HOST             - 数据库主机
  DB_USER             - 数据库用户名
  DB_PASSWORD         - 数据库密码
  DB_NAME             - 数据库名称
  EMAIL_USER          - 邮件发送用户名
  EMAIL_PASS          - 邮件发送密码

示例:
  # 启动持续服务
  node start-alert-service.js start
  
  # 手动执行一次检查
  node start-alert-service.js run-once
  
  # 设置检查间隔为30分钟并启动
  ALERT_CHECK_INTERVAL=1800000 node start-alert-service.js start
      `);
      process.exit(1);
  }
}

module.exports = {
  startAlertService,
  stopAlertService,
  triggerManualCheck,
  executeAlerts
};