import mysql from "mysql2/promise";
import dotenv from "dotenv";
import fs from "fs";
import path from "path";

dotenv.config();

let pool;
let dbConfig = null;

// Try to load config from config.json as fallback
function loadConfigFromFile() {
  try {
    const configPath = path.resolve(process.cwd(), "config.json");
    if (fs.existsSync(configPath)) {
      const configFile = fs.readFileSync(configPath, "utf-8");
      const config = JSON.parse(configFile);
      console.log("✅ Loaded database config from config.json");
      return config.db;
    }
  } catch (error) {
    console.error("Error loading config.json:", error.message);
  }
  return null;
}

export async function getDB() {
  // Check if configuration files actually exist right now
  const envPath = path.resolve(process.cwd(), ".env");
  const configPath = path.resolve(process.cwd(), "config.json");
  
  if (!fs.existsSync(envPath) && !fs.existsSync(configPath)) {
    // If both files are gone, reset the connection pool and force install
    pool = null;
    dbConfig = null;
    return null;
  }

  if (pool) return pool;

  // Priority 1: Use environment variables
  if (process.env.DB_HOST) {
    console.log("✅ Using environment variables for DB config");
    dbConfig = {
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
    };
  }
  // Priority 2: Load from config.json
  else if (!dbConfig) {
    dbConfig = loadConfigFromFile();
  }

  // If no config found, return null (will trigger install page)
  if (!dbConfig) {
    console.log(
      "❌ No database configuration found (neither .env nor config.json)"
    );
    return null;
  }

  try {
    pool = mysql.createPool({
      ...dbConfig,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
    });

    // Test the connection
    await pool.query("SELECT 1");
    console.log("✅ Database connection pool created successfully");

    return pool;
  } catch (error) {
    console.error("❌ Database connection failed:", error.message);
    return null;
  }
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
