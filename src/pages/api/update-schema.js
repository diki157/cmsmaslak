import { getDB } from "@/lib/db";

export const POST = async ({ request }) => {
  try {
    const pool = await getDB();

    // 1. Articles Table Updates
    try {
      // Add NEW columns if they don't exist
      const [columns] = await pool.query("SHOW COLUMNS FROM articles");
      const columnNames = columns.map((c) => c.Field);

      if (!columnNames.includes("keywords")) {
        await pool.query(
          "ALTER TABLE articles ADD COLUMN keywords TEXT AFTER content"
        );
      }
      if (!columnNames.includes("meta_description")) {
        await pool.query(
          "ALTER TABLE articles ADD COLUMN meta_description TEXT AFTER keywords"
        );
      }
      if (!columnNames.includes("content_plain")) {
        await pool.query(
          "ALTER TABLE articles ADD COLUMN content_plain TEXT AFTER meta_description"
        );
      }
      if (!columnNames.includes("published_by")) {
        await pool.query(
          "ALTER TABLE articles ADD COLUMN published_by INT AFTER author_id"
        );
      }
      if (!columnNames.includes("seo_score")) {
        await pool.query(
          "ALTER TABLE articles ADD COLUMN seo_score INT DEFAULT 0 AFTER views"
        );
      }
    } catch (err) {
      console.error("Articles table update error:", err.message);
    }

    // 1.5 Carousels Table Updates
    try {
      const [columns] = await pool.query("SHOW COLUMNS FROM carousels");
      const columnNames = columns.map((c) => c.Field);
      if (!columnNames.includes("buttons")) {
        await pool.query(
          "ALTER TABLE carousels ADD COLUMN buttons LONGTEXT AFTER badges"
        );
      }
    } catch (err) {
      console.error("Carousels table update error:", err.message);
    }

    // 2. Authors Table Updates (LONGTEXT for photo/bio)
    try {
      await pool.query("ALTER TABLE authors MODIFY COLUMN photo LONGTEXT");
      await pool.query("ALTER TABLE authors MODIFY COLUMN bio LONGTEXT");

      const [authCols] = await pool.query("SHOW COLUMNS FROM authors");
      const authColNames = authCols.map((c) => c.Field);
      if (!authColNames.includes("social_links")) {
        await pool.query(
          "ALTER TABLE authors ADD COLUMN social_links TEXT AFTER bio"
        );
      }
      if (!authColNames.includes("status")) {
        await pool.query(
          "ALTER TABLE authors ADD COLUMN status VARCHAR(20) DEFAULT 'active' AFTER social_links"
        );
      }
    } catch (err) {
      console.error("Authors table update error:", err.message);
    }

    // 3. Users Table Updates (LONGTEXT for photo)
    try {
      await pool.query("ALTER TABLE users MODIFY COLUMN photo LONGTEXT");
    } catch (err) {
      console.error("Users table update error:", err.message);
    }

    // 4. Create Recent Tables
    // Endorsements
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

    // Adsense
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

    // Carousels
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


    // 5. Seed Missing Settings & Permissions
    await pool.query(`
            INSERT IGNORE INTO settings (key_name, value) VALUES 
            ('video_tausiyah_label', 'Video Tausiyah'),
            ('popular_articles_label', 'Berita Populer'),
            ('popular_articles_count', '3'),
            ('latest_articles_label', 'Artikel Terbaru'),
            ('latest_articles_count', '10'),
            ('maintenance_mode', 'off')
        `);

    await pool.query(`
            INSERT IGNORE INTO permissions (name, module, action, description) VALUES 
            ('backup.read', 'backup', 'read', 'View Backup & Restore'),
            ('backup.create', 'backup', 'create', 'Create Backup'),
            ('backup.update', 'backup', 'update', 'Edit Backup Settings'),
            ('backup.delete', 'backup', 'delete', 'Run Restore Operations')
        `);

    return new Response(
      JSON.stringify({
        success: true,
        message: "Schema updated successfully",
      }),
      {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("Schema update error:", error);
    return new Response(
      JSON.stringify({
        error: error.message,
        details: "Check console for more details",
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }
    );
  }
};
