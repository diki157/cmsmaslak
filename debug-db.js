import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config();

async function debugDatabase() {
  console.log("🔍 DATABASE DEBUGGING\n");
  console.log("=".repeat(60));

  // Show environment variables
  console.log("\n📋 Database Configuration:");
  console.log("   Host:", process.env.DB_HOST);
  console.log("   User:", process.env.DB_USER);
  console.log("   Database:", process.env.DB_NAME);
  console.log(
    "   Password:",
    process.env.DB_PASSWORD ? "***SET***" : "NOT SET"
  );

  try {
    // Create connection
    const pool = mysql.createPool({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
    });

    console.log("\n✅ Database connection successful");

    // Show current database
    const [dbResult] = await pool.query("SELECT DATABASE() as current_db");
    console.log("\n📌 Current Database:", dbResult[0].current_db);

    // Check if users table exists
    const [tables] = await pool.query("SHOW TABLES LIKE 'users'");
    console.log("\n📊 Users table exists:", tables.length > 0 ? "YES" : "NO");

    if (tables.length > 0) {
      // Show table structure
      console.log("\n📋 Current Table Structure:");
      const [columns] = await pool.query("DESCRIBE users");
      console.table(columns);

      // Show data
      console.log("\n📊 Current Data:");
      const [rows] = await pool.query("SELECT * FROM users LIMIT 5");
      console.table(rows);

      // Show raw column list
      console.log("\n🔤 Raw Column Names:");
      const [cols] = await pool.query(
        `
        SELECT COLUMN_NAME, ORDINAL_POSITION, DATA_TYPE 
        FROM INFORMATION_SCHEMA.COLUMNS 
        WHERE TABLE_NAME = 'users' 
        AND TABLE_SCHEMA = ?
        ORDER BY ORDINAL_POSITION
      `,
        [process.env.DB_NAME]
      );
      console.table(cols);
    }

    console.log("\n" + "=".repeat(60));
    console.log("\n💡 SOLUTION:");
    console.log("If table structure is wrong, we need to recreate it.");
    console.log("Would you like me to DROP and RECREATE the table? (y/n)");
    console.log("\nTo recreate: node recreate-users-confirmed.js");

    await pool.end();
    process.exit(0);
  } catch (error) {
    console.error("\n❌ ERROR:", error.message);
    console.error(error);
    process.exit(1);
  }
}

debugDatabase();
