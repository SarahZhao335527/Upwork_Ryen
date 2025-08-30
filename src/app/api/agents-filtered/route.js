import { NextResponse } from 'next/server';
import { pool } from '@/config/database';

// 构建WHERE子句
const buildWhereClause = (filters) => {
  const conditions = [];
  const params = [];

  // 代理类型过滤
  if (filters.propertyTypes && filters.propertyTypes.length > 0) {
    const placeholders = filters.propertyTypes.map(() => '?').join(',');
    conditions.push(`propertyType IN (${placeholders})`);
    params.push(...filters.propertyTypes);
  }

  // 位置过滤
  if (filters.location && filters.location !== 'All Cities') {
    conditions.push('location = ?');
    params.push(filters.location);
  }

  // 搜索查询过滤
  if (filters.searchQuery && filters.searchQuery.trim()) {
    const searchTerm = `%${filters.searchQuery.trim()}%`;
    conditions.push('(name LIKE ? OR email LIKE ? OR phone LIKE ? OR location LIKE ?)');
    params.push(searchTerm, searchTerm, searchTerm, searchTerm);
  }

  return {
    whereClause: conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '',
    params
  };
};

// 构建ORDER BY子句
const buildOrderClause = (sortOption) => {
  switch (sortOption) {
    case 'Newest':
      return 'ORDER BY id DESC';
    case 'Name A-Z':
      return 'ORDER BY name ASC';
    case 'Name Z-A':
      return 'ORDER BY name DESC';
    default:
      return 'ORDER BY id DESC';
  }
};

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    
    // 解析过滤参数
    const filters = {
      propertyTypes: searchParams.get('propertyTypes') ? searchParams.get('propertyTypes').split(',') : [],
      location: searchParams.get('location') || 'All Cities',
      searchQuery: searchParams.get('searchQuery') || '',
      sortOption: searchParams.get('sortOption') || 'Newest'
    };

    // 分页参数
    const page = parseInt(searchParams.get('page')) || 1;
    const pageSize = parseInt(searchParams.get('pageSize')) || 15;
    const offset = (page - 1) * pageSize;

    const connection = await pool.getConnection();

    try {
      // 构建查询条件
      const { whereClause, params } = buildWhereClause(filters);
      const orderClause = buildOrderClause(filters.sortOption);

      // 获取总记录数
      const countSql = `SELECT COUNT(*) as total FROM agents ${whereClause}`;
      const [countResult] = await connection.execute(countSql, params);
      const totalRecords = countResult[0].total;

      // 获取过滤后的数据
      const sql = `
        SELECT * FROM agents 
        ${whereClause}
        ${orderClause}
        LIMIT ? OFFSET ?
      `;

      const [rows] = await connection.execute(sql, [...params, pageSize, offset]);

      return NextResponse.json({
        agents: rows,
        pagination: {
          currentPage: page,
          pageSize,
          totalRecords,
          totalPages: Math.ceil(totalRecords / pageSize)
        },
        filters
      });

    } finally {
      connection.release();
    }

  } catch (error) {
    console.error('Error in agents-filtered:', error);
    return NextResponse.json(
      { error: 'Failed to fetch filtered agents' },
      { status: 500 }
    );
  }
} 