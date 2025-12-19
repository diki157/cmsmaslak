import { getDB } from "@/lib/db";

const pool = await getDB();

if (pool) {
  try {
    await pool.query(`
      ALTER TABLE pages
      ADD COLUMN keywords TEXT,
      ADD COLUMN thumbnail LONGTEXT,
      ADD COLUMN thumbnail_alt VARCHAR(255);
    `);
    console.log("Columns added successfully");
  } catch (e) {
    console.log("Columns might already exist or error:", e.message);
  }
}
