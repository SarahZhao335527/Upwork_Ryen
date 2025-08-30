/*import { NextResponse } from 'next/server';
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
    
    // 可选的过滤条件
    const listingStatus = searchParams.get('status') || 'Active'; // Active, Sold, etc.
    const bounds = searchParams.get('bounds'); // 地图边界，格式: "sw_lat,sw_lng,ne_lat,ne_lng"
    
    const connection = await pool.getConnection();

    try {
      let whereClause = 'WHERE latitude IS NOT NULL AND longitude IS NOT NULL';
      let params = [];
      
      if (listingStatus && listingStatus !== 'All') {
        whereClause += ' AND MlsStatus = ?';
        params.push(listingStatus);
      }

      // 如果提供了地图边界，只返回可见区域内的房源
      if (bounds) {
        const [sw_lat, sw_lng, ne_lat, ne_lng] = bounds.split(',').map(Number);
        whereClause += ' AND latitude BETWEEN ? AND ? AND longitude BETWEEN ? AND ?';
        params.push(sw_lat, ne_lat, sw_lng, ne_lng);
      }

      // 只查询地图显示必需的字段
      const sql = `
        SELECT 
          ListingKey,
          latitude,
          longitude,
          ListPrice,
          MlsStatus,
          PropertyType,
          PropertySubType
        FROM listings_summary 
        ${whereClause}
        ORDER BY OriginalEntryTimestamp DESC
        LIMIT 1000
      `;

      const [rows] = await connection.execute(sql, params);

      // 格式化数据 - 只包含地图标记需要的基本信息
      const locations = rows.map(row => ({
        id: row.ListingKey,
        lat: parseFloat(row.latitude),
        lng: parseFloat(row.longitude),
        price: parseInt(row.ListPrice),
        status: row.MlsStatus,
        type: row.PropertySubType || row.PropertyType
      }));

      return NextResponse.json({
        success: true,
        locations,
        count: locations.length,
        timestamp: new Date().toISOString()
      });

    } finally {
      connection.release();
    }

  } catch (error) {
    console.error('Error in map-locations API:', error);
    return NextResponse.json(
      { 
        success: false,
        error: 'Failed to fetch map locations',
        message: error.message 
      },
      { status: 500 }
    );
  }
}*/
import { NextResponse } from 'next/server';
import { pool } from '@/config/database';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const listingStatus = searchParams.get('status') || 'Active'; // Active, Sold, etc.
  const bounds = searchParams.get('bounds'); // "sw_lat,sw_lng,ne_lat,ne_lng"

  let connection;
  try {
    connection = await pool.getConnection();

    // 构建WHERE条件
    const conditions = ['latitude IS NOT NULL AND longitude IS NOT NULL'];
    const params = [];

    if (listingStatus && listingStatus !== 'All') {
      conditions.push('MlsStatus = ?');
      params.push(listingStatus);
    }

    if (bounds) {
      const [sw_lat, sw_lng, ne_lat, ne_lng] = bounds.split(',').map(Number);
      conditions.push('latitude BETWEEN ? AND ? AND longitude BETWEEN ? AND ?');
      params.push(sw_lat, ne_lat, sw_lng, ne_lng);
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

    // 查询仅需地图显示的字段
    const sql = `
      SELECT 
        ListingKey,
        latitude,
        longitude,
        ListPrice,
        MlsStatus,
        PropertyType,
        PropertySubType
      FROM listings_summary
      ${whereClause}
      ORDER BY OriginalEntryTimestamp DESC
      LIMIT 1000
    `;

    const [rows] = await connection.execute(sql, params);

    const locations = rows.map(row => ({
      id: row.ListingKey,
      lat: parseFloat(row.latitude),
      lng: parseFloat(row.longitude),
      price: parseInt(row.ListPrice),
      status: row.MlsStatus,
      type: row.PropertySubType || row.PropertyType
    }));

    return NextResponse.json({
      success: true,
      locations,
      count: locations.length,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Error in map-locations API:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch map locations',
        message: error.message
      },
      { status: 500 }
    );
  } finally {
    connection?.release();
  }
}
