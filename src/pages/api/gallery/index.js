import { getDB } from "@/lib/db";

export async function GET({ request }) {
  const pool = await getDB();
  if (!pool) {
    return new Response(JSON.stringify({ error: "Database connection failed" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }

  try {
    // Fetch only images from gallery
    const [rows] = await pool.query(
      "SELECT id, path, original_name, created_at FROM gallery WHERE path REGEXP '\\.(jpg|jpeg|png|webp|gif|avif)$' ORDER BY created_at DESC"
    );
    
    return new Response(JSON.stringify(rows), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Gallery API Error:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
