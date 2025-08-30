import { NextResponse } from "next/server"
import {hash} from 'bcrypt'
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

export async function POST(request){

  const {email, password} = await request.json()
  const hashedPassword = await hash(password, 10)
    
  const sql1 = "select * from users where email = ?"
  const [users] = await pool.query(sql1, [email])
  if(users[0]) {
    return NextResponse.json({success: false, message: '邮箱已被注册'})
  }

  const sql2 = 'insert into users(email, password, create_time) values(?, ?, now())'
  const ret = await pool.query(sql2, [email, hashedPassword]);

  return NextResponse.json({success: true})
}