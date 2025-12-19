import mysql from "mysql2/promise";
import "dotenv/config";

async function migrate() {
  try {
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
    });

    console.log("Connected to database.");

    // Check if column exists
    const [columns] = await connection.query(
      `
            SELECT COLUMN_NAME 
            FROM INFORMATION_SCHEMA.COLUMNS 
            WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'articles' AND COLUMN_NAME = 'views'
        `,
      [process.env.DB_NAME]
    );

    if (columns.length === 0) {
      console.log("Adding views column...");
      await connection.query(
        `ALTER TABLE articles ADD COLUMN views INT DEFAULT 0`
      );
      console.log("Views column added successfully.");
    } else {
      console.log("Views column already exists.");
    }

    await connection.end();
  } catch (error) {
    console.error("Migration failed:", error);
  }
}

migrate();
