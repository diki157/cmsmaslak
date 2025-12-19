import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config();

let pool;

export async function getDB() {
  if (pool) return pool;

  if (!process.env.DB_HOST) {
    console.log("DB_HOST not found in process.env");
    return null;
  }

  pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
  });

  return pool;
}

export async function checkConnection(config) {
  try {
    const tempPool = mysql.createPool({
      ...config,
      waitForConnections: true,
      connectionLimit: 1,
      queueLimit: 0,
    });
    const connection = await tempPool.getConnection();
    await connection.ping();
    connection.release();
    await tempPool.end();
    return true;
  } catch (error) {
    console.error("DB Connection Error:", error);
    return false;
  }
}
