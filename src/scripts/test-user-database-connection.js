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

async function testUserDatabaseConnection() {
  let connection;
  
  try {
    console.log('🔄 测试User数据库连接...');
    console.log('📋 数据库配置:', {
      host: userDbConfig.host,
      port: userDbConfig.port,
      user: userDbConfig.user,
      database: userDbConfig.database
    });
    
    connection = await mysql.createConnection(userDbConfig);
    console.log('✅ User数据库连接成功');
    
    // 检查数据库是否存在
    const [databases] = await connection.execute(`SHOW DATABASES LIKE "${process.env.DB_USER_NAME || 'User'}"`);
    if (databases.length === 0) {
      console.log('❌ User数据库不存在');
      return false;
    }
    
    console.log('✅ User数据库存在');
    
    // 检查主要表是否存在
    const expectedTables = [
      'users',
      'user_searches', 
      'user_activities',
      'user_actions_backup',
      'email_logs'
    ];
    
    const [tables] = await connection.execute('SHOW TABLES');
    const existingTables = tables.map(row => Object.values(row)[0]);
    
    console.log('\n📋 检查数据表:');
    let allTablesExist = true;
    
    for (const table of expectedTables) {
      if (existingTables.includes(table)) {
        const [count] = await connection.execute(`SELECT COUNT(*) as count FROM ${table}`);
        console.log(`✅ ${table} 表存在 (${count[0].count} 条记录)`);
      } else {
        console.log(`❌ ${table} 表不存在`);
        allTablesExist = false;
      }
    }
    
    if (allTablesExist) {
      console.log('\n✅ 所有必需的表都存在');
    } else {
      console.log('\n⚠️ 部分表不存在，可能需要创建');
    }
    
    // 测试查询
    console.log('\n🔍 测试查询功能:');
    
    // 测试用户查询
    try {
      const [users] = await connection.execute('SELECT COUNT(*) as count FROM users');
      console.log(`✅ 用户查询成功: ${users[0].count} 个用户`);
    } catch (error) {
      console.log(`❌ 用户查询失败: ${error.message}`);
    }
    
    // 测试搜索查询
    try {
      const [searches] = await connection.execute('SELECT COUNT(*) as count FROM user_searches');
      console.log(`✅ 搜索查询成功: ${searches[0].count} 条搜索记录`);
    } catch (error) {
      console.log(`❌ 搜索查询失败: ${error.message}`);
    }
    
    // 测试活动查询
    try {
      const [activities] = await connection.execute('SELECT COUNT(*) as count FROM user_activities');
      console.log(`✅ 活动查询成功: ${activities[0].count} 条活动记录`);
    } catch (error) {
      console.log(`❌ 活动查询失败: ${error.message}`);
    }
    
    return true;
    
  } catch (error) {
    console.error('❌ 测试失败:', error.message);
    return false;
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

// 运行测试
testUserDatabaseConnection().then(success => {
  if (success) {
    console.log('\n🎉 User数据库测试完成！');
  } else {
    console.log('\n💥 User数据库测试失败！');
    process.exit(1);
  }
}); 