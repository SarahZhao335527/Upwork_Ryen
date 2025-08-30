const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

async function importSchoolDistricts() {
  let connection;
  
  try {
    // 连接到学校数据库
    connection = await mysql.createConnection({
      host: process.env.DB_SCHOOLS_HOST,
      port: parseInt(process.env.DB_SCHOOLS_PORT),
      user: process.env.DB_SCHOOLS_USER,
      password: process.env.DB_SCHOOLS_PASSWORD,
      database: process.env.DB_SCHOOLS_NAME
    });
    
    // 检查表是否存在，如果不存在则创建
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS school_district_files (
        id INT AUTO_INCREMENT PRIMARY KEY,
        File_name VARCHAR(255) NOT NULL,
        Description TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    
    // 获取 KML 文件列表
    const kmlDir = path.join(process.cwd(), 'public', 'kml');
    if (!fs.existsSync(kmlDir)) {
      console.log('KML 目录不存在，创建目录...');
      fs.mkdirSync(kmlDir, { recursive: true });
    }
    
    const files = fs.readdirSync(kmlDir).filter(file => file.endsWith('.kml'));
    
    // 导入文件信息到数据库
    for (const file of files) {
      // 检查文件是否已存在
      const [rows] = await connection.execute(
        'SELECT id FROM school_district_files WHERE File_name = ?',
        [file]
      );
      
      if (rows.length === 0) {
        // 文件不存在，插入新记录
        await connection.execute(
          'INSERT INTO school_district_files (File_name, Description) VALUES (?, ?)',
          [file, `学区边界文件: ${file}`]
        );
        console.log(`导入文件: ${file}`);
      } else {
        console.log(`文件已存在: ${file}`);
      }
    }
    
    console.log('学区文件导入完成');
    
  } catch (error) {
    console.error('导入学区文件出错:', error);
  } finally {
    // 关闭数据库连接
    if (connection) await connection.end();
  }
}

// 执行导入
importSchoolDistricts(); 