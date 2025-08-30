// import mysql from 'mysql2/promise';

// // 共享的数据库连接池配置
// export const createDatabasePool = () => {
//   return mysql.createPool({
//     host: process.env.DB_HOST,
//     port: process.env.DB_PORT,
//     user: process.env.DB_USER,
//     password: process.env.DB_PASSWORD,
//     database: process.env.DB_NAME,
//   waitForConnections: true,
//     connectionLimit: 5,
//     queueLimit: 10,
//     acquireTimeout: 60000, // ✅ valid
//   });
// };

// // 学校数据库连接池配置
// export const createSchoolDatabasePool = () => {
//   return mysql.createPool({
//     host: process.env.DB_SCHOOLS_HOST,
//     port: parseInt(process.env.DB_SCHOOLS_PORT),
//     user: process.env.DB_SCHOOLS_USER,
//     password: process.env.DB_SCHOOLS_PASSWORD,
//     database: process.env.DB_SCHOOLS_NAME,
//     waitForConnections: true,
//     connectionLimit: 3,
//     queueLimit: 5,
//     acquireTimeout: 60000,
//     timeout: 60000,
//     reconnect: true
//   });
// };

// // 默认导出主数据库连接池
// export const pool = createDatabasePool();
// export const schoolPool = createSchoolDatabasePool(); 
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
dotenv.config();
// 主数据库连接池配置
export const createDatabasePool = () => {
  return mysql.createPool({
    host: process.env.DB_HOST,
    port: parseInt(process.env.DB_PORT, 10),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 5,
    queueLimit: 10,
    acquireTimeout: 60000, // ✅ valid
  });
};

// 学校数据库连接池配置
export const createSchoolDatabasePool = () => {
  console.log('Schools DB user:', process.env.DB_SCHOOLS_USER);
  console.log('Schools DB name:', process.env.DB_SCHOOLS_NAME);

  return mysql.createPool({
    host: process.env.DB_SCHOOLS_HOST,
    port: parseInt(process.env.DB_SCHOOLS_PORT, 10),
    user: process.env.DB_SCHOOLS_USER,
    password: process.env.DB_SCHOOLS_PASSWORD,
    database: process.env.DB_SCHOOLS_NAME,
    waitForConnections: true,
    connectionLimit: 3,
    queueLimit: 5,
    acquireTimeout: 60000,
  });
};

// 默认导出主数据库连接池
export const pool = createDatabasePool();
export const schoolPool = createSchoolDatabasePool();
