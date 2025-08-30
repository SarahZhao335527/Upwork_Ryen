/*import mysql from 'mysql2/promise';
import { NextResponse } from 'next/server';

export async function GET(request) {
  const searchParams = new URL(request.url).searchParams;
  const schoolId = searchParams.get('schoolId');
  
  if (!schoolId) {
    return NextResponse.json({ error: '未提供学校ID' }, { status: 400 });
  }
  
  let connection;
  
  try {
    console.log(`正在获取学校ID ${schoolId} 的边界信息...`);
    
    // 连接到数据库，使用环境变量
    connection = await mysql.createConnection({
      host: process.env.DB_SCHOOLS_HOST,
      port: parseInt(process.env.DB_SCHOOLS_PORT),
      user: process.env.DB_SCHOOLS_USER,
      password: process.env.DB_SCHOOLS_PASSWORD,
      database: process.env.DB_SCHOOLS_NAME
    });
    
    // 查询与学校关联的边界信息
    const [boundaries] = await connection.execute(`
      SELECT id, boundary_name, french_program, min_grade, max_grade
      FROM school_boundaries
      WHERE school_id = ?
    `, [schoolId]);
    
    console.log(`找到 ${boundaries.length} 个关联的边界信息`);
    
    return NextResponse.json({
      success: true,
      kmlFiles: boundaries.map(boundary => ({
        id: boundary.id,
        name: boundary.boundary_name,
        // 使用边界名称和其他信息作为描述
        description: `${boundary.boundary_name} (${boundary.french_program || '常规项目'}, 年级: ${boundary.min_grade || 'N/A'}-${boundary.max_grade || 'N/A'})`,
        // 使用默认颜色
        color: '#4CAF50'
      }))
    });
  } catch (error) {
    console.error(`获取学校边界信息时出错:`, error);
    return NextResponse.json({ 
      error: '获取边界信息失败', 
      details: error.message,
      sqlMessage: error.sqlMessage 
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
  const searchParams = new URL(request.url).searchParams;
  const schoolId = searchParams.get('schoolId');

  if (!schoolId) {
    return NextResponse.json({ error: '未提供学校ID' }, { status: 400 });
  }

  let connection;

  try {
    console.log(`正在获取学校ID ${schoolId} 的边界信息...`);

    // Use connection from pool instead of creating a new one
    connection = await schoolPool.getConnection();

    // 查询与学校关联的边界信息
    const [boundaries] = await connection.execute(
      `
      SELECT id, boundary_name, french_program, min_grade, max_grade
      FROM school_boundaries
      WHERE school_id = ?
      `,
      [schoolId]
    );

    console.log(`找到 ${boundaries.length} 个关联的边界信息`);

    return NextResponse.json({
      success: true,
      kmlFiles: boundaries.map(boundary => ({
        id: boundary.id,
        name: boundary.boundary_name,
        description: `${boundary.boundary_name} (${boundary.french_program || '常规项目'}, 年级: ${boundary.min_grade || 'N/A'}-${boundary.max_grade || 'N/A'})`,
        color: '#4CAF50'
      }))
    });

  } catch (error) {
    console.error(`获取学校边界信息时出错:`, error);
    return NextResponse.json({
      error: '获取边界信息失败',
      details: error.message,
      sqlMessage: error.sqlMessage
    }, { status: 500 });
  } finally {
    if (connection) {
      connection.release(); // release back to pool instead of ending connection
    }
  }
}
