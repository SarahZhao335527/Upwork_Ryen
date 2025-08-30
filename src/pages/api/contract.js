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

export default async function POST(req, res) {
  const {name, email, phone, support, comment} = req.body
  try{
    const sql = `insert into contract(name, email, phone, support, comment, create_time) values(?,?,?,?,?, now())`
    await pool.execute(sql, [name, email, phone, support, comment]);
    res.status(200).json({success: true});
  } catch (error) {
    console.error('Database query error:', error)
    return res.status(500).json({error: 'Error retrieving data'})
  }
}