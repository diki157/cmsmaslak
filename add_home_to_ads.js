import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config();

async function migrate() {
  try {
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
    });

    console.log("Connected to database.");

    // Add home column to ads table
    await connection.query(`
            ALTER TABLE ads
            ADD COLUMN home BOOLEAN DEFAULT FALSE AFTER status
        `);

    console.log("Added home column to ads table.");
    await connection.end();
    process.exit(0);
  } catch (error) {
    // Ignore if column already exists (error code 1060)
    if (error.code === "ER_DUP_FIELDNAME") {
      console.log("Column home already exists.");
      process.exit(0);
    }
    console.error("Migration failed:", error);
    process.exit(1);
  }
}

migrate();
