/*import { NextResponse } from 'next/server';
import mysql from 'mysql2/promise';

export async function GET() {
  let connection;
  
  try {
    console.log('开始获取学区文件列表...');
    
    // 连接到数据库，使用环境变量
    connection = await mysql.createConnection({
      host: process.env.DB_SCHOOLS_HOST,
      port: parseInt(process.env.DB_SCHOOLS_PORT),
      user: process.env.DB_SCHOOLS_USER,
      password: process.env.DB_SCHOOLS_PASSWORD,
      database: process.env.DB_SCHOOLS_NAME
    });
    
    // 在查询前添加表结构检查
    const [tables] = await connection.execute('SHOW TABLES');
    console.log('数据库中的表:', tables.map(t => Object.values(t)[0]));

    // 检查school_boundaries表是否存在
    if (!tables.some(t => Object.values(t)[0] === 'school_boundaries')) {
      console.error('school_boundaries表不存在!');
      return NextResponse.json({ 
        error: 'school_boundaries表不存在', 
        files: [] 
      }, { status: 404 });
    }

    // 检查表结构
    const [columns] = await connection.execute('SHOW COLUMNS FROM school_boundaries');
    console.log('school_boundaries表的列:', columns.map(c => c.Field));

    // 检查boundary_name列是否存在
    if (!columns.some(c => c.Field === 'boundary_name')) {
      console.error('boundary_name列不存在!');
      return NextResponse.json({ 
        error: 'boundary_name列不存在', 
        files: [] 
      }, { status: 404 });
    }

    // 查询记录数
    const [countResult] = await connection.execute('SELECT COUNT(*) as count FROM school_boundaries');
    const recordCount = countResult[0].count;
    console.log(`school_boundaries表中有 ${recordCount} 条记录`);
    
    // 查询 school_boundaries 表中的边界名称
    const [rows] = await connection.execute(
      'SELECT DISTINCT boundary_name as file_name FROM school_boundaries WHERE boundary_name IS NOT NULL'
    );
    
    console.log(`获取到 ${rows.length} 个学区文件`);
    
    // 将查询结果转换为字符串数组
    const files = rows.map(row => row.file_name);
    
    return NextResponse.json({ files });
  } catch (error) {
    console.error('获取学区文件列表失败:', error);
    return NextResponse.json({ 
      error: '获取学区文件列表失败', 
      details: error.message,
      files: [] 
    }, { status: 500 });
  } finally {
    if (connection) {
      await connection.end();
    }
  }
} 
*/
import { NextResponse } from 'next/server';
import { schoolPool } from '@/config/database'; // Use shared pool

export async function GET() {
  let connection;
  
  try {
    console.log('开始获取学区文件列表...');

    // Get a connection from the pool
    connection = await schoolPool.getConnection();

    // 在查询前添加表结构检查
    const [tables] = await connection.execute('SHOW TABLES');
    console.log('数据库中的表:', tables.map(t => Object.values(t)[0]));

    // 检查school_boundaries表是否存在
    if (!tables.some(t => Object.values(t)[0] === 'school_boundaries')) {
      console.error('school_boundaries表不存在!');
      return NextResponse.json({ 
        error: 'school_boundaries表不存在', 
        files: [] 
      }, { status: 404 });
    }

    // 检查表结构
    const [columns] = await connection.execute('SHOW COLUMNS FROM school_boundaries');
    console.log('school_boundaries表的列:', columns.map(c => c.Field));

    // 检查boundary_name列是否存在
    if (!columns.some(c => c.Field === 'boundary_name')) {
      console.error('boundary_name列不存在!');
      return NextResponse.json({ 
        error: 'boundary_name列不存在', 
        files: [] 
      }, { status: 404 });
    }

    // 查询记录数
    const [countResult] = await connection.execute('SELECT COUNT(*) as count FROM school_boundaries');
    const recordCount = countResult[0].count;
    console.log(`school_boundaries表中有 ${recordCount} 条记录`);
    
    // 查询 school_boundaries 表中的边界名称
    const [rows] = await connection.execute(
      'SELECT DISTINCT boundary_name as file_name FROM school_boundaries WHERE boundary_name IS NOT NULL'
    );
    
    console.log(`获取到 ${rows.length} 个学区文件`);
    
    // 将查询结果转换为字符串数组
    const files = rows.map(row => row.file_name);
    
    return NextResponse.json({ files });
  } catch (error) {
    console.error('获取学区文件列表失败:', error);
    return NextResponse.json({ 
      error: '获取学区文件列表失败', 
      details: error.message,
      files: [] 
    }, { status: 500 });
  } finally {
    if (connection) {
      connection.release(); // release back to pool
    }
  }
}
