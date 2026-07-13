import { getDB } from "@/lib/db";
import fs from "fs/promises";
import path from "path";

export const DELETE = async ({ params }) => {
  try {
    const { id } = params;
    const pool = await getDB();

    if (!pool) {
      return new Response(JSON.stringify({ error: "DB Error" }), {
        status: 500,
      });
    }

    // Get image info before deleting
    const [rows] = await pool.query("SELECT * FROM gallery WHERE id = ?", [id]);

    if (rows.length === 0) {
      return new Response(JSON.stringify({ error: "Image not found" }), {
        status: 404,
      });
    }

    const image = rows[0];

    // Delete from database
    await pool.query("DELETE FROM gallery WHERE id = ?", [id]);

    // Try to delete the physical file
    try {
      // Normalize path and remove leading slash
      const cleanPath = image.path.replace(/^\/+/, "");
      // Construct absolute path
      const absolutePath = path.resolve(process.cwd(), "public", cleanPath);

      console.log(`[Gallery] Attempting to delete file: ${absolutePath}`);

      // Check if file exists before trying to delete
      const fileExists = await fs
        .access(absolutePath)
        .then(() => true)
        .catch(() => false);

      if (fileExists) {
        await fs.unlink(absolutePath);
        console.log(`[Gallery] File deleted successfully: ${absolutePath}`);
      } else {
        console.warn(
          `[Gallery] File not found on disk, skipping: ${absolutePath}`
        );
      }
    } catch (fileError) {
      console.error(
        `[Gallery] Error deleting physical file: ${fileError.message}`
      );
    }

    return new Response(JSON.stringify({ success: true }), { status: 200 });
  } catch (error) {
    console.error("Gallery DELETE Error:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
    });
  }
};
