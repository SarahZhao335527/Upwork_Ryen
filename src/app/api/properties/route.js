/*import { NextResponse } from 'next/server';
import mysql from 'mysql2/promise';

export async function GET() {
  let connection = null;
  
  try {
    // 创建数据库连接，添加连接超时
    connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      port: process.env.DB_PORT,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      // 添加连接超时设置
      connectTimeout: 10000, // 10秒连接超时
      acquireTimeout: 10000, // 10秒获取连接超时
      timeout: 30000,        // 30秒查询超时
    });

    // 执行查询，获取前500条记录的ListingKey
    const [rows] = await connection.execute(
      'SELECT ListingKey FROM PropertyLocation LIMIT 500'
    );

    // 验证查询结果
    if (!Array.isArray(rows)) {
      throw new Error('Invalid query result format');
    }

    // 返回数据
    return NextResponse.json({
      success: true,
      data: rows,
      count: rows.length,
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    console.error('数据库查询错误:', error);
    
    // 根据错误类型返回不同的错误信息
    let errorMessage = '获取数据时出错';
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
      errorMessage = '数据表不存在';
      statusCode = 404;
    }
    
    return NextResponse.json(
      { 
        success: false,
        error: errorMessage, 
        details: error.message,
        timestamp: new Date().toISOString()
      },
      { status: statusCode }
    );
  } finally {
    // 确保连接被正确关闭
    if (connection) {
      try {
        await connection.end();
      } catch (closeError) {
        console.error('Error closing database connection:', closeError);
      }
    }
  }
} */
import { NextResponse } from 'next/server';
import { pool } from '@/config/database';

export async function GET() {
  let connection;
  try {
    connection = await pool.getConnection();

    // 查询前500条记录的 ListingKey
    const [rows] = await connection.execute(
      'SELECT ListingKey FROM PropertyLocation LIMIT 500'
    );

    if (!Array.isArray(rows)) {
      throw new Error('Invalid query result format');
    }

    return NextResponse.json({
      success: true,
      data: rows,
      count: rows.length,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('数据库查询错误:', error);

    let errorMessage = '获取数据时出错';
    let statusCode = 500;

    switch (error.code) {
      case 'ENOTFOUND':
        errorMessage = '数据库服务器不可达';
        statusCode = 503;
        break;
      case 'ECONNREFUSED':
        errorMessage = '数据库连接被拒绝';
        statusCode = 503;
        break;
      case 'ETIMEDOUT':
        errorMessage = '数据库连接超时';
        statusCode = 408;
        break;
      case 'ER_ACCESS_DENIED_ERROR':
        errorMessage = '数据库访问被拒绝';
        statusCode = 403;
        break;
      case 'ER_NO_SUCH_TABLE':
        errorMessage = '数据表不存在';
        statusCode = 404;
        break;
    }

    return NextResponse.json(
      { 
        success: false,
        error: errorMessage,
        details: error.message,
        timestamp: new Date().toISOString()
      },
      { status: statusCode }
    );

  } finally {
    connection?.release();
  }
}
