import { createPool } from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config();

async function migrate() {
  console.log(
    "Starting migration: Adding scheduled_publish column to articles table..."
  );

  if (!process.env.DB_HOST) {
    console.error("Error: DB_HOST not found in .env");
    process.exit(1);
  }

  const pool = createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
  });

  try {
    // Check if column exists first to avoid error
    const [columns] = await pool.query(
      `
      SELECT COLUMN_NAME 
      FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'articles' AND COLUMN_NAME = 'scheduled_publish'
    `,
      [process.env.DB_NAME]
    );

    if (columns.length > 0) {
      console.log("Column 'scheduled_publish' already exists. Skipping.");
    } else {
      console.log("Column not found. Adding now...");
      await pool.query(`
        ALTER TABLE articles
        ADD COLUMN scheduled_publish DATETIME NULL DEFAULT NULL;
      `);
      console.log("SUCCESS: Column 'scheduled_publish' added successfully.");
    }
  } catch (e) {
    console.error("Migration FAILED:", e);
  } finally {
    await pool.end();
  }
}

migrate();
