import { createPool } from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config();

async function fixSchema() {
  console.log("Starting Schema Fix/Update...");

  if (!process.env.DB_HOST) {
    console.error("Error: DB_HOST not found in .env");
    process.exit(1);
  }

  const pool = createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
  });

  try {
    const connection = await pool.getConnection();
    console.log("Connected to database.");

    // Helper to check if column exists
    async function columnExists(table, column) {
      const [rows] = await connection.query(
        `SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ? AND COLUMN_NAME = ?`,
        [process.env.DB_NAME, table, column]
      );
      return rows.length > 0;
    }

    // 1. ARTICLES TABLE UPDATES
    console.log("Checking 'articles' table...");

    if (!(await columnExists("articles", "scheduled_publish"))) {
      console.log("Adding 'scheduled_publish' column...");
      await connection.query(
        `ALTER TABLE articles ADD COLUMN scheduled_publish DATETIME DEFAULT NULL`
      );
      await connection.query(
        `ALTER TABLE articles ADD INDEX idx_scheduled (scheduled_publish)`
      );
    }

    if (!(await columnExists("articles", "seo_score"))) {
      console.log("Adding 'seo_score' column...");
      await connection.query(
        `ALTER TABLE articles ADD COLUMN seo_score INT(11) DEFAULT 0`
      );
    }

    if (!(await columnExists("articles", "published_by"))) {
      console.log("Adding 'published_by' column...");
      await connection.query(
        `ALTER TABLE articles ADD COLUMN published_by INT(11) DEFAULT NULL`
      );
    }

    if (!(await columnExists("articles", "content_plain"))) {
      console.log("Adding 'content_plain' column...");
      await connection.query(
        `ALTER TABLE articles ADD COLUMN content_plain LONGTEXT DEFAULT NULL`
      );
    }

    // 2. AUTHORS TABLE UPDATES
    console.log("Checking 'authors' table...");

    if (await columnExists("authors", "avatar")) {
      console.log(
        "Renaming 'avatar' to 'photo' and modifying type to LONGTEXT..."
      );
      await connection.query(
        `ALTER TABLE authors CHANGE avatar photo LONGTEXT DEFAULT NULL`
      );
    } else if (await columnExists("authors", "photo")) {
      console.log("Ensuring 'photo' is LONGTEXT...");
      await connection.query(
        `ALTER TABLE authors MODIFY photo LONGTEXT DEFAULT NULL`
      );
    } else {
      console.log("Adding 'photo' column...");
      await connection.query(
        `ALTER TABLE authors ADD COLUMN photo LONGTEXT DEFAULT NULL`
      );
    }

    if (await columnExists("authors", "bio")) {
      console.log("Ensuring 'bio' is LONGTEXT...");
      await connection.query(
        `ALTER TABLE authors MODIFY bio LONGTEXT DEFAULT NULL`
      );
    }

    // 3. SETTINGS TABLE CHECKS
    console.log("Checking 'settings' table...");
    // Ensure basic settings exist
    const defaultSettings = [
      { key: "site_title", value: "CMS Maslak" },
      { key: "site_description", value: "A powerful Islamic CMS" },
      { key: "main_menu", value: "[]" },
      { key: "footer_menu", value: "[]" },
      { key: "custom_scripts", value: "[]" },
      { key: "social_media", value: "[]" },
    ];

    for (const setting of defaultSettings) {
      const [rows] = await connection.query(
        `SELECT id FROM settings WHERE key_name = ?`,
        [setting.key]
      );
      if (rows.length === 0) {
        console.log(`Inserting default setting: ${setting.key}`);
        await connection.query(
          `INSERT INTO settings (key_name, value) VALUES (?, ?)`,
          [setting.key, setting.value]
        );
      }
    }

    console.log("Schema Update Complete!");
    connection.release();
  } catch (e) {
    console.error("Schema Update FAILED:", e);
  } finally {
    await pool.end();
  }
}

fixSchema();
