import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config();

async function createUserRolesTable() {
  console.log("📊 Creating user_roles table...\n");

  const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
  });

  try {
    // Create user_roles table
    console.log("1️⃣ Creating user_roles table...");
    await pool.query(`
      CREATE TABLE IF NOT EXISTS user_roles (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        slug VARCHAR(255) UNIQUE NOT NULL,
        description TEXT,
        priority INT DEFAULT 100,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_slug (slug),
        INDEX idx_priority (priority)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `);
    console.log("   ✅ Table created\n");

    // Insert default roles
    console.log("2️⃣ Inserting default roles...");
    const defaultRoles = [
      ["Admin", "admin", "Full system access", 1],
      ["Editor", "editor", "Can create and edit articles", 50],
      ["Author", "author", "Can create own articles only", 75],
      ["Contributor", "contributor", "Can submit articles for review", 90],
    ];

    for (const [name, slug, description, priority] of defaultRoles) {
      try {
        await pool.query(
          "INSERT IGNORE INTO user_roles (name, slug, description, priority) VALUES (?, ?, ?, ?)",
          [name, slug, description, priority]
        );
        console.log(`   ✅ ${name} role added`);
      } catch (e) {
        console.log(`   ℹ️  ${name} role already exists`);
      }
    }

    console.log("\n3️⃣ Verifying table...");
    const [rows] = await pool.query(
      "SELECT * FROM user_roles ORDER BY priority ASC"
    );
    console.table(rows);

    console.log("\n✅ SUCCESS! User roles table created!");
    console.log("\n📝 Default Roles:");
    console.log("   - admin: Full system access (Priority: 1)");
    console.log("   - editor: Can create and edit articles (Priority: 50)");
    console.log("   - author: Can create own articles (Priority: 75)");
    console.log("   - contributor: Can submit for review (Priority: 90)");

    await pool.end();
    process.exit(0);
  } catch (error) {
    console.error("\n❌ ERROR:", error.message);
    await pool.end();
    process.exit(1);
  }
}

createUserRolesTable();
