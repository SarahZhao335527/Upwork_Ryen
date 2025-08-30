import { NextResponse } from 'next/server';
import mysql from 'mysql2/promise';

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    
    // 分页参数
    const page = parseInt(searchParams.get('page')) || 1;
    const pageSize = parseInt(searchParams.get('pageSize')) || 8; // 默认每页8条
    const offset = (page - 1) * pageSize;

    // 可选过滤条件
    const status = searchParams.get('status') || 'Active';
    const featured = searchParams.get('featured'); // 'true' 表示只返回特色房源
    const priceRange = searchParams.get('priceRange'); // 格式: "min,max"

    const connection = await pool.getConnection();

    try {
      let whereClause = 'WHERE 1=1';
      let params = [];

      // 状态过滤
      if (status && status !== 'All') {
        whereClause += ' AND MlsStatus = ?';
        params.push(status);
      }

      // 特色房源过滤（可以根据具体业务逻辑调整）
      if (featured === 'true') {
        whereClause += ' AND PropertyType = ?';
        params.push('Residential');
      }

      // 价格范围过滤
      if (priceRange) {
        const [minPrice, maxPrice] = priceRange.split(',').map(Number);
        if (minPrice && !isNaN(minPrice)) {
          whereClause += ' AND ListPrice >= ?';
          params.push(minPrice);
        }
        if (maxPrice && !isNaN(maxPrice)) {
          whereClause += ' AND ListPrice <= ?';
          params.push(maxPrice);
        }
      }

      // 获取总记录数
      const countSql = `SELECT COUNT(*) as total FROM listings_summary ${whereClause}`;
      const [countResult] = await connection.execute(countSql, params);
      const totalRecords = countResult[0].total;

      // 获取房源列表数据 - 只使用确定存在的字段
      const sql = `
        SELECT 
          ListingKey,
          ListPrice,
          OriginalListPrice,
          MlsStatus,
          PropertyType,
          PropertySubType,
          BedroomsTotal,
          BathroomsTotalInteger,
          Address,
          City,
          TransactionType,
          ContractStatus,
          OriginalEntryTimestamp
        FROM listings_summary 
        ${whereClause}
        ORDER BY OriginalEntryTimestamp DESC
        LIMIT ? OFFSET ?
      `;

      const [rows] = await connection.execute(sql, [...params, pageSize, offset]);

      // 格式化数据
      const listings = rows.map(row => {
        // 格式化地址
        const fullAddress = [
          row.Address,
          row.City
        ].filter(Boolean).join(', ');

        return {
          id: row.ListingKey,
          price: `$${parseInt(row.ListPrice).toLocaleString()}`,
          originalPrice: parseInt(row.ListPrice),
          status: row.MlsStatus,
          type: row.PropertySubType || row.PropertyType,
          bedrooms: row.BedroomsTotal || 0,
          bathrooms: row.BathroomsTotalInteger || 0,
          sqft: null, // 面积信息不在此表中
          sqftDisplay: null,
          address: fullAddress,
          city: row.City,
          yearBuilt: null, // YearBuilt字段不在此表中
          parking: 0, // ParkingTotal字段不在此表中
          listDate: null, // ListingContractDate字段不在此表中
          photosCount: 0, // PhotosCount字段不在此表中
          description: null, // PublicRemarks字段可能不存在
          timestamp: row.OriginalEntryTimestamp
        };
      });

      return NextResponse.json({
        success: true,
        listings,
        pagination: {
          currentPage: page,
          pageSize,
          totalRecords,
          totalPages: Math.ceil(totalRecords / pageSize),
          hasNextPage: page < Math.ceil(totalRecords / pageSize),
          hasPrevPage: page > 1
        },
        filters: {
          status,
          featured,
          priceRange
        },
        timestamp: new Date().toISOString()
      });

    } finally {
      connection.release();
    }

  } catch (error) {
    console.error('Error in homepage-listings API:', error);
    return NextResponse.json(
      { 
        success: false,
        error: 'Failed to fetch homepage listings',
        message: error.message 
      },
      { status: 500 }
    );
  }
}