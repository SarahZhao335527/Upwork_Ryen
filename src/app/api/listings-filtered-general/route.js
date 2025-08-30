/*import { NextResponse } from 'next/server';
import { pool } from '@/config/database';

// 构建WHERE子句
const buildWhereClause = (filters) => {
  const conditions = [];
  const params = [];

  // 基本状态过滤
  if (filters.listingStatus && filters.listingStatus !== 'All') {
    if (filters.listingStatus === 'Buy') {
      conditions.push('forRent = 0');
    } else if (filters.listingStatus === 'Rent') {
      conditions.push('forRent = 1');
    }
  }

  // 房产类型过滤
  if (filters.propertyTypes && filters.propertyTypes.length > 0) {
    const placeholders = filters.propertyTypes.map(() => '?').join(',');
    conditions.push(`propertyType IN (${placeholders})`);
    params.push(...filters.propertyTypes);
  }

  // 价格范围过滤
  if (filters.priceRange && filters.priceRange.length === 2) {
    conditions.push('CAST(REPLACE(REPLACE(price, "$", ""), ",", "") AS DECIMAL) BETWEEN ? AND ?');
    params.push(filters.priceRange[0], filters.priceRange[1]);
  }

  // 卧室数量过滤
  if (filters.bedrooms && filters.bedrooms > 0) {
    conditions.push('bed >= ?');
    params.push(filters.bedrooms);
  }

  // 浴室数量过滤
  if (filters.bathrooms && filters.bathrooms > 0) {
    conditions.push('bath >= ?');
    params.push(filters.bathrooms);
  }

  // 位置过滤
  if (filters.location && filters.location !== 'All Cities') {
    conditions.push('city = ?');
    params.push(filters.location);
  }

  // 面积过滤
  if (filters.squirefeet && filters.squirefeet.length === 2) {
    conditions.push('sqft BETWEEN ? AND ?');
    params.push(filters.squirefeet[0], filters.squirefeet[1]);
  }

  // 建造年份过滤
  if (filters.yearBuild && filters.yearBuild.length === 2) {
    conditions.push('yearBuilding BETWEEN ? AND ?');
    params.push(filters.yearBuild[0], filters.yearBuild[1]);
  }

  // 搜索查询过滤
  if (filters.searchQuery && filters.searchQuery.trim()) {
    const searchTerm = `%${filters.searchQuery.trim()}%`;
    conditions.push('(city LIKE ? OR location LIKE ? OR title LIKE ? OR features LIKE ?)');
    params.push(searchTerm, searchTerm, searchTerm, searchTerm);
  }

  // 分类过滤
  if (filters.categories && filters.categories.length > 0) {
    const categoryConditions = filters.categories.map(() => 'features LIKE ?');
    conditions.push(`(${categoryConditions.join(' AND ')})`);
    filters.categories.forEach(category => {
      params.push(`%${category}%`);
    });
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
      return 'ORDER BY yearBuilding DESC';
    case 'Price Low':
      return 'ORDER BY CAST(REPLACE(REPLACE(price, "$", ""), ",", "") AS DECIMAL) ASC';
    case 'Price High':
      return 'ORDER BY CAST(REPLACE(REPLACE(price, "$", ""), ",", "") AS DECIMAL) DESC';
    default:
      return 'ORDER BY yearBuilding DESC';
  }
};

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    
    // 解析过滤参数
    const filters = {
      listingStatus: searchParams.get('listingStatus') || 'All',
      propertyTypes: searchParams.get('propertyTypes') ? searchParams.get('propertyTypes').split(',') : [],
      priceRange: searchParams.get('priceRange') ? JSON.parse(searchParams.get('priceRange')) : [0, 100000],
      bedrooms: parseInt(searchParams.get('bedrooms')) || 0,
      bathrooms: parseInt(searchParams.get('bathrooms')) || 0,
      location: searchParams.get('location') || 'All Cities',
      squirefeet: searchParams.get('squirefeet') ? JSON.parse(searchParams.get('squirefeet')) : [],
      yearBuild: searchParams.get('yearBuild') ? JSON.parse(searchParams.get('yearBuild')) : [],
      categories: searchParams.get('categories') ? searchParams.get('categories').split(',') : [],
      searchQuery: searchParams.get('searchQuery') || '',
      sortOption: searchParams.get('sortOption') || 'Newest'
    };

    // 分页参数
    const page = parseInt(searchParams.get('page')) || 1;
    const pageSize = parseInt(searchParams.get('pageSize')) || 12;
    const offset = (page - 1) * pageSize;

    const connection = await pool.getConnection();

    try {
      // 构建查询条件
      const { whereClause, params } = buildWhereClause(filters);
      const orderClause = buildOrderClause(filters.sortOption);

      // 获取总记录数
      const countSql = `SELECT COUNT(*) as total FROM listings_summary ${whereClause}`;
      const [countResult] = await connection.execute(countSql, params);
      const totalRecords = countResult[0].total;

      // 获取过滤后的数据
      const sql = `
        SELECT * FROM listings_summary 
        ${whereClause}
        ${orderClause}
        LIMIT ? OFFSET ?
      `;

      const [rows] = await connection.execute(sql, [...params, pageSize, offset]);

      // 处理数据格式
      const listingsData = rows.map(row => ({
        ...row,
        price: `$${parseInt(row.price).toLocaleString()}`,
        features: row.features ? row.features.split(',').map(f => f.trim()) : []
      }));

      return NextResponse.json({
        listings: listingsData,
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
    console.error('Error in listings-filtered-general:', error);
    return NextResponse.json(
      { error: 'Failed to fetch filtered listings' },
      { status: 500 }
    );
  }
} */
import { NextResponse } from 'next/server';
import { pool } from '@/config/database';

