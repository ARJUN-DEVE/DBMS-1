import mysql from 'mysql2/promise';

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: parseInt(process.env.DB_PORT || '3306', 10), // This line reads the port
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

export async function query(sql, params) {
  try {
    const [rows] = await pool.execute(sql, params);
    return rows;
  } catch (error) {
    console.error('[DATABASE_QUERY_ERROR]', error);
    if (error.code === 'ER_BAD_DB_ERROR') {
      throw new Error(`Database '${process.env.DB_NAME}' not found.`);
    }
    if (error.code === 'ER_ACCESS_DENIED_ERROR') {
      throw new Error('Access denied. Check your DB_USER and DB_PASSWORD.');
    }
    throw new Error('Database query failed.');
  }
}