const mysql = require('mysql2/promise');
require('dotenv').config(); // load .env

(async () => {
  try {
    const connection = await mysql.createConnection({
      host: process.env.DB_SCHOOLS_HOST,
      port: parseInt(process.env.DB_SCHOOLS_PORT),
      user: process.env.DB_SCHOOLS_USER,
      password: process.env.DB_SCHOOLS_PASSWORD,
      database: process.env.DB_SCHOOLS_NAME
    });
    console.log('Connected successfully!');
    await connection.end();
  } catch (err) {
    console.error('Connection failed:', err);
  }
})();
