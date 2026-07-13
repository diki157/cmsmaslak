import { getDB } from "@/lib/db";
import fs from "fs";
import path from "path";
import { uploadFileToMinio } from "@/lib/minio-utils";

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

    // Clean original filename: replace spaces with hyphens
    const originalName = path.parse(file.name).name;
    const cleanName = originalName.replace(/\s+/g, "-");
    const uniqueSuffix = Date.now();
    let filename = `${cleanName}-${uniqueSuffix}${path.extname(file.name)}`;
    let buffer = Buffer.from(await file.arrayBuffer());

    // Process image if it is an image type
    const { isImage, processImage } = await import("@/lib/image-utils");
    if (isImage(file.type)) {
      try {
        const processed = await processImage(buffer);
        buffer = processed.buffer;
        // Keep the clean name but update to the processed extension (e.g., .avif)
        filename = `${cleanName}-${uniqueSuffix}${processed.extension}`;
      } catch (err) {
        console.error("Image processing error:", err);
      }
    }

    let finalUrl = "";
    
    try {
      // Upload to Minio, but we don't use the direct Minio URL for the frontend
      await uploadFileToMinio(buffer, filename, file.type);
      console.log("Successfully uploaded to Minio:", filename);
      // Construct SEO-friendly proxy URL
      finalUrl = `/media/${filename}`;
    } catch (minioErr) {
      console.error("Minio upload failed, falling back to local:", minioErr);
      // Fallback to local storage if Minio fails
      const filepath = path.join(uploadDir, filename);
      fs.writeFileSync(filepath, buffer);
      finalUrl = `/uploads/${filename}`;
    }

    // Save to database
    try {
      const pool = await getDB();
      if (pool) {
        await pool.query(
          "INSERT INTO gallery (filename, original_name, path, size) VALUES (?, ?, ?, ?)",
          [filename, file.name, finalUrl, file.size]
        );
      }
    } catch (dbError) {
      console.error("DB Insert Error:", dbError);
      // Continue even if DB fails
    }

    return new Response(
      JSON.stringify({
        url: finalUrl,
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
