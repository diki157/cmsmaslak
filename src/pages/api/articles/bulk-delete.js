import { getDB } from "@/lib/db";

export async function POST({ request }) {
  try {
    const { ids } = await request.json();

    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return new Response(
        JSON.stringify({
          success: false,
          message: "No article IDs provided",
        }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    const pool = await getDB();
    if (!pool) {
      return new Response(
        JSON.stringify({
          success: false,
          message: "Database connection failed",
        }),
        { status: 500, headers: { "Content-Type": "application/json" } }
      );
    }

    // Create placeholders for the SQL query
    const placeholders = ids.map(() => "?").join(",");
    const query = `DELETE FROM articles WHERE id IN (${placeholders})`;

    const [result] = await pool.query(query, ids);

    return new Response(
      JSON.stringify({
        success: true,
        message: `Successfully deleted ${result.affectedRows} article(s)`,
        deletedCount: result.affectedRows,
      }),
      { status: 200, headers: { "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Error deleting articles:", error);
    return new Response(
      JSON.stringify({
        success: false,
        message: "Internal server error",
      }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}
