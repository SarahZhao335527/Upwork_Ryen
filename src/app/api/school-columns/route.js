/*import mysql from 'mysql2/promise';
import { NextResponse } from 'next/server';

export async function GET() {
  let connection;
  
  try {
    // 连接到数据库，使用环境变量
    connection = await mysql.createConnection({
      host: process.env.DB_SCHOOLS_HOST,
      port: parseInt(process.env.DB_SCHOOLS_PORT),
      user: process.env.DB_SCHOOLS_USER,
      password: process.env.DB_SCHOOLS_PASSWORD,
      database: process.env.DB_SCHOOLS_NAME
    });
    
    // 获取schools表的列信息
    const [columns] = await connection.execute('SHOW COLUMNS FROM schools');
    
    // 为列添加友好的标签
    const columnLabels = {
      id: 'ID',
      name: '学校名称',
      address: '地址',
      city: '城市',
      province: '省份',
      postal_code: '邮编',
      phone: '电话',
      fax: '传真',
      email: '邮箱',
      website: '网站',
      board: '教育局',
      type: '类型',
      category: '类别',
      grades: '年级',
      lan: '纬度',
      lng: '经度'
      // 可以根据实际列添加更多标签
    };
    
    return NextResponse.json({
      success: true,
      columns: columns.map(col => ({
        name: col.Field,
        type: col.Type,
        label: columnLabels[col.Field] || col.Field
      }))
    });
  } catch (error) {
    console.error('获取学校表列信息失败:', error);
    return NextResponse.json({ 
      error: '获取学校表列信息失败', 
      details: error.message 
    }, { status: 500 });
  } finally {
    if (connection) {
      await connection.end();
    }
  }
} */
import { NextResponse } from 'next/server';
import { schoolPool } from '@/config/database'; // assuming you have a shared pool for schools

export async function GET() {
  let connection;
  try {
    connection = await schoolPool.getConnection();

    // 获取 schools 表的列信息
    const [columns] = await connection.execute('SHOW COLUMNS FROM schools');

    // 为列添加友好的标签
    const columnLabels = {
      id: 'ID',
      name: '学校名称',
      address: '地址',
      city: '城市',
      province: '省份',
      postal_code: '邮编',
      phone: '电话',
      fax: '传真',
      email: '邮箱',
      website: '网站',
      board: '教育局',
      type: '类型',
      category: '类别',
      grades: '年级',
      lan: '纬度',
      lng: '经度'
      // 可以根据实际列添加更多标签
    };

    return NextResponse.json({
      success: true,
      columns: columns.map(col => ({
        name: col.Field,
        type: col.Type,
        label: columnLabels[col.Field] || col.Field
      }))
    });

  } catch (error) {
    console.error('获取学校表列信息失败:', error);
    return NextResponse.json({ 
      error: '获取学校表列信息失败', 
      details: error.message 
    }, { status: 500 });
  } finally {
    connection?.release();
  }
}
