import { getDB } from "@/lib/db";

export const POST = async ({ request }) => {
  const pool = await getDB();
  if (!pool) {
    return new Response(
      JSON.stringify({ error: "Database connection failed" }),
      {
        status: 500,
      }
    );
  }

  try {
    const { ids } = await request.json();

    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return new Response(JSON.stringify({ error: "No IDs provided" }), {
        status: 400,
      });
    }

    const placeholders = ids.map(() => "?").join(",");
    const query = `DELETE FROM ads WHERE id IN (${placeholders})`;

    const [result] = await pool.query(query, ids);

    return new Response(
      JSON.stringify({
        success: true,
        deletedCount: result.affectedRows,
      }),
      { status: 200 }
    );
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
    });
  }
};
