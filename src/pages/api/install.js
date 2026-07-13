import mysql from "mysql2/promise";
import fs from "fs/promises";
import path from "path";
import bcrypt from "bcryptjs";

export const POST = async ({ request }) => {
  try {
    const data = await request.json();
    const {
      db_host,
      db_user,
      db_password,
      db_name,
      admin_email,
      admin_password,
    } = data;

    // 1. Try to connect to the database server (without DB name first to create it)
    const connection = await mysql.createConnection({
      host: db_host,
      user: db_user,
      password: db_password,
    });

    // 2. Create Database if not exists
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${db_name}\``);
    await connection.end();

    // 3. Connect to the specific database
    const pool = mysql.createPool({
      host: db_host,
      user: db_user,
      password: db_password,
      database: db_name,
    });

    // 4. Create Tables
    // Users Table
    await pool.query(`
            CREATE TABLE IF NOT EXISTS users (
                id INT AUTO_INCREMENT PRIMARY KEY,
                username VARCHAR(255) UNIQUE,
                email VARCHAR(255) NOT NULL UNIQUE,
                password VARCHAR(255) NOT NULL,
                fullname VARCHAR(255),
                role VARCHAR(50) DEFAULT 'admin',
                photo LONGTEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            )
        `);

    // User Roles Table
    await pool.query(`
            CREATE TABLE IF NOT EXISTS user_roles (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(100) NOT NULL,
                slug VARCHAR(100) NOT NULL UNIQUE,
                description TEXT,
                priority INT DEFAULT 0,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            )
        `);

    // Permissions Table
    await pool.query(`
            CREATE TABLE IF NOT EXISTS permissions (
                id INT AUTO_INCREMENT PRIMARY KEY,
                module VARCHAR(100) NOT NULL,
                action VARCHAR(50) NOT NULL,
                name VARCHAR(255) NOT NULL,
                description TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                UNIQUE KEY unique_permission (module, action)
            )
        `);

    // Role Permissions Table
    await pool.query(`
            CREATE TABLE IF NOT EXISTS role_permissions (
                id INT AUTO_INCREMENT PRIMARY KEY,
                role_id INT NOT NULL,
                permission_id INT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                UNIQUE KEY unique_role_permission (role_id, permission_id),
                FOREIGN KEY (role_id) REFERENCES user_roles(id) ON DELETE CASCADE,
                FOREIGN KEY (permission_id) REFERENCES permissions(id) ON DELETE CASCADE
            )
        `);

    // Videos Table
    await pool.query(`
            CREATE TABLE IF NOT EXISTS videos (
                id INT AUTO_INCREMENT PRIMARY KEY,
                title VARCHAR(255) NOT NULL,
                video_url VARCHAR(255) NOT NULL,
                video_id VARCHAR(100),
                thumbnail_url VARCHAR(255),
                platform VARCHAR(50) DEFAULT 'youtube',
                description TEXT,
                status VARCHAR(20) DEFAULT 'active',
                featured BOOLEAN DEFAULT FALSE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            )
        `);

    // Authors Table
    await pool.query(`
            CREATE TABLE IF NOT EXISTS authors (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                email VARCHAR(255) UNIQUE,
                photo LONGTEXT,
                bio LONGTEXT,
                social_links TEXT,
                status VARCHAR(20) DEFAULT 'active',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            )
        `);

    // Categories Table
    await pool.query(`
            CREATE TABLE IF NOT EXISTS categories (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                slug VARCHAR(255) NOT NULL UNIQUE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

    // Tags Table
    await pool.query(`
            CREATE TABLE IF NOT EXISTS tags (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                slug VARCHAR(255) NOT NULL UNIQUE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

    // Articles Table (with all columns)
    await pool.query(`
            CREATE TABLE IF NOT EXISTS articles (
                id INT AUTO_INCREMENT PRIMARY KEY,
                title VARCHAR(255) NOT NULL,
                slug VARCHAR(255) NOT NULL UNIQUE,
                content LONGTEXT,
                keywords TEXT,
                meta_description TEXT,
                content_plain TEXT,
                tags VARCHAR(500),
                featured_image VARCHAR(255),
                category_id INT,
                author_id INT,
                published_by INT,
                views INT DEFAULT 0,
                seo_score INT DEFAULT 0,
                status VARCHAR(50) DEFAULT 'draft',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL,
                FOREIGN KEY (author_id) REFERENCES authors(id) ON DELETE SET NULL,
                FOREIGN KEY (published_by) REFERENCES authors(id) ON DELETE SET NULL
            )
        `);

    // Pages Table
    await pool.query(`
            CREATE TABLE IF NOT EXISTS pages (
                id INT AUTO_INCREMENT PRIMARY KEY,
                title VARCHAR(255) NOT NULL,
                slug VARCHAR(255) NOT NULL UNIQUE,
                content LONGTEXT,
                status VARCHAR(50) DEFAULT 'draft',
                keywords TEXT,
                thumbnail LONGTEXT,
                thumbnail_alt VARCHAR(255),
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            )
        `);

    // Settings Table
    await pool.query(`
            CREATE TABLE IF NOT EXISTS settings (
                id INT AUTO_INCREMENT PRIMARY KEY,
                key_name VARCHAR(255) NOT NULL UNIQUE,
                value LONGTEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

    // Gallery Table
    await pool.query(`
            CREATE TABLE IF NOT EXISTS gallery (
                id INT AUTO_INCREMENT PRIMARY KEY,
                filename VARCHAR(255) NOT NULL,
                original_name VARCHAR(255),
                path VARCHAR(255) NOT NULL,
                size INT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

    // Ads Table
    await pool.query(`
            CREATE TABLE IF NOT EXISTS ads (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                code VARCHAR(255),
                link TEXT,
                image VARCHAR(255),
                status VARCHAR(50) DEFAULT 'active',
                home BOOLEAN DEFAULT FALSE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            )
        `);

    // Endorsements Table
    await pool.query(`
            CREATE TABLE IF NOT EXISTS endorsements (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                image LONGTEXT,
                link TEXT,
                position VARCHAR(50) DEFAULT 'sidebar',
                show_home BOOLEAN DEFAULT FALSE,
                show_page BOOLEAN DEFAULT FALSE,
                show_article BOOLEAN DEFAULT FALSE,
                status VARCHAR(20) DEFAULT 'active',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            )
        `);

    // Adsense Table
    await pool.query(`
            CREATE TABLE IF NOT EXISTS adsense (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                position VARCHAR(50),
                script TEXT,
                status VARCHAR(20) DEFAULT 'active',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            )
        `);

    // Carousels Table
    await pool.query(`
            CREATE TABLE IF NOT EXISTS carousels (
                id INT AUTO_INCREMENT PRIMARY KEY,
                title VARCHAR(255) NOT NULL,
                image LONGTEXT,
                description TEXT,
                badges VARCHAR(255),
                buttons LONGTEXT,
                primary_button_text VARCHAR(100),
                primary_button_link VARCHAR(255),
                secondary_button_text VARCHAR(100),
                secondary_button_link VARCHAR(255),
                bottom_text VARCHAR(255),
                status VARCHAR(20) DEFAULT 'active',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            )
        `);

    // 5. Seed Roles & Admin User
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(admin_password, saltRounds);

    // Seed Roles
    await pool.query(`
        INSERT IGNORE INTO user_roles (name, slug, description, priority) VALUES 
        ('Administrator', 'admin', 'Full access', 1),
        ('Editor', 'editor', 'Can manage content', 2),
        ('Author', 'author', 'Can manage own content', 3)
    `);

    // Seed Permissions for Backup (Admin will have super access anyway by role 'admin', but for visibility in Roles UI)
    await pool.query(`
        INSERT IGNORE INTO permissions (name, module, action, description) VALUES 
        ('backup.read', 'backup', 'read', 'View Backup & Restore'),
        ('backup.create', 'backup', 'create', 'Create Backup'),
        ('backup.update', 'backup', 'update', 'Edit Backup Settings'),
        ('backup.delete', 'backup', 'delete', 'Run Restore Operations')
    `);

    // Seed Default Settings
    await pool.query(`
        INSERT IGNORE INTO settings (key_name, value) VALUES 
        ('site_title', 'CMS Maslak'),
        ('video_tausiyah_label', 'Video Tausiyah'),
        ('popular_articles_label', 'Berita Populer'),
        ('popular_articles_count', '3'),
        ('latest_articles_label', 'Artikel Terbaru'),
        ('latest_articles_count', '10'),
        ('maintenance_mode', 'off')
    `);

    // Check if admin exists
    const [rows] = await pool.query("SELECT * FROM users WHERE email = ?", [
      admin_email,
    ]);

    // Determine username from email part
    const username = admin_email.split("@")[0];

    if (rows.length === 0) {
      await pool.query(
        "INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, ?)",
        [username, admin_email, hashedPassword, "admin"]
      );
    }

    // 6. Save Configuration (Create .env and config.json files)
    const envContent = `DB_HOST=${db_host}
DB_USER=${db_user}
DB_PASSWORD=${db_password}
DB_NAME=${db_name}
`;

    // Write to .env file in root
    await fs.writeFile(".env", envContent);
    console.log("✅ Created .env file");

    // Also create config.json as fallback for hosting environments
    const configContent = {
      db: {
        host: db_host,
        user: db_user,
        password: db_password,
        database: db_name,
      },
    };
    await fs.writeFile("config.json", JSON.stringify(configContent, null, 2));
    console.log("✅ Created config.json file");

    // Update process.env for the current running process
    process.env.DB_HOST = db_host;
    process.env.DB_USER = db_user;
    process.env.DB_PASSWORD = db_password;
    process.env.DB_NAME = db_name;

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Installation Error:", error);
    let errorMessage = error.message;
    if (error.code === "ER_ACCESS_DENIED_ERROR") {
      errorMessage = "Access denied: Incorrect database username or password.";
    }
    return new Response(JSON.stringify({ error: errorMessage }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
};
