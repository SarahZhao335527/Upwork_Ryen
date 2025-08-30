// import { NextResponse } from 'next/server';
// import mysql from 'mysql2/promise';

// // 构建学校过滤的 WHERE 子句
// function buildSchoolWhereClause(filters) {
//   const conditions = [];
//   const params = [];
  
//   // 基础条件：只显示有坐标的学校
//   conditions.push('Latitude IS NOT NULL AND Longitude IS NOT NULL');
  
//   // 学校名称搜索 - 支持多个学校名称（逗号分隔）
//   if (filters.name && filters.name.trim()) {
//     const schoolNames = filters.name.split(',').map(name => name.trim()).filter(name => name);
//     if (schoolNames.length > 0) {
//       if (schoolNames.length === 1) {
//         // 单个学校名称使用LIKE搜索
//         conditions.push('english_name LIKE ?');
//         params.push(`%${schoolNames[0]}%`);
//       } else {
//         // 多个学校名称使用OR条件组合
//         const nameConditions = schoolNames.map(() => 'english_name LIKE ?').join(' OR ');
//         conditions.push(`(${nameConditions})`);
//         params.push(...schoolNames.map(name => `%${name}%`));
//       }
//     }
//   }
  
//   // 学校类别过滤
//   if (filters.category && filters.category.length > 0) {
//     const categories = Array.isArray(filters.category) ? filters.category : [filters.category];
//     const placeholders = categories.map(() => '?').join(',');
//     conditions.push(`category IN (${placeholders})`);
//     params.push(...categories);
//   }
  
//   // 学校类型过滤
//   if (filters.type && filters.type.length > 0) {
//     const types = Array.isArray(filters.type) ? filters.type : [filters.type];
//     const placeholders = types.map(() => '?').join(',');
//     conditions.push(`type IN (${placeholders})`);
//     params.push(...types);
//   }
  
//   // 教育局过滤
//   if (filters.board && filters.board.length > 0) {
//     const boards = Array.isArray(filters.board) ? filters.board : [filters.board];
//     const placeholders = boards.map(() => '?').join(',');
//     conditions.push(`board IN (${placeholders})`);
//     params.push(...boards);
//   }
  
//   // 排名百分比过滤
//   if (filters.top_percentage !== null && filters.top_percentage !== undefined) {
//     const percentage = parseInt(filters.top_percentage);
//     if (!isNaN(percentage)) {
//       conditions.push('top_percentage <= ?');
//       params.push(percentage);
//     }
//   }
  
//   // 动态过滤器（其他列）
//   if (filters.dynamicFilters && typeof filters.dynamicFilters === 'object') {
//     Object.entries(filters.dynamicFilters).forEach(([column, value]) => {
//       if (value && value.trim() && column !== 'name') {
//         // 对于动态过滤器，使用 LIKE 查询
//         conditions.push(`${mysql.escapeId(column)} LIKE ?`);
//         params.push(`%${value.trim()}%`);
//       }
//     });
//   }
  
//   return {
//     whereClause: conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '',
//     params: params
//   };
// }

// export async function GET(request) {
//   let connection;
  
//   try {
//     // 解析查询参数
//     const { searchParams } = new URL(request.url);
//     const filters = {
//       name: searchParams.get('name'),
//       category: searchParams.get('category') ? searchParams.get('category').split(',') : [],
//       type: searchParams.get('type') ? searchParams.get('type').split(',') : [],
//       board: searchParams.get('board') ? searchParams.get('board').split(',') : [],
//       top_percentage: searchParams.get('top_percentage') ? parseInt(searchParams.get('top_percentage')) : null,
//       dynamicFilters: {}
//     };
    
//     // 收集其他动态过滤器参数
//     for (const [key, value] of searchParams.entries()) {
//       if (!['name', 'category', 'type', 'board', 'top_percentage'].includes(key) && value) {
//         filters.dynamicFilters[key] = value;
//       }
//     }
    
//     // 连接数据库
//     connection = await mysql.createConnection({
//       host: process.env.DB_SCHOOLS_HOST,
//       port: parseInt(process.env.DB_SCHOOLS_PORT),
//       user: process.env.DB_SCHOOLS_USER,
//       password: process.env.DB_SCHOOLS_PASSWORD,
//       database: process.env.DB_SCHOOLS_NAME
//     });
    
//     // 构建 WHERE 子句
//     const { whereClause, params } = buildSchoolWhereClause(filters);
    
//     // 构建完整的 SQL 查询 - 使用正确的字段名
//     const sql = `
//       SELECT 
//         school_id as id, 
//         english_name as name, 
//         CONCAT(IFNULL(street_number, ''), ' ', IFNULL(street, '')) as address,
//         city,
//         board, 
//         category, 
//         type, 
//         top_percentage, 
//         Latitude as lan, 
//         Longitude as lng
//       FROM schools 
//       ${whereClause}
//       ORDER BY english_name ASC
//     `;
    
