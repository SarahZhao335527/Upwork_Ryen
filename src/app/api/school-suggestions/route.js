/*import { NextResponse } from 'next/server';
import mysql from 'mysql2/promise';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get('q');
  
  // 如果没有查询参数，返回空结果
  if (!query || query.trim().length === 0) {
    return NextResponse.json({ suggestions: [] });
  }
  
  let connection;
  
  try {
    // 连接到 school_info 数据库
    connection = await mysql.createConnection({
      host: process.env.DB_SCHOOLS_HOST,
      port: parseInt(process.env.DB_SCHOOLS_PORT),
      user: process.env.DB_SCHOOLS_USER,
      password: process.env.DB_SCHOOLS_PASSWORD,
      database: process.env.DB_SCHOOLS_NAME
    });
    
    // 构建模糊查询SQL
    const searchPattern = `%${query.trim()}%`;
    const sql = `
      SELECT DISTINCT english_name as name 
      FROM schools 
      WHERE english_name IS NOT NULL 
        AND english_name LIKE ? 
        AND Latitude IS NOT NULL 
        AND Longitude IS NOT NULL
      ORDER BY english_name ASC 
      LIMIT 20
    `;
    
    const [rows] = await connection.execute(sql, [searchPattern]);
    
    // 提取学校名称
    const suggestions = rows.map(row => row.name);
    
    return NextResponse.json({ 
      suggestions,
      query: query.trim(),
      count: suggestions.length 
    });
    
  } catch (error) {
    console.error('获取学校名称建议失败:', error);
    return NextResponse.json({ 
      error: '获取学校名称建议失败',
      details: error.message,
      suggestions: [] 
    }, { status: 500 });
  } finally {
    if (connection) {
      await connection.end();
    }
  }
} */
import { NextResponse } from 'next/server';
import { schoolPool } from '@/config/database'; // use shared pool

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get('q');

  // 如果没有查询参数，返回空结果
  if (!query || query.trim().length === 0) {
    return NextResponse.json({ suggestions: [] });
  }

  let connection;

  try {
    // Get a connection from the pool
    connection = await schoolPool.getConnection();

    // 构建模糊查询SQL
    const searchPattern = `%${query.trim()}%`;
    const sql = `
      SELECT DISTINCT english_name as name 
      FROM schools 
      WHERE english_name IS NOT NULL 
        AND english_name LIKE ? 
        AND Latitude IS NOT NULL 
        AND Longitude IS NOT NULL
      ORDER BY english_name ASC 
      LIMIT 20
    `;

    const [rows] = await connection.execute(sql, [searchPattern]);

    // 提取学校名称
    const suggestions = rows.map(row => row.name);

    return NextResponse.json({
      suggestions,
      query: query.trim(),
      count: suggestions.length
    });

  } catch (error) {
    console.error('获取学校名称建议失败:', error);
    return NextResponse.json({
      error: '获取学校名称建议失败',
      details: error.message,
      suggestions: []
    }, { status: 500 });
  } finally {
    if (connection) {
      connection.release(); // release back to pool instead of closing
    }
  }
}