// 构建WHERE子句
const buildWhereClause = (filters) => {
  const conditions = [];
  const params = [];

  if (filters.listingStatus && filters.listingStatus !== 'All') {
    conditions.push(filters.listingStatus === 'Buy' ? 'forRent = 0' : 'forRent = 1');
  }

  if (filters.propertyTypes?.length) {
    const placeholders = filters.propertyTypes.map(() => '?').join(',');
    conditions.push(`propertyType IN (${placeholders})`);
    params.push(...filters.propertyTypes);
  }

  if (filters.priceRange?.length === 2) {
    conditions.push('CAST(REPLACE(REPLACE(price, "$", ""), ",", "") AS DECIMAL) BETWEEN ? AND ?');
    params.push(filters.priceRange[0], filters.priceRange[1]);
  }

  if (filters.bedrooms > 0) {
    conditions.push('bed >= ?');
    params.push(filters.bedrooms);
  }

  if (filters.bathrooms > 0) {
    conditions.push('bath >= ?');
    params.push(filters.bathrooms);
  }

  if (filters.location && filters.location !== 'All Cities') {
    conditions.push('city = ?');
    params.push(filters.location);
  }

  if (filters.squirefeet?.length === 2) {
    conditions.push('sqft BETWEEN ? AND ?');
    params.push(filters.squirefeet[0], filters.squirefeet[1]);
  }

  if (filters.yearBuild?.length === 2) {
    conditions.push('yearBuilding BETWEEN ? AND ?');
    params.push(filters.yearBuild[0], filters.yearBuild[1]);
  }

  if (filters.searchQuery?.trim()) {
    const term = `%${filters.searchQuery.trim()}%`;
    conditions.push('(city LIKE ? OR location LIKE ? OR title LIKE ? OR features LIKE ?)');
    params.push(term, term, term, term);
  }

  if (filters.categories?.length) {
    const catConditions = filters.categories.map(() => 'features LIKE ?');
    conditions.push(`(${catConditions.join(' AND ')})`);
    params.push(...filters.categories.map(cat => `%${cat}%`));
  }

  return {
    whereClause: conditions.length ? `WHERE ${conditions.join(' AND ')}` : '',
    params
  };
};

// 构建ORDER BY子句
const buildOrderClause = (sortOption) => {
  const priceCast = 'CAST(REPLACE(REPLACE(price, "$", ""), ",", "") AS DECIMAL)';
  switch (sortOption) {
    case 'Newest': return 'ORDER BY yearBuilding DESC';
    case 'Price Low': return `ORDER BY ${priceCast} ASC`;
    case 'Price High': return `ORDER BY ${priceCast} DESC`;
    default: return 'ORDER BY yearBuilding DESC';
  }
};

export async function GET(request) {
  const { searchParams } = new URL(request.url);

  // 解析过滤参数
  const filters = {
    listingStatus: searchParams.get('listingStatus') || 'All',
    propertyTypes: searchParams.get('propertyTypes')?.split(',') || [],
    priceRange: searchParams.get('priceRange') ? JSON.parse(searchParams.get('priceRange')) : [0, 100000],
    bedrooms: parseInt(searchParams.get('bedrooms')) || 0,
    bathrooms: parseInt(searchParams.get('bathrooms')) || 0,
    location: searchParams.get('location') || 'All Cities',
    squirefeet: searchParams.get('squirefeet') ? JSON.parse(searchParams.get('squirefeet')) : [],
    yearBuild: searchParams.get('yearBuild') ? JSON.parse(searchParams.get('yearBuild')) : [],
    categories: searchParams.get('categories')?.split(',') || [],
    searchQuery: searchParams.get('searchQuery') || '',
    sortOption: searchParams.get('sortOption') || 'Newest'
  };

  const page = parseInt(searchParams.get('page')) || 1;
  const pageSize = parseInt(searchParams.get('pageSize')) || 12;
  const offset = (page - 1) * pageSize;

  let connection;
  try {
    connection = await pool.getConnection();

    const { whereClause, params } = buildWhereClause(filters);
    const orderClause = buildOrderClause(filters.sortOption);

    // 获取总记录数
    const countSql = `SELECT COUNT(*) as total FROM listings_summary ${whereClause}`;
    const [countResult] = await connection.execute(countSql, params);
    const totalRecords = countResult[0].total;

    // 获取分页数据
    const sql = `
      SELECT * FROM listings_summary
      ${whereClause}
      ${orderClause}
      LIMIT ? OFFSET ?
    `;
    const [rows] = await connection.execute(sql, [...params, pageSize, offset]);

    const listingsData = rows.map(row => ({
      ...row,
      price: `$${parseInt(row.price).toLocaleString()}`,
      features: row.features?.split(',').map(f => f.trim()) || []
    }));

    return NextResponse.json({
      listings: listingsData,
      pagination: {
        currentPage: page,
        pageSize,
        totalRecords,
        totalPages: Math.ceil(totalRecords / pageSize)
      },
      filters
    });

  } catch (error) {
    console.error('Error in listings-filtered-general:', error);
    return NextResponse.json({ error: 'Failed to fetch filtered listings' }, { status: 500 });
  } finally {
    connection?.release();
  }
}
