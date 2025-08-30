import mysql from 'mysql2/promise'

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

export default async function GET(req, res) {
  const {StreetNumber, StreetName, StreetSuffix, CountyOrParish, StateOrProvince, PostalCode} = req.query
  try{
    const sql = `
      SELECT PT.* 
      FROM PropertyTransaction PT
      JOIN PropertyLocation PL ON PT.ListingKey = PL.ListingKey
      WHERE BINARY PL.StreetNumber = BINARY ?
      AND BINARY PL.StreetName = BINARY ?
      AND BINARY PL.StreetSuffix = BINARY ?
      AND BINARY PL.CountyOrParish = BINARY ?
      AND BINARY PL.StateOrProvince = BINARY ?
      AND BINARY PL.PostalCode = BINARY ?
      ORDER BY PT.OriginalEntryTimestamp DESC
    `
    
    const [rows] = await pool.query(sql, [StreetNumber, StreetName, StreetSuffix, CountyOrParish, StateOrProvince, PostalCode]);
    res.status(200).json(rows);
  } catch (error) {
    console.error('Database query error:', error)
    return res.status(500).json({error: 'Error retrieving data', details: error.message})
  }
}