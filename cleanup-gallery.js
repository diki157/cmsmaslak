import { getDB } from "./src/lib/db.js";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function cleanupGallery() {
  console.log("Starting gallery cleanup...\n");

  const pool = await getDB();
  if (!pool) {
    console.error("Database connection failed");
    return;
  }

  const uploadDir = path.join(__dirname, "public", "uploads");

  // Ensure uploads directory exists
  if (!fs.existsSync(uploadDir)) {
    console.log("Creating uploads directory...");
    fs.mkdirSync(uploadDir, { recursive: true });
  }

  // Get all gallery records from database
  const [rows] = await pool.query("SELECT * FROM gallery");
  console.log(`Found ${rows.length} records in database\n`);

  let deletedFromDB = 0;
  let keptRecords = 0;

  // Check each database record
  for (const record of rows) {
    const relativePath = record.path.startsWith("/")
      ? record.path.substring(1)
      : record.path;
    const filePath = path.join(__dirname, "public", relativePath);

    if (!fs.existsSync(filePath)) {
      console.log(`❌ File not found: ${record.path} (ID: ${record.id})`);
      console.log(`   Deleting record from database...`);
      await pool.query("DELETE FROM gallery WHERE id = ?", [record.id]);
      deletedFromDB++;
    } else {
      keptRecords++;
    }
  }

  console.log(`\n✅ Cleanup completed!`);
  console.log(`   - Records deleted from DB: ${deletedFromDB}`);
  console.log(`   - Records kept: ${keptRecords}`);

  // Get all files in uploads directory
  console.log(`\nChecking for orphaned files...`);
  const files = fs.readdirSync(uploadDir);
  console.log(`Found ${files.length} files in uploads directory`);

  const [dbRows] = await pool.query("SELECT filename FROM gallery");
  const dbFilenames = new Set(dbRows.map((r) => r.filename));

  let orphanedFiles = 0;
  for (const file of files) {
    if (!dbFilenames.has(file)) {
      console.log(`⚠️  Orphaned file (not in DB): ${file}`);
      // Uncomment to delete orphaned files
      // fs.unlinkSync(path.join(uploadDir, file));
      orphanedFiles++;
    }
  }

  console.log(`\n📊 Summary:`);
  console.log(`   - Orphaned files found: ${orphanedFiles}`);
  console.log(
    `   - To delete orphaned files, uncomment the line in the script\n`
  );

  await pool.end();
}

cleanupGallery().catch(console.error);