//     const [rows] = await connection.execute(sql, params);
    
//     // 处理学校数据
//     const schools = rows.map(school => ({
//       ...school,
//       lan: parseFloat(school.lan),
//       lng: parseFloat(school.lng)
//     }));
    
//     return NextResponse.json({
//       schools: schools,
//       total: schools.length,
//       appliedFilters: filters
//     });
    
//   } catch (error) {
//     console.error('学校过滤查询失败:', error);
//     return NextResponse.json({ 
//       error: '获取过滤学校数据失败',
//       details: error.message,
//       schools: [],
//       total: 0
//     }, { status: 500 });
//   } finally {
//     if (connection) {
//       await connection.end();
//     }
//   }
// // } 
// import { NextResponse } from 'next/server';
// import mysql from 'mysql2/promise';
// import { schoolPool } from '@/config/database'; // import the pool

// // 构建学校过滤的 WHERE 子句
// function buildSchoolWhereClause(filters) {
//   const conditions = [];
//   const params = [];
  
//   // 基础条件：只显示有坐标的学校
//   conditions.push('Latitude IS NOT NULL AND Longitude IS NOT NULL');
  
//   // 学校名称搜索 - 支持多个学校名称（逗号分隔）
//   if (filters.name && filters.name.trim()) {
//     const schoolNames = filters.name.split(',').map(name => name.trim()).filter(name => name);
//     if (schoolNames.length > 0) {
//       if (schoolNames.length === 1) {
//         conditions.push('english_name LIKE ?');
//         params.push(`%${schoolNames[0]}%`);
//       } else {
//         const nameConditions = schoolNames.map(() => 'english_name LIKE ?').join(' OR ');
//         conditions.push(`(${nameConditions})`);
//         params.push(...schoolNames.map(name => `%${name}%`));
//       }
//     }
//   }
  
//   // 学校类别过滤
//   if (filters.category && filters.category.length > 0) {
//     const categories = Array.isArray(filters.category) ? filters.category : [filters.category];
//     const placeholders = categories.map(() => '?').join(',');
//     conditions.push(`category IN (${placeholders})`);
//     params.push(...categories);
//   }
  
//   // 学校类型过滤
//   if (filters.type && filters.type.length > 0) {
//     const types = Array.isArray(filters.type) ? filters.type : [filters.type];
//     const placeholders = types.map(() => '?').join(',');
//     conditions.push(`type IN (${placeholders})`);
//     params.push(...types);
//   }
  
//   // 教育局过滤
//   if (filters.board && filters.board.length > 0) {
//     const boards = Array.isArray(filters.board) ? filters.board : [filters.board];
//     const placeholders = boards.map(() => '?').join(',');
//     conditions.push(`board IN (${placeholders})`);
//     params.push(...boards);
//   }
  
//   // 排名百分比过滤
//   if (filters.top_percentage !== null && filters.top_percentage !== undefined) {
//     const percentage = parseInt(filters.top_percentage);
//     if (!isNaN(percentage)) {
//       conditions.push('top_percentage <= ?');
//       params.push(percentage);
//     }
//   }
  
//   // 动态过滤器（其他列）
//   if (filters.dynamicFilters && typeof filters.dynamicFilters === 'object') {
//     Object.entries(filters.dynamicFilters).forEach(([column, value]) => {
//       if (value && value.trim() && column !== 'name') {
//         conditions.push(`${mysql.escapeId(column)} LIKE ?`);
//         params.push(`%${value.trim()}%`);
//       }
//     });
//   }
  
//   return {
//     whereClause: conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '',
//     params: params
//   };
// }

// export async function GET(request) {
//   try {
//     const { searchParams } = new URL(request.url);
//     const filters = {
//       name: searchParams.get('name'),
//       category: searchParams.get('category') ? searchParams.get('category').split(',') : [],
//       type: searchParams.get('type') ? searchParams.get('type').split(',') : [],
//       board: searchParams.get('board') ? searchParams.get('board').split(',') : [],
//       top_percentage: searchParams.get('top_percentage') ? parseInt(searchParams.get('top_percentage')) : null,
//       dynamicFilters: {}
//     };
    
//     for (const [key, value] of searchParams.entries()) {
//       if (!['name', 'category', 'type', 'board', 'top_percentage'].includes(key) && value) {
//         filters.dynamicFilters[key] = value;
//       }
//     }
    
//     // 使用连接池执行查询
//     const { whereClause, params } = buildSchoolWhereClause(filters);
    
