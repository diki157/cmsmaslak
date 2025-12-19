import { getDB } from "./src/lib/db.js";

async function createVideosTable() {
  console.log("Creating videos table...\n");

  const pool = await getDB();
  if (!pool) {
    console.error("Database connection failed");
    return;
  }

  try {
    // Create videos table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS videos (
        id INT AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        video_url TEXT NOT NULL,
        thumbnail_url TEXT,
        description TEXT,
        platform VARCHAR(50) DEFAULT 'youtube',
        video_id VARCHAR(100),
        duration VARCHAR(20),
        status ENUM('active', 'inactive') DEFAULT 'active',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    console.log("✅ Videos table created successfully!");
  } catch (error) {
    console.error("Error creating table:", error);
  } finally {
    await pool.end();
  }
}

createVideosTable().catch(console.error);
