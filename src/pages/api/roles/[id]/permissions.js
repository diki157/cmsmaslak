import { getDB } from "@/lib/db";

export async function POST({ params, request }) {
  try {
    const { id } = params;
    const pool = await getDB();

    if (!pool) {
      return new Response(
        JSON.stringify({ error: "Database not configured" }),
        {
          status: 500,
        }
      );
    }

    const data = await request.json();
    const { permissions } = data;

    if (!id) {
      return new Response(JSON.stringify({ error: "Role ID is required" }), {
        status: 400,
      });
    }

    // Start transaction
    const connection = await pool.getConnection();
    await connection.beginTransaction();

    try {
      // Delete existing permissions for this role
      await connection.query("DELETE FROM role_permissions WHERE role_id = ?", [
        id,
      ]);

      // Insert new permissions
      if (permissions && permissions.length > 0) {
        const values = permissions.map((permId) => [id, permId]);
        await connection.query(
          "INSERT INTO role_permissions (role_id, permission_id) VALUES ?",
          [values]
        );
      }

      await connection.commit();
      connection.release();

      return new Response(
        JSON.stringify({ success: true, count: permissions?.length || 0 }),
        {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }
      );
    } catch (error) {
      await connection.rollback();
      connection.release();
      throw error;
    }
  } catch (error) {
    console.error("Save Permissions Error:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
