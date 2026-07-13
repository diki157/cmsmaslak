import { getDB } from "@/lib/db";

export const DELETE = async ({ params }) => {
  try {
    const pool = await getDB();
    if (!pool) return new Response(JSON.stringify({ error: "DB Error" }), { status: 500 });

    await pool.query("DELETE FROM carousels WHERE id = ?", [params.id]);

    return new Response(JSON.stringify({ success: true }), { status: 200 });
  } catch (error) {
    console.error("Carousel DELETE Error:", error);
    return new Response(JSON.stringify({ error: error.message }), { status: 500 });
  }
};
