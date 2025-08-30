import { NextResponse } from 'next/server';
import mysql from 'mysql2/promise';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const fileName = searchParams.get('file');
  
  if (!fileName) {
    return NextResponse.json({ error: '未提供边界名称' }, { status: 400 });
  }
  
  let connection;
  
  try {
    // 连接到 school_info 数据库，使用环境变量
    connection = await mysql.createConnection({
      host: process.env.DB_SCHOOLS_HOST,
      port: parseInt(process.env.DB_SCHOOLS_PORT),
      user: process.env.DB_SCHOOLS_USER,
      password: process.env.DB_SCHOOLS_PASSWORD,
      database: process.env.DB_SCHOOLS_NAME
    });
    
    // 从 school_boundaries 表的 kml_content 列获取 KML 内容
    const [rows] = await connection.execute(
      'SELECT kml_content FROM school_boundaries WHERE boundary_name = ?',
      [fileName]
    );
    
    // 检查是否找到数据
    if (rows.length === 0 || !rows[0].kml_content) {
      return NextResponse.json({ error: '未找到 KML 数据' }, { status: 404 });
    }
    
    // 返回 KML 内容
    const kmlContent = rows[0].kml_content;
    
    return new NextResponse(kmlContent, {
      headers: {
        'Content-Type': 'application/xml',
      },
    });
  } catch (error) {
    console.error('获取 KML 内容出错:', error);
    return NextResponse.json({ 
      error: '获取 KML 内容失败',
      details: error.message 
    }, { status: 500 });
  } finally {
    // 关闭数据库连接
    if (connection) await connection.end();
  }
} 