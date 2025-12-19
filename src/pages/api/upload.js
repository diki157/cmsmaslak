import { getDB } from "@/lib/db";
import fs from "fs";
import path from "path";

export const POST = async ({ request }) => {
  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!file || !(file instanceof File)) {
      return new Response(JSON.stringify({ error: "No file uploaded" }), {
        status: 400,
      });
    }

    // Create uploads directory if it doesn't exist
    const uploadDir = path.join(process.cwd(), "public", "uploads");
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    // Generate unique filename
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.name);
    const filename = uniqueSuffix + ext;
    const filepath = path.join(uploadDir, filename);

    // Convert file to buffer and save
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    fs.writeFileSync(filepath, buffer);

    // Save to database
    try {
      const pool = await getDB();
      if (pool) {
        await pool.query(
          "INSERT INTO gallery (filename, original_name, path, size) VALUES (?, ?, ?, ?)",
          [filename, file.name, `/uploads/${filename}`, file.size]
        );
      }
    } catch (dbError) {
      console.error("DB Insert Error:", dbError);
      // Continue even if DB fails
    }

    return new Response(
      JSON.stringify({
        url: `/uploads/${filename}`,
        filename: filename,
        originalName: file.name,
        size: file.size,
      }),
      { status: 200 }
    );
  } catch (error) {
    console.error("Upload Error:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
    });
  }
};
