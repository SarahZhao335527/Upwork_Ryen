/*import mysql from 'mysql2/promise'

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
    })

    // 执行查询
    const [rows] = await connection.execute(
      'SELECT * FROM PropertyLocation LIMIT 100'
    )

    // 验证查询结果
    if (!Array.isArray(rows)) {
      throw new Error('Invalid query result format');
    }

    // 返回数据
    return new Response(JSON.stringify({
      success: true,
      data: rows,
      count: rows.length,
      timestamp: new Date().toISOString()
    }), {
      headers: {
        'Content-Type': 'application/json',
        // 添加 CORS 头
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
        // 添加缓存控制
        'Cache-Control': 'public, max-age=300', // 5分钟缓存
      },
    })
  } catch (error) {
    console.error('Database error:', error)
    
    // 根据错误类型返回不同的错误信息
    let errorMessage = 'Database connection failed';
    let statusCode = 500;
    
    if (error.code === 'ENOTFOUND') {
      errorMessage = 'Database server unreachable';
      statusCode = 503;
    } else if (error.code === 'ECONNREFUSED') {
      errorMessage = 'Database connection refused';
      statusCode = 503;
    } else if (error.code === 'ETIMEDOUT') {
      errorMessage = 'Database connection timeout';
      statusCode = 408;
    } else if (error.code === 'ER_ACCESS_DENIED_ERROR') {
      errorMessage = 'Database access denied';
      statusCode = 403;
    } else if (error.code === 'ER_NO_SUCH_TABLE') {
      errorMessage = 'PropertyLocation table does not exist';
      statusCode = 404;
    }
    
    return new Response(
      JSON.stringify({ 
        success: false,
        error: errorMessage, 
        details: error.message,
        timestamp: new Date().toISOString()
      }), {
      status: statusCode,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      },
    })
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
}

// 添加 OPTIONS 处理
export async function OPTIONS() {
  return new Response(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    },
  });
} */
import { pool } from '@/config/database';

export async function GET() {
  let connection;
  try {
    connection = await pool.getConnection();

    // 查询前100条 PropertyLocation
    const [rows] = await connection.execute('SELECT * FROM PropertyLocation LIMIT 100');

    if (!Array.isArray(rows)) {
      throw new Error('Invalid query result format');
    }

    return new Response(JSON.stringify({
      success: true,
      data: rows,
      count: rows.length,
      timestamp: new Date().toISOString()
    }), {
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
        'Cache-Control': 'public, max-age=300', // 5分钟缓存
      },
    });

  } catch (error) {
    console.error('Database error:', error);

    let errorMessage = 'Database connection failed';
    let statusCode = 500;

    switch (error.code) {
      case 'ENOTFOUND':
        errorMessage = 'Database server unreachable';
        statusCode = 503;
        break;
      case 'ECONNREFUSED':
        errorMessage = 'Database connection refused';
        statusCode = 503;
        break;
      case 'ETIMEDOUT':
        errorMessage = 'Database connection timeout';
        statusCode = 408;
        break;
      case 'ER_ACCESS_DENIED_ERROR':
        errorMessage = 'Database access denied';
        statusCode = 403;
        break;
      case 'ER_NO_SUCH_TABLE':
        errorMessage = 'PropertyLocation table does not exist';
        statusCode = 404;
        break;
    }

    return new Response(JSON.stringify({
      success: false,
      error: errorMessage,
      details: error.message,
      timestamp: new Date().toISOString()
    }), {
      status: statusCode,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      },
    });

  } finally {
    connection?.release();
  }
}

// OPTIONS 处理
export async function OPTIONS() {
  return new Response(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    },
  });
}
