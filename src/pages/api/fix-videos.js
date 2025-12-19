import { getDB } from "@/lib/db";

export const GET = async () => {
  try {
    const pool = await getDB();

    if (!pool) {
      return new Response(
        JSON.stringify({ error: "Database connection failed" }),
        {
          status: 500,
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    const fixes = [];

    // Check if columns exist before renaming
    const [columns] = await pool.query("SHOW COLUMNS FROM videos");
    const columnNames = columns.map((col) => col.Field);

    // Fix 'url' -> 'video_url' if needed
    if (columnNames.includes("url") && !columnNames.includes("video_url")) {
      await pool.query(
        "ALTER TABLE videos CHANGE COLUMN url video_url VARCHAR(255) NOT NULL"
      );
      fixes.push("Renamed 'url' to 'video_url'");
    }

    // Fix 'thumbnail' -> 'thumbnail_url' if needed
    if (
      columnNames.includes("thumbnail") &&
      !columnNames.includes("thumbnail_url")
    ) {
      await pool.query(
        "ALTER TABLE videos CHANGE COLUMN thumbnail thumbnail_url VARCHAR(255)"
      );
      fixes.push("Renamed 'thumbnail' to 'thumbnail_url'");
    }

    // Fix status default value
    await pool.query(
      "ALTER TABLE videos MODIFY COLUMN status VARCHAR(20) DEFAULT 'active'"
    );
    fixes.push("Updated status default to 'active'");

    // Get updated column info
    const [updatedColumns] = await pool.query("SHOW COLUMNS FROM videos");

    return new Response(
      JSON.stringify({
        success: true,
        message: "Videos table fixed successfully!",
        fixes: fixes,
        columns: updatedColumns,
      }),
      {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("Fix Videos Table Error:", error);
    return new Response(
      JSON.stringify({
        error: error.message,
        hint: "You may need to run this SQL manually in phpMyAdmin",
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }
    );
  }
};
