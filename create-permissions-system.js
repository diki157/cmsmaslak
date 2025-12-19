import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config();

async function createPermissionsSystem() {
  console.log("🔐 Creating Permissions System...\n");

  const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
  });

  try {
    // 1. Create permissions table
    console.log("1️⃣ Creating permissions table...");
    await pool.query(`
      CREATE TABLE IF NOT EXISTS permissions (
        id INT AUTO_INCREMENT PRIMARY KEY,
        module VARCHAR(100) NOT NULL COMMENT 'e.g: articles, products, users',
        action VARCHAR(50) NOT NULL COMMENT 'create, read, update, delete',
        name VARCHAR(255) NOT NULL COMMENT 'Human readable name',
        description TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE KEY unique_permission (module, action),
        INDEX idx_module (module)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `);
    console.log("   ✅ Permissions table created\n");

    // 2. Create role_permissions junction table
    console.log("2️⃣ Creating role_permissions table...");
    await pool.query(`
      CREATE TABLE IF NOT EXISTS role_permissions (
        id INT AUTO_INCREMENT PRIMARY KEY,
        role_id INT NOT NULL,
        permission_id INT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (role_id) REFERENCES user_roles(id) ON DELETE CASCADE,
        FOREIGN KEY (permission_id) REFERENCES permissions(id) ON DELETE CASCADE,
        UNIQUE KEY unique_role_permission (role_id, permission_id),
        INDEX idx_role (role_id),
        INDEX idx_permission (permission_id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `);
    console.log("   ✅ Role permissions table created\n");

    // 3. Insert default permissions
    console.log("3️⃣ Inserting default permissions...");

    const modules = [
      // Content Management
      { module: "articles", name: "Articles" },
      { module: "categories", name: "Categories" },
      { module: "tags", name: "Tags" },
      { module: "authors", name: "Authors" },
      { module: "pages", name: "Pages" },

      // Media
      { module: "gallery", name: "Gallery" },
      { module: "videos", name: "Videos" },

      // E-commerce
      { module: "products", name: "Products/Ads" },

      // User Management
      { module: "users", name: "Users" },
      { module: "roles", name: "User Roles" },

      // Configuration
      { module: "menus", name: "Menus" },
      { module: "settings", name: "Settings" },
    ];

    const actions = [
      {
        action: "read",
        name: "View/List",
        description: "Can view and list items",
      },
      { action: "create", name: "Create", description: "Can create new items" },
      {
        action: "update",
        name: "Edit/Update",
        description: "Can edit existing items",
      },
      { action: "delete", name: "Delete", description: "Can delete items" },
    ];

    for (const mod of modules) {
      for (const act of actions) {
        try {
          await pool.query(
            `INSERT IGNORE INTO permissions (module, action, name, description) 
             VALUES (?, ?, ?, ?)`,
            [
              mod.module,
              act.action,
              `${act.name} ${mod.name}`,
              `${act.description} in ${mod.name} module`,
            ]
          );
        } catch (e) {
          // Ignore duplicates
        }
      }
      console.log(`   ✅ ${mod.name} permissions added`);
    }

    // 4. Grant ALL permissions to Admin role
    console.log("\n4️⃣ Granting all permissions to Admin role...");
    const [adminRole] = await pool.query(
      "SELECT id FROM user_roles WHERE slug = 'admin' LIMIT 1"
    );

    if (adminRole.length > 0) {
      const adminRoleId = adminRole[0].id;
      const [allPermissions] = await pool.query("SELECT id FROM permissions");

      for (const perm of allPermissions) {
        await pool.query(
          "INSERT IGNORE INTO role_permissions (role_id, permission_id) VALUES (?, ?)",
          [adminRoleId, perm.id]
        );
      }
      console.log(
        `   ✅ Admin role has ${allPermissions.length} permissions\n`
      );
    }

    // 5. Grant limited permissions to Editor role
    console.log("5️⃣ Granting permissions to Editor role...");
    const [editorRole] = await pool.query(
      "SELECT id FROM user_roles WHERE slug = 'editor' LIMIT 1"
    );

    if (editorRole.length > 0) {
      const editorRoleId = editorRole[0].id;
      const [editorPerms] = await pool.query(`
        SELECT id FROM permissions 
        WHERE module IN ('articles', 'categories', 'tags', 'authors', 'gallery', 'videos')
        OR (module = 'pages' AND action != 'delete')
      `);

      for (const perm of editorPerms) {
        await pool.query(
          "INSERT IGNORE INTO role_permissions (role_id, permission_id) VALUES (?, ?)",
          [editorRoleId, perm.id]
        );
      }
      console.log(`   ✅ Editor role has ${editorPerms.length} permissions\n`);
    }

    // 6. Display summary
    console.log("6️⃣ Permissions Summary:");
    const [summary] = await pool.query(`
      SELECT 
        r.name as role_name,
        COUNT(rp.id) as permission_count
      FROM user_roles r
      LEFT JOIN role_permissions rp ON r.id = rp.role_id
      GROUP BY r.id, r.name
      ORDER BY r.priority ASC
    `);
    console.table(summary);

    console.log("\n" + "=".repeat(60));
    console.log("✅ SUCCESS! Permissions system created!");
    console.log("=".repeat(60));
    console.log("\n📋 What was created:");
    console.log("   1. permissions table - Stores all available permissions");
    console.log("   2. role_permissions table - Links roles to permissions");
    console.log(
      `   3. ${modules.length} modules × 4 actions = ${
        modules.length * 4
      } permissions`
    );
    console.log("   4. Admin role: Full access");
    console.log("   5. Editor role: Limited access\n");

    console.log("🎯 Next Steps:");
    console.log("   1. Navigate to /admin/roles");
    console.log("   2. Click 'Permissions' button on any role");
    console.log("   3. Configure access per module & action");
    console.log("");

    await pool.end();
    process.exit(0);
  } catch (error) {
    console.error("\n❌ ERROR:", error.message);
    console.error(error);
    await pool.end();
    process.exit(1);
  }
}

createPermissionsSystem();
