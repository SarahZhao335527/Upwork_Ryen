/*import { NextResponse } from 'next/server';
import mysql from 'mysql2/promise';

export async function GET() {
  let connection;
  
  try {
    // 创建数据库连接，添加连接超时
    connection = await mysql.createConnection({
      host: process.env.DB_SCHOOLS_HOST,
      port: parseInt(process.env.DB_SCHOOLS_PORT),
      user: process.env.DB_SCHOOLS_USER,
      password: process.env.DB_SCHOOLS_PASSWORD,
      database: process.env.DB_SCHOOLS_NAME,
      // 添加连接超时设置
      connectTimeout: 10000, // 10秒连接超时
      acquireTimeout: 10000, // 10秒获取连接超时
      timeout: 30000,        // 30秒查询超时
    });

    // 执行查询，获取所有学校数据（移除LIMIT限制）
    const [rows] = await connection.execute(
      'SELECT school_id as id, english_name as name, CONCAT(street_number, " ", street) as address, board, category, type, top_percentage, Latitude as lan, Longitude as lng FROM schools WHERE Latitude IS NOT NULL AND Longitude IS NOT NULL'
    );

    // 验证查询结果
    if (!Array.isArray(rows)) {
      throw new Error('Invalid query result format');
    }

    // 检查数据中的学校类型
    const uniqueTypes = [...new Set(rows.map(school => school.type).filter(Boolean))];
    console.log('数据库中的学校类型:', uniqueTypes);

    // 返回数据
    return NextResponse.json({ 
      success: true,
      schools: rows,
      count: rows.length,
      uniqueTypes: uniqueTypes,
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    console.error('获取学校数据出错:', error);
    
    // 根据错误类型返回不同的错误信息
    let errorMessage = '获取学校数据失败';
    let statusCode = 500;
    
    if (error.code === 'ENOTFOUND') {
      errorMessage = '数据库服务器不可达';
      statusCode = 503;
    } else if (error.code === 'ECONNREFUSED') {
      errorMessage = '数据库连接被拒绝';
      statusCode = 503;
    } else if (error.code === 'ETIMEDOUT') {
      errorMessage = '数据库连接超时';
      statusCode = 408;
    } else if (error.code === 'ER_ACCESS_DENIED_ERROR') {
      errorMessage = '数据库访问被拒绝';
      statusCode = 403;
    } else if (error.code === 'ER_NO_SUCH_TABLE') {
      errorMessage = '学校数据表不存在';
      statusCode = 404;
    }
    
    return NextResponse.json({ 
      success: false,
      error: errorMessage,
      details: error.message,
      schools: [],
      timestamp: new Date().toISOString()
    }, { status: statusCode });
  } finally {
    // 关闭数据库连接
    if (connection) {
      try {
        console.log('关闭数据库连接');
        await connection.end();
      } catch (closeError) {
        console.error('Error closing database connection:', closeError);
      }
    }
  }
} */
import { NextResponse } from 'next/server';
import { schoolPool } from '@/config/database'; // use shared pool

export async function GET() {
  let connection;

  try {
    console.log('开始获取所有学校数据...');

    // 获取池中的连接
    connection = await schoolPool.getConnection();

    // 查询所有学校数据（移除LIMIT限制）
    const [rows] = await connection.execute(`
      SELECT 
        school_id as id,
        english_name as name,
        CONCAT(street_number, " ", street) as address,
        board,
        category,
        type,
        top_percentage,
        Latitude as lan,
        Longitude as lng
      FROM schools 
      WHERE Latitude IS NOT NULL AND Longitude IS NOT NULL
    `);

    if (!Array.isArray(rows)) {
      throw new Error('Invalid query result format');
    }

    // 检查数据中的学校类型
    const uniqueTypes = [...new Set(rows.map(school => school.type).filter(Boolean))];
    console.log('数据库中的学校类型:', uniqueTypes);

    return NextResponse.json({
      success: true,
      schools: rows,
      count: rows.length,
      uniqueTypes: uniqueTypes,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('获取学校数据出错:', error);

    let errorMessage = '获取学校数据失败';
    let statusCode = 500;

    if (error.code === 'ENOTFOUND') {
      errorMessage = '数据库服务器不可达';
      statusCode = 503;
    } else if (error.code === 'ECONNREFUSED') {
      errorMessage = '数据库连接被拒绝';
      statusCode = 503;
    } else if (error.code === 'ETIMEDOUT') {
      errorMessage = '数据库连接超时';
      statusCode = 408;
    } else if (error.code === 'ER_ACCESS_DENIED_ERROR') {
      errorMessage = '数据库访问被拒绝';
      statusCode = 403;
    } else if (error.code === 'ER_NO_SUCH_TABLE') {
      errorMessage = '学校数据表不存在';
      statusCode = 404;
    }

    return NextResponse.json({
      success: false,
      error: errorMessage,
      details: error.message,
      schools: [],
      timestamp: new Date().toISOString()
    }, { status: statusCode });

  } finally {
    if (connection) {
      connection.release(); // release back to pool instead of closing
    }
  }
}
