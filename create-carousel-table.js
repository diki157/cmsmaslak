import mysql from 'mysql2/promise';
import fs from 'fs';
import path from 'path';

// Load config like db.js does
let dbConfig = null;
try {
  const configPath = path.resolve(process.cwd(), "config.json");
  if (fs.existsSync(configPath)) {
    dbConfig = JSON.parse(fs.readFileSync(configPath, "utf-8")).db;
  }
} catch (e) {}

if (!dbConfig && process.env.DB_HOST) {
  dbConfig = {
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
  };
}

async function run() {
  if (!dbConfig) {
    console.log("No DB config found");
    return;
  }
  const connection = await mysql.createConnection(dbConfig);
  await connection.query(`
    CREATE TABLE IF NOT EXISTS carousels (
      id INT AUTO_INCREMENT PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      image VARCHAR(1000) NOT NULL,
      description TEXT,
      badges VARCHAR(500),
      primary_button_text VARCHAR(100),
      primary_button_link VARCHAR(500),
      secondary_button_text VARCHAR(100),
      secondary_button_link VARCHAR(500),
      bottom_text VARCHAR(255),
      status VARCHAR(50) DEFAULT 'active',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);
  console.log("carousels table created successfully");
  await connection.end();
}

run().catch(console.error);
