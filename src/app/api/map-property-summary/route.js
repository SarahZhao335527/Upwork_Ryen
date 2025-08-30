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
    const listingKey = searchParams.get('id');

    if (!listingKey) {
      return NextResponse.json(
        { success: false, error: 'Missing listing ID' },
        { status: 400 }
      );
    }

    const connection = await pool.getConnection();

    try {
      // 查询地图弹窗需要显示的房源简要信息
      const sql = `
        SELECT 
          ListingKey,
          ListPrice,
          MlsStatus,
          PropertyType,
          PropertySubType,
          BedroomsTotal,
          BathroomsTotalInteger,
          Address,
          City,
          StateOrProvince,
          PostalCode,
          YearBuilt,
          PublicRemarks
        FROM listings_summary 
        WHERE ListingKey = ?
      `;

      const [rows] = await connection.execute(sql, [listingKey]);

      if (rows.length === 0) {
        return NextResponse.json(
          { success: false, error: 'Property not found' },
          { status: 404 }
        );
      }

      const property = rows[0];

      // 格式化地址
      const fullAddress = [
        property.Address,
        property.City,
        property.StateOrProvince,
        property.PostalCode
      ].filter(Boolean).join(', ');

      // 格式化返回数据
      const formattedProperty = {
        id: property.ListingKey,
        price: `$${parseInt(property.ListPrice).toLocaleString()}`,
        status: property.MlsStatus,
        type: property.PropertySubType || property.PropertyType,
        bedrooms: property.BedroomsTotal || 0,
        bathrooms: property.BathroomsTotalInteger || 0,
        sqft: null, // 面积信息不在此表中
        address: fullAddress,
        yearBuilt: property.YearBuilt,
        parking: property.ParkingTotal || 0,
        listDate: property.ListingContractDate,
        description: property.PublicRemarks ? property.PublicRemarks.substring(0, 200) + '...' : null
      };

      return NextResponse.json({
        success: true,
        property: formattedProperty,
        timestamp: new Date().toISOString()
      });

    } finally {
      connection.release();
    }

  } catch (error) {
    console.error('Error in map-property-summary API:', error);
    return NextResponse.json(
      { 
        success: false,
        error: 'Failed to fetch property summary',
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
  const listingKey = searchParams.get('id');

  if (!listingKey) {
    return NextResponse.json(
      { success: false, error: 'Missing listing ID' },
      { status: 400 }
    );
  }

  let connection;
  try {
    connection = await pool.getConnection();

    // 查询地图弹窗需要显示的房源简要信息
    const sql = `
      SELECT 
        ListingKey,
        ListPrice,
        MlsStatus,
        PropertyType,
        PropertySubType,
        BedroomsTotal,
        BathroomsTotalInteger,
        Address,
        City,
        StateOrProvince,
        PostalCode,
        YearBuilt,
        PublicRemarks,
        ParkingTotal,
        ListingContractDate
      FROM listings_summary 
      WHERE ListingKey = ?
    `;

    const [rows] = await connection.execute(sql, [listingKey]);

    if (rows.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Property not found' },
        { status: 404 }
      );
    }

    const property = rows[0];

    // 格式化地址
    const fullAddress = [
      property.Address,
      property.City,
      property.StateOrProvince,
      property.PostalCode
    ].filter(Boolean).join(', ');

    // 格式化返回数据
    const formattedProperty = {
      id: property.ListingKey,
      price: `$${parseInt(property.ListPrice).toLocaleString()}`,
      status: property.MlsStatus,
      type: property.PropertySubType || property.PropertyType,
      bedrooms: property.BedroomsTotal || 0,
      bathrooms: property.BathroomsTotalInteger || 0,
      sqft: null, // 面积信息不在此表中
      address: fullAddress,
      yearBuilt: property.YearBuilt,
      parking: property.ParkingTotal || 0,
      listDate: property.ListingContractDate,
      description: property.PublicRemarks
        ? property.PublicRemarks.substring(0, 200) + '...'
        : null
    };

    return NextResponse.json({
      success: true,
      property: formattedProperty,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Error in map-property-summary API:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch property summary',
        message: error.message
      },
      { status: 500 }
    );
  } finally {
    connection?.release();
  }
}
