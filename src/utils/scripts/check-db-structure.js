const mysql = require('mysql2/promise');

async function checkDatabaseStructure() {
  let connection;
  
  try {
    console.log('尝试连接到数据库...');
    
    // 连接到主数据库
    connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      port: parseInt(process.env.DB_PORT),
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      connectTimeout: 10000, // 增加连接超时时间
      // 添加SSL选项，如果需要的话
      // ssl: {
      //   rejectUnauthorized: false
      // }
    });
    
    console.log('成功连接到数据库！');
    
    // 检查PropertyLocation表结构
    console.log('检查PropertyLocation表结构...');
    const [propertyLocationColumns] = await connection.execute('SHOW COLUMNS FROM PropertyLocation');
    console.log('PropertyLocation表列:');
    propertyLocationColumns.forEach(col => {
      console.log(`- ${col.Field} (${col.Type})`);
    });
    
    // 检查Property表结构
    console.log('\n检查Property表结构...');
    const [propertyColumns] = await connection.execute('SHOW COLUMNS FROM Property');
    console.log('Property表列:');
    propertyColumns.forEach(col => {
      console.log(`- ${col.Field} (${col.Type})`);
    });
    
    // 检查PropertyTransaction表结构
    console.log('\n检查PropertyTransaction表结构...');
    const [transactionColumns] = await connection.execute('SHOW COLUMNS FROM PropertyTransaction');
    console.log('PropertyTransaction表列:');
    transactionColumns.forEach(col => {
      console.log(`- ${col.Field} (${col.Type})`);
    });
    
    // 检查PropertyMedia表结构
    console.log('\n检查PropertyMedia表结构...');
    const [mediaColumns] = await connection.execute('SHOW COLUMNS FROM PropertyMedia');
    console.log('PropertyMedia表列:');
    mediaColumns.forEach(col => {
      console.log(`- ${col.Field} (${col.Type})`);
    });
    
    // 检查数据库中的表
    console.log('\n检查数据库中的所有表...');
    const [tables] = await connection.execute('SHOW TABLES');
    console.log('数据库中的表:');
    tables.forEach(table => {
      console.log(`- ${Object.values(table)[0]}`);
    });
    
    // 检查学校数据库
    console.log('\n尝试连接到学校数据库...');
    const schoolConnection = await mysql.createConnection({
      host: process.env.DB_SCHOOLS_HOST,
      port: parseInt(process.env.DB_SCHOOLS_PORT),
      user: process.env.DB_SCHOOLS_USER,
      password: process.env.DB_SCHOOLS_PASSWORD,
      database: process.env.DB_SCHOOLS_NAME,
      connectTimeout: 10000
    });
    
    console.log('成功连接到Schools_DB数据库！');
    
    // 检查geo_info表结构
    console.log('检查geo_info表结构...');
    const [geoInfoColumns] = await schoolConnection.execute('SHOW COLUMNS FROM geo_info');
    console.log('geo_info表列:');
    geoInfoColumns.forEach(col => {
      console.log(`- ${col.Field} (${col.Type})`);
    });
    
    await schoolConnection.end();
    
  } catch (error) {
    console.error('检查数据库结构时出错:', error);
    
    // 提供更详细的错误信息和解决方案
    if (error.code === 'ENETUNREACH') {
      console.log('\n网络不可达错误。可能的解决方案:');
      console.log('1. 确认数据库服务器IP地址是否正确');
      console.log('2. 检查您的网络连接');
      console.log('3. 确认您是否需要通过VPN连接到该服务器');
      console.log('4. 联系数据库管理员确认服务器是否在线');
      console.log('5. 检查防火墙设置是否阻止了连接');
    } else if (error.code === 'ER_ACCESS_DENIED_ERROR') {
      console.log('\n访问被拒绝。可能的解决方案:');
      console.log('1. 确认用户名和密码是否正确');
      console.log('2. 确认该用户是否有权限访问该数据库');
    } else if (error.code === 'ETIMEDOUT') {
      console.log('\n连接超时。可能的解决方案:');
      console.log('1. 检查网络连接');
      console.log('2. 服务器可能负载过高或不响应');
      console.log('3. 防火墙可能阻止了连接');
    }
  } finally {
    // 关闭数据库连接
    if (connection) await connection.end();
  }
}

// 执行函数
checkDatabaseStructure(); 