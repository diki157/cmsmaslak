import fs from "fs";
import path from "path";
import { uploadFileToMinio } from "@/lib/minio-utils";

export const POST = async ({ request }) => {
  try {
    const formData = await request.formData();
    const file = formData.get("logo");

    if (!file || !(file instanceof File)) {
      return new Response(JSON.stringify({ error: "No file uploaded" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    // Validate file type
    const allowedTypes = [
      "image/jpeg",
      "image/jpg",
      "image/png",
      "image/gif",
      "image/webp",
      "image/svg+xml",
    ];
    if (!allowedTypes.includes(file.type)) {
      return new Response(
        JSON.stringify({
          error:
            "Invalid file type. Only JPG, PNG, GIF, WebP, and SVG are allowed.",
        }),
        {
          status: 400,
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    // Validate file size (5MB max)
    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
      return new Response(
        JSON.stringify({ error: "File size must be less than 5MB" }),
        {
          status: 400,
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    // Create uploads directory if it doesn't exist
    const uploadsDir = path.join(
      process.cwd(),
      "public",
      "uploads",
      "settings"
    );
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    // Generate unique base filename
    const timestamp = Date.now();
    let filename = `logo-${timestamp}${path.extname(file.name)}`;
    let buffer = Buffer.from(await file.arrayBuffer());

    // Process image if it is an image type
    const { isImage, processImage } = await import("@/lib/image-utils");
    if (isImage(file.type)) {
      try {
        const processed = await processImage(buffer);
        buffer = processed.buffer;
        filename = `logo-${timestamp}${processed.extension}`;
      } catch (err) {
        console.error("Image processing error:", err);
      }
    }

    let publicUrl = "";

    try {
      await uploadFileToMinio(buffer, `settings/${filename}`, file.type);
      publicUrl = `/media/settings/${filename}`;
    } catch (minioErr) {
      console.error("Minio upload failed, falling back to local:", minioErr);
      const filepath = path.join(uploadsDir, filename);
      fs.writeFileSync(filepath, buffer);
      publicUrl = `/uploads/settings/${filename}`;
    }

    return new Response(
      JSON.stringify({
        success: true,
        url: publicUrl,
        filename: filename,
      }),
      {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("Upload Logo Error:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
};
