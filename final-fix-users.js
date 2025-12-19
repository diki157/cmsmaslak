import mysql from "mysql2/promise";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";

dotenv.config();

async function recreateUsersTableFinal() {
  console.log("\n" + "🔥".repeat(30));
  console.log("⚡ FINAL FIX - USERS TABLE");
  console.log("🔥".repeat(30) + "\n");

  const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
  });

  try {
    console.log("📌 Database:", process.env.DB_NAME);
    console.log("📌 Host:", process.env.DB_HOST);

    // Step 1: Disable foreign keys
    console.log("\n[1/7] Disabling foreign key checks...");
    await pool.query("SET FOREIGN_KEY_CHECKS = 0");
    console.log("      ✅ Done");

    // Step 2: Drop table
    console.log("\n[2/7] Dropping users table...");
    await pool.query("DROP TABLE IF EXISTS users");
    console.log("      ✅ Done");

    // Step 3: Create table
    console.log("\n[3/7] Creating new users table...");
    const createTableSQL = `
      CREATE TABLE users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        username VARCHAR(255) UNIQUE NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        fullname VARCHAR(255),
        role VARCHAR(50) DEFAULT 'editor',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `;
    await pool.query(createTableSQL);
    console.log("      ✅ Done");

    // Step 4: Insert admin
    console.log("\n[4/7] Creating admin user...");
    const password = "admin123";
    const hashedPassword = await bcrypt.hash(password, 10);

    await pool.query(
      "INSERT INTO users (username, email, password, fullname, role) VALUES (?, ?, ?, ?, ?)",
      ["admin", "admin@example.com", hashedPassword, "Administrator", "admin"]
    );
    console.log("      ✅ Done");

    // Step 5: Enable foreign keys
    console.log("\n[5/7] Re-enabling foreign key checks...");
    await pool.query("SET FOREIGN_KEY_CHECKS = 1");
    console.log("      ✅ Done");

    // Step 6: Verify structure
    console.log("\n[6/7] Verifying table structure...");
    const [columns] = await pool.query("DESCRIBE users");
    console.log("\n      Table Structure:");
    console.table(
      columns.map((c) => ({
        Field: c.Field,
        Type: c.Type,
        Null: c.Null,
        Key: c.Key,
        Default: c.Default,
      }))
    );

    // Step 7: Verify data
    console.log("\n[7/7] Verifying data...");
    const [users] = await pool.query(
      "SELECT id, username, email, LEFT(password,20) as pwd, fullname, role FROM users"
    );
    console.log("\n      User Data:");
    console.table(users);

    console.log("\n" + "=".repeat(60));
    console.log("✅ SUCCESS! Table recreated successfully!");
    console.log("=".repeat(60));

    console.log("\n📝 LOGIN CREDENTIALS:");
    console.log("┌─────────────────────────────────┐");
    console.log("│  Username: admin                │");
    console.log("│  Password: admin123             │");
    console.log("│  Email:    admin@example.com    │");
    console.log("└─────────────────────────────────┘");

    console.log("\n📍 Next Steps:");
    console.log("   1. CLOSE your database viewer (HeidiSQL)");
    console.log("   2. RE-OPEN database viewer");
    console.log("   3. Refresh table list (F5)");
    console.log("   4. View 'users' table");
    console.log("   5. Login at: http://localhost:4321/admin/login");

    console.log("\n⚠️  IMPORTANT:");
    console.log("   Close and re-open HeidiSQL to clear cache!");
    console.log("");

    await pool.end();
    process.exit(0);
  } catch (error) {
    console.error("\n❌ ERROR:", error.message);
    console.error(error);

    try {
      await pool.query("SET FOREIGN_KEY_CHECKS = 1");
    } catch (e) {}

    await pool.end();
    process.exit(1);
  }
}

recreateUsersTableFinal();
