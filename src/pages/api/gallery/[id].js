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
      // Extract the file path from the image path
      // image.path is like "/uploads/filename.jpg", remove leading slash
      const relativePath = image.path.startsWith("/")
        ? image.path.substring(1)
        : image.path;
      const filePath = path.join(process.cwd(), "public", relativePath);

      console.log("Attempting to delete file:", filePath);
      await fs.unlink(filePath);
      console.log("File deleted successfully:", filePath);
    } catch (fileError) {
      // Log error but don't fail the request if file doesn't exist
      console.error("Error deleting file:", fileError.message);
    }

    return new Response(JSON.stringify({ success: true }), { status: 200 });
  } catch (error) {
    console.error("Gallery DELETE Error:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
    });
  }
};
