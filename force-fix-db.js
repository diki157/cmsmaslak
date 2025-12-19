import mysql from "mysql2/promise";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";

dotenv.config();

async function forceFixDatabase() {
  console.log("⚡ FORCE FIX Database - Handling Foreign Keys\n");

  const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
  });

  try {
    // Disable foreign key checks temporarily
    console.log("1️⃣ Disabling foreign key checks...");
    await pool.query("SET FOREIGN_KEY_CHECKS = 0");
    console.log("   ✅ Foreign key checks disabled\n");

    // Drop users table
    console.log("2️⃣ Force dropping users table...");
    await pool.query("DROP TABLE IF EXISTS users");
    console.log("   ✅ Table dropped\n");

    // Create users table with correct structure
    console.log("3️⃣ Creating users table with CORRECT structure...");
    await pool.query(`
      CREATE TABLE users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        username VARCHAR(255) UNIQUE NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        fullname VARCHAR(255),
        role VARCHAR(50) DEFAULT 'editor',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_username (username),
        INDEX idx_email (email)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    console.log("   ✅ Table created\n");

    // Re-enable foreign key checks
    console.log("4️⃣ Re-enabling foreign key checks...");
    await pool.query("SET FOREIGN_KEY_CHECKS = 1");
    console.log("   ✅ Foreign key checks enabled\n");

    // Verify table structure
    console.log("5️⃣ Verifying table structure...");
    const [columns] = await pool.query("DESCRIBE users");
    console.log("\n📋 Table Structure:");
    console.table(columns);

    // Create admin user
    console.log("\n6️⃣ Creating admin user...");
    const hashedPassword = await bcrypt.hash("admin123", 10);

    await pool.query(
      `INSERT INTO users (username, email, password, fullname, role) 
       VALUES (?, ?, ?, ?, ?)`,
      ["admin", "admin@example.com", hashedPassword, "Administrator", "admin"]
    );
    console.log("   ✅ Admin user created\n");

    // Verify data
    console.log("7️⃣ Verifying data in database...");
    const [users] = await pool.query(`
      SELECT 
        id,
        username,
        email,
        LEFT(password, 20) as password_preview,
        fullname,
        role
      FROM users
    `);
    console.log("\n📊 User Data:");
    console.table(users);

    // Final check - read raw data
    console.log("\n8️⃣ Final verification (RAW)...");
    const [rawData] = await pool.query("SELECT * FROM users WHERE id = 1");
    if (rawData.length > 0) {
      const user = rawData[0];
      console.log("✅ USER DATA VERIFIED:");
      console.log("   ID:", user.id);
      console.log("   Username:", user.username);
      console.log("   Email:", user.email);
      console.log("   Password Hash:", user.password.substring(0, 30) + "...");
      console.log("   Fullname:", user.fullname);
      console.log("   Role:", user.role);
    }

    console.log("\n" + "=".repeat(60));
    console.log("✅ SUCCESS! Database fixed!");
    console.log("=".repeat(60));
    console.log("\n📝 LOGIN CREDENTIALS:");
    console.log("   Username: admin");
    console.log("   Email:    admin@example.com");
    console.log("   Password: admin123");
    console.log("\n⚠️  IMPORTANT:");
    console.log("   1. Refresh your database viewer (F5)");
    console.log(
      "   2. Check that columns are: id, username, email, password, fullname, role"
    );
    console.log("   3. Login at: http://localhost:4321/admin/login");
    console.log("   4. Change password after login!\n");

    await pool.end();
    process.exit(0);
  } catch (error) {
    console.error("\n❌ ERROR:", error.message);
    console.error(error);

    // Try to re-enable foreign keys even on error
    try {
      await pool.query("SET FOREIGN_KEY_CHECKS = 1");
    } catch (e) {
      // Ignore
    }

    await pool.end();
    process.exit(1);
  }
}

forceFixDatabase();
