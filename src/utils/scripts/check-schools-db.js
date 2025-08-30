const mysql = require('mysql2/promise');

async function checkSchoolsDB() {
  let connection;
  
  try {
    // 连接到 Schools_DB 数据库
    connection = await mysql.createConnection({
      host: process.env.DB_SCHOOLS_HOST,
      port: parseInt(process.env.DB_SCHOOLS_PORT),
      user: process.env.DB_SCHOOLS_USER,
      password: process.env.DB_SCHOOLS_PASSWORD,
      database: process.env.DB_SCHOOLS_NAME
    });
    
    // 获取所有表
    const [tables] = await connection.execute(
      'SHOW TABLES'
    );
    
    console.log('数据库中的表:');
    tables.forEach(table => {
      console.log(Object.values(table)[0]);
    });
    
    // 对于每个表，获取其结构
    for (const table of tables) {
      const tableName = Object.values(table)[0];
      const [columns] = await connection.execute(
        `DESCRIBE ${tableName}`
      );
      
      console.log(`\n表 ${tableName} 的结构:`);
      columns.forEach(column => {
        console.log(`${column.Field} (${column.Type})`);
      });
      
      // 获取表中的记录数
      const [countResult] = await connection.execute(
        `SELECT COUNT(*) as count FROM ${tableName}`
      );
      console.log(`表 ${tableName} 中的记录数: ${countResult[0].count}`);
      
      // 如果表中有记录，获取一条示例记录
      if (countResult[0].count > 0) {
        const [sampleRow] = await connection.execute(
          `SELECT * FROM ${tableName} LIMIT 1`
        );
        console.log(`表 ${tableName} 的示例记录:`, sampleRow[0]);
      }
    }
    
  } catch (error) {
    console.error('检查数据库出错:', error);
  } finally {
    // 关闭数据库连接
    if (connection) await connection.end();
  }
}

// 执行检查
checkSchoolsDB(); 