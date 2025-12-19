import { getDB } from "@/lib/db";

export const DELETE = async ({ params }) => {
  try {
    const { id } = params;
    const pool = await getDB();

    if (!pool) {
      return new Response(JSON.stringify({ error: "DB Error" }), {
        status: 500,
      });
    }

    // Check if video exists
    const [rows] = await pool.query("SELECT * FROM videos WHERE id = ?", [id]);

    if (rows.length === 0) {
      return new Response(JSON.stringify({ error: "Video not found" }), {
        status: 404,
      });
    }

    // Delete from database
    await pool.query("DELETE FROM videos WHERE id = ?", [id]);

    return new Response(JSON.stringify({ success: true }), { status: 200 });
  } catch (error) {
    console.error("Videos DELETE Error:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
    });
  }
};
