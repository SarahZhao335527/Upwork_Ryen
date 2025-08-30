#!/usr/bin/env node

const mysql = require('mysql2/promise');
const path = require('path');

// 数据库配置
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'redahomes',
  port: process.env.DB_PORT || 3306,
  charset: 'utf8mb4',
  timezone: '+00:00'
};

// 测试数据库连接和表结构
async function testDatabaseConnection() {
  let connection;
  
  try {
    console.log('🔄 测试数据库连接...');
    connection = await mysql.createConnection(dbConfig);
    console.log('✅ 数据库连接成功');
    
    // 检查users表
    try {
      const [userRows] = await connection.execute('SELECT COUNT(*) as count FROM users');
      console.log(`✅ users表存在，包含 ${userRows[0].count} 条记录`);
    } catch (error) {
      console.log('❌ users表不存在，请先运行: sql/create_users_table.sql');
    }
    
    // 检查user_searches表
    try {
      const [searchRows] = await connection.execute('SELECT COUNT(*) as count FROM user_searches');
      console.log(`✅ user_searches表存在，包含 ${searchRows[0].count} 条记录`);
      
      // 检查表结构
      const [columns] = await connection.execute(`
        SELECT COLUMN_NAME, COLUMN_TYPE, IS_NULLABLE, COLUMN_DEFAULT 
        FROM INFORMATION_SCHEMA.COLUMNS 
        WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'user_searches'
        ORDER BY ORDINAL_POSITION
      `, [dbConfig.database]);
      
      console.log('\n📋 user_searches表结构:');
      columns.forEach(col => {
        console.log(`  - ${col.COLUMN_NAME}: ${col.COLUMN_TYPE} ${col.IS_NULLABLE === 'NO' ? '(NOT NULL)' : '(可空)'}`);
      });
      
      // 检查是否需要运行alter脚本
      const hasLastCheckTime = columns.some(col => col.COLUMN_NAME === 'last_check_time');
      const hasClerkId = columns.some(col => col.COLUMN_NAME === 'clerk_id');
      const hasSearchName = columns.some(col => col.COLUMN_NAME === 'search_name');
      
      if (!hasLastCheckTime || !hasClerkId || !hasSearchName) {
        console.log('\n⚠️  表结构需要更新，请运行: sql/alter_user_searches_table.sql');
        console.log('缺少字段:');
        if (!hasLastCheckTime) console.log('  - last_check_time');
        if (!hasClerkId) console.log('  - clerk_id (可能叫user_id)');
        if (!hasSearchName) console.log('  - search_name (可能叫name)');
      } else {
        console.log('✅ 表结构完整');
      }
      
    } catch (error) {
      console.log('❌ user_searches表不存在，请先运行: sql/create_user_searches_table.sql');
    }
    
    // 检查listings表
    try {
      const [listingRows] = await connection.execute('SELECT COUNT(*) as count FROM listings_summary LIMIT 1');
      console.log(`✅ listings表存在`);
      
      // 检查关键字段
      const [listingColumns] = await connection.execute(`
        SELECT COLUMN_NAME 
        FROM INFORMATION_SCHEMA.COLUMNS 
                  WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'listings_summary'
        AND COLUMN_NAME IN ('OriginalEntryTimestamp', 'SoldEntryTimestamp', 'latitude', 'longitude', 'MlsStatus')
      `, [dbConfig.database]);
      
      const requiredFields = ['OriginalEntryTimestamp', 'SoldEntryTimestamp', 'latitude', 'longitude', 'MlsStatus'];
      const existingFields = listingColumns.map(col => col.COLUMN_NAME);
      const missingFields = requiredFields.filter(field => !existingFields.includes(field));
      
      if (missingFields.length > 0) {
        console.log('⚠️  listings表缺少关键字段:', missingFields.join(', '));
      } else {
        console.log('✅ listings表包含所有必需字段');
      }
      
    } catch (error) {
      console.log('❌ listings表不存在或无法访问');
    }
    
  } catch (error) {
    console.log('❌ 数据库连接失败:', error.message);
    console.log('\n请检查以下环境变量:');
    console.log('  DB_HOST:', process.env.DB_HOST || '(未设置，使用默认值localhost)');
    console.log('  DB_USER:', process.env.DB_USER || '(未设置，使用默认值root)');
    console.log('  DB_PASSWORD:', process.env.DB_PASSWORD ? '(已设置)' : '(未设置)');
    console.log('  DB_NAME:', process.env.DB_NAME || '(未设置，使用默认值redahomes)');
    console.log('  DB_PORT:', process.env.DB_PORT || '(未设置，使用默认值3306)');
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

// 测试邮件配置
function testEmailConfiguration() {
  console.log('\n📧 测试邮件配置:');
  console.log('  EMAIL_USER:', process.env.EMAIL_USER || '(未设置)');
  console.log('  EMAIL_PASS:', process.env.EMAIL_PASS ? '(已设置)' : '(未设置，将使用默认密码)');
  
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.log('⚠️  建议设置EMAIL_USER和EMAIL_PASS环境变量');
  } else {
    console.log('✅ 邮件配置已设置');
  }
}

// 创建测试用户搜索数据
async function createTestUserSearch() {
  let connection;
  
  try {
    console.log('\n🧪 创建测试用户搜索数据...');
    connection = await mysql.createConnection(dbConfig);
    
    // 检查是否已存在测试用户
    const [existingUsers] = await connection.execute(
      'SELECT * FROM users WHERE email = ?', 
      ['test@example.com']
    );
    
    let testUserId = 'test_clerk_id_12345';
    
    if (existingUsers.length === 0) {
      // 创建测试用户
      await connection.execute(
        'INSERT INTO users (clerk_id, email, name) VALUES (?, ?, ?)',
        [testUserId, 'test@example.com', '测试用户']
      );
      console.log('✅ 创建测试用户成功');
    } else {
      testUserId = existingUsers[0].clerk_id;
      console.log('✅ 使用现有测试用户');
    }
    
    // 创建测试搜索数据
    const testSearchData = {
      polygon: [
        { lat: 45.4, lng: -75.7 },
        { lat: 45.5, lng: -75.7 },
        { lat: 45.5, lng: -75.6 },
        { lat: 45.4, lng: -75.6 },
        { lat: 45.4, lng: -75.7 }
      ],
      filters: {
        propertyTab: 'forSale',
        priceRange: { min: 200000, max: 800000 },
        moreFilters: {
          bedrooms: '2',
          bathrooms: '1'
        }
      },
      mapCenter: { lat: 45.45, lng: -75.65 },
      mapZoom: 12
    };
    
    // 检查是否已存在测试搜索
    const [existingSearches] = await connection.execute(
      'SELECT * FROM user_searches WHERE clerk_id = ? AND search_name = ?',
      [testUserId, '测试搜索区域']
    );
    
    if (existingSearches.length === 0) {
      await connection.execute(
        'INSERT INTO user_searches (clerk_id, search_name, search_data, email_alerts) VALUES (?, ?, ?, ?)',
        [testUserId, '测试搜索区域', JSON.stringify(testSearchData), 'daily']
      );
      console.log('✅ 创建测试搜索数据成功');
    } else {
      console.log('✅ 测试搜索数据已存在');
    }
    
    // 显示测试数据
    const [testData] = await connection.execute(`
      SELECT us.*, u.email, u.name as user_name
      FROM user_searches us
      JOIN users u ON us.clerk_id = u.clerk_id
      WHERE u.email = 'test@example.com'
    `);
    
    console.log('\n📊 测试数据详情:');
    testData.forEach(search => {
      console.log(`  搜索ID: ${search.id}`);
      console.log(`  用户: ${search.user_name} (${search.email})`);
      console.log(`  搜索名称: ${search.search_name}`);
      console.log(`  邮件提醒: ${search.email_alerts}`);
      console.log(`  最后检查: ${search.last_check_time || '从未检查'}`);
    });
    
  } catch (error) {
    console.log('❌ 创建测试数据失败:', error.message);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

// 检查系统依赖
function checkSystemDependencies() {
  console.log('\n🔧 检查系统依赖:');
  
  try {
    require('mysql2/promise');
    console.log('✅ mysql2 已安装');
  } catch (error) {
    console.log('❌ mysql2 未安装，请运行: npm install mysql2');
  }
  
  try {
    require('nodemailer');
    console.log('✅ nodemailer 已安装');
  } catch (error) {
    console.log('❌ nodemailer 未安装，请运行: npm install nodemailer');
  }
}

// 主测试函数
async function runTests() {
  console.log('🚀 开始测试搜索提醒系统...\n');
  
  // 检查系统依赖
  checkSystemDependencies();
  
  // 测试数据库连接
  await testDatabaseConnection();
  
  // 测试邮件配置
  testEmailConfiguration();
  
  // 创建测试数据
  await createTestUserSearch();
  
  console.log('\n📋 下一步操作建议:');
  console.log('1. 如果数据库表不存在，请运行相应的SQL脚本');
  console.log('2. 如果表结构需要更新，请运行 sql/alter_user_searches_table.sql');
  console.log('3. 设置环境变量 EMAIL_USER 和 EMAIL_PASS');
  console.log('4. 运行一次测试: npm run run-search-alerts');
  console.log('5. 启动持续服务: npm run start-alert-service');
  
  console.log('\n✅ 测试完成！');
}

// 如果直接运行此脚本
if (require.main === module) {
  runTests().catch(error => {
    console.error('测试失败:', error);
    process.exit(1);
  });
}

module.exports = {
  testDatabaseConnection,
  testEmailConfiguration,
  createTestUserSearch,
  checkSystemDependencies
};