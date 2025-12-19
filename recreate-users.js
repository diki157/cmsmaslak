import mysql from "mysql2/promise";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";

dotenv.config();

async function forceRecreateUsers() {
  console.log("🔧 FORCE RECREATE Users Table\n");
  console.log("⚠️  This will DELETE ALL users and create fresh table!\n");

  const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
  });

  try {
    console.log("1️⃣ Dropping users table...");
    await pool.query("DROP TABLE IF EXISTS users");
    console.log("   ✅ Table dropped\n");

    console.log("2️⃣ Creating new users table with CORRECT structure...");
    await pool.query(`
      CREATE TABLE users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        username VARCHAR(255) UNIQUE NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        fullname VARCHAR(255),
        role VARCHAR(50) DEFAULT 'editor',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);
    console.log("   ✅ Table created\n");

    console.log("3️⃣ Verifying table structure...");
    const [columns] = await pool.query("DESCRIBE users");
    console.table(columns);

    console.log("\n4️⃣ Creating admin user...");
    const adminUsername = "admin";
    const adminEmail = "admin@example.com";
    const adminPassword = "admin123";
    const hashedPassword = await bcrypt.hash(adminPassword, 10);

    await pool.query(
      `INSERT INTO users (username, email, password, role, fullname) VALUES (?, ?, ?, ?, ?)`,
      [adminUsername, adminEmail, hashedPassword, "admin", "Administrator"]
    );
    console.log("   ✅ Admin user created\n");

    console.log("5️⃣ Verifying data...");
    const [users] = await pool.query(`
      SELECT 
        id,
        username,
        email,
        LEFT(password, 30) as password_hash,
        fullname,
        role,
        created_at
      FROM users
    `);
    console.table(users);

    console.log("\n✅ SUCCESS! Users table recreated correctly!\n");
    console.log("━".repeat(50));
    console.log("📝 LOGIN CREDENTIALS:");
    console.log("━".repeat(50));
    console.log("  Username: admin");
    console.log("  Email:    admin@example.com");
    console.log("  Password: admin123");
    console.log("━".repeat(50));
    console.log("\n⚠️  Please change password after first login!\n");

    await pool.end();
    process.exit(0);
  } catch (error) {
    console.error("\n❌ Error:", error.message);
    console.error(error);
    await pool.end();
    process.exit(1);
  }
}

forceRecreateUsers();
