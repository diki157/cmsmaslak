import { getDB } from "./src/lib/db.js";
import bcrypt from "bcryptjs";

async function fixUsersTableCorrectly() {
  console.log("🔧 Fixing users table structure properly...\n");

  const pool = await getDB();
  if (!pool) {
    console.error("❌ Database connection failed");
    process.exit(1);
  }

  try {
    // 1. Backup current data
    console.log("1️⃣ Backing up current user data...");
    const [currentUsers] = await pool.query("SELECT * FROM users");
    console.log(`   📦 Found ${currentUsers.length} user(s)`);
    console.log("   Current data:", currentUsers);

    // 2. Drop and recreate users table with correct structure
    console.log("\n2️⃣ Recreating users table with correct structure...");

    await pool.query("DROP TABLE IF EXISTS users");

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

    console.log("   ✅ Users table recreated");

    // 3. Restore data with correct mapping
    console.log("\n3️⃣ Restoring user data with correct mapping...");

    for (const oldUser of currentUsers) {
      // Map the shifted data correctly:
      // OLD: id, email(username), password(email), role(password OR role), created_at(hash OR timestamp)

      let username = oldUser.email || "admin"; // email kolom sebenarnya username
      let email = oldUser.password || "admin@example.com"; // password kolom sebenarnya email
      let password = oldUser.created_at; // created_at kolom berisi hash bcrypt
      let role = oldUser.role || "admin";

      // If password doesn't look like bcrypt hash, hash it
      if (
        !password ||
        (!password.startsWith("$2a$") && !password.startsWith("$2b$"))
      ) {
        console.log(
          `   ⚠️  Password for ${username} is not hashed, using default: "admin123"`
        );
        password = await bcrypt.hash("admin123", 10);
      }

      // Validate email format
      if (!email.includes("@")) {
        email = `${username}@example.com`;
      }

      await pool.query(
        `INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, ?)`,
        [username, email, password, role]
      );

      console.log(`   ✅ Restored user: ${username} (${email})`);
    }

    // 4. Show final structure
    console.log("\n4️⃣ Final users table structure:");
    const [structure] = await pool.query("DESCRIBE users");
    console.table(structure);

    console.log("\n5️⃣ Final users data:");
    const [finalUsers] = await pool.query(
      "SELECT id, username, email, LEFT(password, 20) as password_preview, role FROM users"
    );
    console.table(finalUsers);

    console.log("\n✅ Users table fixed successfully!");
    console.log("\n📝 Login credentials:");
    const [users] = await pool.query("SELECT username, email FROM users");
    users.forEach((u) => {
      console.log(`   Username: ${u.username}`);
      console.log(`   Email: ${u.email}`);
      console.log(
        `   Password: Use your original password OR "admin123" if reset\n`
      );
    });

    await pool.end();
    process.exit(0);
  } catch (error) {
    console.error("\n❌ Error:", error);
    await pool.end();
    process.exit(1);
  }
}

fixUsersTableCorrectly();