//     const sql = `
//       SELECT 
//         school_id as id, 
//         english_name as name, 
//         CONCAT(IFNULL(street_number, ''), ' ', IFNULL(street, '')) as address,
//         city,
//         board, 
//         category, 
//         type, 
//         top_percentage, 
//         Latitude as lan, 
//         Longitude as lng
//       FROM schools 
//       ${whereClause}
//       ORDER BY english_name ASC
//     `;
    
//     const [rows] = await schoolPool.execute(sql, params);
    
//     const schools = rows.map(school => ({
//       ...school,
//       lan: parseFloat(school.lan),
//       lng: parseFloat(school.lng)
//     }));
    
//     return NextResponse.json({
//       schools,
//       total: schools.length,
//       appliedFilters: filters
//     });
    
//   } catch (error) {
//     console.error('学校过滤查询失败:', error);
//     return NextResponse.json({
//       error: '获取过滤学校数据失败',
//       details: error.message,
//       schools: [],
//       total: 0
//     }, { status: 500 });
//   }
// }import { NextResponse } from 'next/server';import { NextResponse } from 'next/server';
import { schoolPool } from '@/config/database';
import mysql from 'mysql2/promise';
import { NextResponse } from 'next/server';
// 构建学校过滤的 WHERE 子句
function buildSchoolWhereClause(filters) {
  const conditions = [];
  const params = [];

  conditions.push('Latitude IS NOT NULL AND Longitude IS NOT NULL');

  if (filters.name && filters.name.trim()) {
    const schoolNames = filters.name.split(',').map(name => name.trim()).filter(Boolean);
    if (schoolNames.length === 1) {
      conditions.push('english_name LIKE ?');
      params.push(`%${schoolNames[0]}%`);
    } else if (schoolNames.length > 1) {
      const nameConditions = schoolNames.map(() => 'english_name LIKE ?').join(' OR ');
      conditions.push(`(${nameConditions})`);
      params.push(...schoolNames.map(name => `%${name}%`));
    }
  }

  if (filters.category?.length) {
    const placeholders = filters.category.map(() => '?').join(',');
    conditions.push(`category IN (${placeholders})`);
    params.push(...filters.category);
  }

  if (filters.type?.length) {
    const placeholders = filters.type.map(() => '?').join(',');
    conditions.push(`type IN (${placeholders})`);
    params.push(...filters.type);
  }

  if (filters.board?.length) {
    const placeholders = filters.board.map(() => '?').join(',');
    conditions.push(`board IN (${placeholders})`);
    params.push(...filters.board);
  }

  if (filters.top_percentage != null) {
    const percentage = parseInt(filters.top_percentage);
    if (!isNaN(percentage)) {
      conditions.push('top_percentage <= ?');
      params.push(percentage);
    }
  }

  if (filters.dynamicFilters && typeof filters.dynamicFilters === 'object') {
    Object.entries(filters.dynamicFilters).forEach(([column, value]) => {
      if (value && value.trim()) {
        conditions.push(`${mysql.escapeId(column)} LIKE ?`);
        params.push(`%${value.trim()}%`);
      }
    });
  }

  return {
    whereClause: conditions.length ? `WHERE ${conditions.join(' AND ')}` : '',
    params
  };
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);

    const filters = {
      name: searchParams.get('name'),
      category: searchParams.get('category')?.split(',') || [],
      type: searchParams.get('type')?.split(',') || [],
      board: searchParams.get('board')?.split(',') || [],
      top_percentage: searchParams.get('top_percentage') ? parseInt(searchParams.get('top_percentage')) : null,
      dynamicFilters: {}
    };

    for (const [key, value] of searchParams.entries()) {
      if (!['name', 'category', 'type', 'board', 'top_percentage'].includes(key) && value) {
        filters.dynamicFilters[key] = value;
      }
    }

    // Use pool connection safely
    const connection = await schoolPool.getConnection();
    try {
      const { whereClause, params } = buildSchoolWhereClause(filters);

      const sql = `
        SELECT 
          school_id AS id,
          english_name AS name,
          CONCAT(IFNULL(street_number, ''), ' ', IFNULL(street, '')) AS address,
          city,
          board,
          category,
          type,
          top_percentage,
          Latitude AS lan,
          Longitude AS lng
        FROM schools
        ${whereClause}
        ORDER BY english_name ASC
      `;

      const [rows] = await connection.execute(sql, params);

      const schools = rows.map(school => ({
        ...school,
        lan: parseFloat(school.lan),
        lng: parseFloat(school.lng)
      }));

      return NextResponse.json({
        schools,
        total: schools.length,
        appliedFilters: filters
      });
    } finally {
      connection.release(); // release back to pool
    }

  } catch (error) {
    console.error('学校过滤查询失败:', error);
    return NextResponse.json({
      error: '获取过滤学校数据失败',
      details: error.message,
      schools: [],
      total: 0
    }, { status: 500 });
  }
}
