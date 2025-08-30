import NextAuth from "next-auth"
import CredentialsProvider from "next-auth/providers/credentials"
import GoogleProvider from "next-auth/providers/google"
import mysql from 'mysql2/promise';
import { compare } from "bcrypt";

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

const handler = NextAuth({
  pages: {
    signIn: '/login'
  },
  providers: [
    CredentialsProvider({
      credentials: {
        username: { label: 'Username', type: "text", placeholder: "jsmith" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials, req) {
        const sql = 'select * from users where email=?'
        const [users] = await pool.query(sql, [credentials.email]);
        if (users[0]) {
          const correct = compare(users[0].password, credentials.password)
          if(correct) {
            return users[0]
          }
        }
        return null
      }
    }),
    GoogleProvider({
      clientId: "aaa",
      clientSecret: "ccc"
    })
  ]
})

export { handler as GET, handler as POST }