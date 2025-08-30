#!/usr/bin/env node

require('dotenv').config({ path: '.env.local' });
const mysql = require('mysql2/promise');

// User数据库配置
const userDbConfig = {
  host: process.env.DB_USER_HOST || process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER_USER || process.env.DB_USER || 'root',
  password: process.env.DB_USER_PASSWORD || process.env.DB_PASSWORD || '',
  database: process.env.DB_USER_NAME || 'User',
  port: parseInt(process.env.DB_USER_PORT || process.env.DB_PORT || '3306'),
  charset: 'utf8mb4',
  timezone: '+00:00'
};

// 测试User数据库连接和表结构
async function testUserDatabase() {
  let connection;
  
  try {
    console.log('🔄 测试User数据库连接...');
    connection = await mysql.createConnection(userDbConfig);
    console.log('✅ User数据库连接成功');
    
    // 检查数据库是否存在
    const [databases] = await connection.execute(`SHOW DATABASES LIKE "${process.env.DB_USER_NAME || 'User'}"`);
    if (databases.length === 0) {
      console.log('❌ User数据库不存在');
      console.log('请先运行: mysql -u [用户名] -p < sql/create_user_database.sql');
      return false;
    }
    
    console.log('✅ User数据库存在');
    
    // 检查表是否存在
    const expectedTables = [
      'users',
      'user_registrations', 
      'user_searches',
      'email_logs',
      'user_activities',
      'user_preferences',
      'user_favorites',
      'user_sessions'
    ];
    
    const [tables] = await connection.execute('SHOW TABLES');
    const existingTables = tables.map(row => Object.values(row)[0]);
    
    console.log('\n📋 检查数据表:');
    let allTablesExist = true;
    
    for (const table of expectedTables) {
      if (existingTables.includes(table)) {
        console.log(`✅ ${table} 表存在`);
      } else {
        console.log(`❌ ${table} 表不存在`);
        allTablesExist = false;
      }
    }
    
    if (!allTablesExist) {
      console.log('\n⚠️ 部分表不存在，请运行: mysql -u [用户名] -p User < sql/create_user_database.sql');
      return false;
    }
    
    // 检查视图
    const [views] = await connection.execute('SHOW FULL TABLES WHERE Table_type = "VIEW"');
    const existingViews = views.map(row => row.Tables_in_User);
    
    console.log('\n📊 检查视图:');
    const expectedViews = ['user_activity_stats', 'email_stats'];
    
    for (const view of expectedViews) {
      if (existingViews.includes(view)) {
        console.log(`✅ ${view} 视图存在`);
      } else {
        console.log(`❌ ${view} 视图不存在`);
      }
    }
    
    // 测试基本操作
    console.log('\n🧪 测试基本数据操作...');
    
    // 创建测试用户
    const testClerkId = 'test_clerk_' + Date.now();
    const testEmail = `test${Date.now()}@example.com`;
    
    try {
      const [insertResult] = await connection.execute(
        'INSERT INTO users (clerk_id, email, name, preferred_language) VALUES (?, ?, ?, ?)',
        [testClerkId, testEmail, 'Test User', 'en']
      );
      console.log('✅ 创建测试用户成功');
      
      const testUserId = insertResult.insertId;
      
      // 创建测试搜索
      const testSearchData = {
        polygon: [
          { lat: 45.4, lng: -75.7 },
          { lat: 45.5, lng: -75.7 },
          { lat: 45.5, lng: -75.6 },
          { lat: 45.4, lng: -75.6 }
        ],
        filters: {
          propertyTab: 'forSale',
          priceRange: { min: 200000, max: 800000 }
        }
      };
      
      await connection.execute(
        'INSERT INTO user_searches (user_id, search_name, search_data, email_alerts) VALUES (?, ?, ?, ?)',
        [testUserId, '测试搜索', JSON.stringify(testSearchData), 'daily']
      );
      console.log('✅ 创建测试搜索成功');
      
      // 记录测试活动
      await connection.execute(
        'INSERT INTO user_activities (user_id, session_id, activity_type, page_url) VALUES (?, ?, ?, ?)',
        [testUserId, 'test_session_' + Date.now(), 'page_view', '/test-page']
      );
      console.log('✅ 记录测试活动成功');
      
      // 记录测试邮件
      await connection.execute(
        'INSERT INTO email_logs (user_id, email_type, recipient_email, subject, status) VALUES (?, ?, ?, ?, ?)',
        [testUserId, 'search_alert', testEmail, 'Test Email', 'sent']
      );
      console.log('✅ 记录测试邮件成功');
      
      // 测试视图查询
      const [userStats] = await connection.execute(
        'SELECT * FROM user_activity_stats WHERE user_id = ?',
        [testUserId]
      );
      
      if (userStats.length > 0) {
        console.log('✅ 用户活动统计视图工作正常');
        console.log(`   - 总活动数: ${userStats[0].total_activities}`);
        console.log(`   - 页面浏览: ${userStats[0].page_views}`);
      }
      
      const [emailStats] = await connection.execute(
        'SELECT * FROM email_stats WHERE user_id = ?',
        [testUserId]
      );
      
      if (emailStats.length > 0) {
        console.log('✅ 邮件统计视图工作正常');
        console.log(`   - 总邮件数: ${emailStats[0].total_emails_sent}`);
        console.log(`   - 成功邮件: ${emailStats[0].successful_emails}`);
      }
      
      // 清理测试数据
      await connection.execute('DELETE FROM users WHERE id = ?', [testUserId]);
      console.log('✅ 清理测试数据完成');
      
    } catch (error) {
      console.log('❌ 测试数据操作失败:', error.message);
      return false;
    }
    
    console.log('\n🎉 User数据库测试全部通过！');
    
    // 显示数据库统计
    console.log('\n📊 数据库统计信息:');
    
    for (const table of expectedTables) {
      try {
        const [count] = await connection.execute(`SELECT COUNT(*) as count FROM ${table}`);
        console.log(`   - ${table}: ${count[0].count} 条记录`);
      } catch (error) {
        console.log(`   - ${table}: 查询失败`);
      }
    }
    
    return true;
    
  } catch (error) {
    console.log('❌ User数据库测试失败:', error.message);
    
    if (error.code === 'ER_BAD_DB_ERROR') {
      console.log('\n🔧 解决方案:');
      console.log('1. 数据库 "User" 不存在');
      console.log('2. 请运行: mysql -u [用户名] -p < sql/create_user_database.sql');
    } else if (error.code === 'ER_ACCESS_DENIED_ERROR') {
      console.log('\n🔧 解决方案:');
      console.log('1. 检查数据库用户名和密码');
      console.log('2. 确保用户有足够的权限');
    } else {
      console.log('\n🔧 请检查:');
      console.log('1. 数据库服务是否运行');
      console.log('2. 连接参数是否正确');
      console.log('3. 网络连接是否正常');
    }
    
    return false;
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

// 显示配置信息
function showConfiguration() {
  console.log('📋 当前User数据库配置:');
  console.log('  DB_USER_HOST:', userDbConfig.host);
  console.log('  DB_USER_USER:', userDbConfig.user);
  console.log('  DB_USER_PASSWORD:', userDbConfig.password ? '已设置' : '未设置');
  console.log('  DB_USER_DATABASE: User (固定)');
  console.log('  DB_USER_PORT:', userDbConfig.port);
  console.log('');
}

// 主函数
async function main() {
  console.log('🚀 User数据库测试工具\n');
  
  showConfiguration();
  
  const success = await testUserDatabase();
  
  if (success) {
    console.log('\n✅ 测试完成！User数据库已准备就绪。');
    console.log('\n📋 下一步可以:');
    console.log('1. 使用新的邮件提醒服务: npm run send-search-alerts-user-db');
    console.log('2. 通过API管理用户数据: /api/user-management');
    console.log('3. 查看用户活动和邮件统计');
  } else {
    console.log('\n❌ 测试失败！请根据上述提示解决问题。');
    process.exit(1);
  }
}

// 如果直接运行此脚本
if (require.main === module) {
  main().catch(error => {
    console.error('测试失败:', error);
    process.exit(1);
  });
}

module.exports = { testUserDatabase };