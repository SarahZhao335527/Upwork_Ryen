import mysql from 'mysql2/promise'
import {getAuth} from '@clerk/nextjs/server'

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  // 添加有效的连接超时设置
  connectTimeout: 10000,
  acquireTimeout: 10000,
  timeout: 30000,
});

export default async function GET(req, res) {
  let userId = null;
  
  try {
    // 尝试获取用户ID，但不强制要求
    const authResult = getAuth(req);
    userId = authResult?.userId;
  } catch (error) {
    console.log('用户未登录或认证失败，继续处理请求');
  }
  
  const {type, listingKey, city, longitude, latitude, page, pageSize} = req.query
  try{
    let sql = `select *,st_distance_sphere(point(longitude, latitude), point(?, ?))/1000 as distance
      from listings_summary where City=? and ListingKey<>? and `
    let sqlCount = `select count(*) as c from listings_summary where City=? and ListingKey<>? and `
    if(type == 'sold') {
      sql += `TransactionType='For Sale' and MlsStatus='Sold' order by PurchaseContractDate desc, distance asc `
      sqlCount += `TransactionType='For Sale' and MlsStatus='Sold'`
    } else if(type == 'sale') {
      sql += `TransactionType='For Sale' and ContractStatus='Available' order by OriginalEntryTimestamp desc, distance asc `
      sqlCount += `TransactionType='For Sale' and ContractStatus='Available'`
    } else if(type == 'rent') {
      sql += `TransactionType='For Lease' and MlsStatus='Leased' order by OriginalEntryTimestamp desc, distance asc `
      sqlCount += `TransactionType='For Lease' and MlsStatus='Leased'`
    }
    sql += `limit ? offset ?`
    const [rows] = await pool.query(sql, [longitude, latitude, city, listingKey, parseInt(pageSize), (page - 1) * pageSize]);
    const [rowsCount] = await pool.query(sqlCount, [city, listingKey]);

    rows.forEach(i => {
      if(userId == null && (i.MlsStatus == 'Sold' || i.MlsStatus == 'Leased')) {
        i.Address = '******'
        i.ClosePrice = '******'
        i.PurchaseContractDate = '******'
      }
    })

    const pagination = {
      page: page,
      pageSize: pageSize,
      totalRecords: rowsCount[0].c,
      totalPages: Math.ceil(rowsCount[0].c / pageSize)
    }
    res.status(200).json({
      listings: rows,
      pagination: pagination
    });
  } catch (error) {
    console.error('Database query error:', error)
    return res.status(500).json({error: 'Error retrieving data'})
  }
}