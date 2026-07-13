import { getDB } from "@/lib/db";

export const GET = async ({ request }) => {
  const url = new URL(request.url);
  const id = url.searchParams.get("id");
  const pool = await getDB();

  if (!pool) {
    return new Response(
      JSON.stringify({ error: "Database connection failed" }),
      { status: 500 }
    );
  }

  try {
    if (id) {
      const [rows] = await pool.query("SELECT * FROM adsense WHERE id = ?", [
        id,
      ]);
      if (rows.length === 0) {
        return new Response(
          JSON.stringify({ error: "AdSense entry not found" }),
          { status: 404 }
        );
      }
      return new Response(JSON.stringify(rows[0]), { status: 200 });
    } else {
      const [rows] = await pool.query(
        "SELECT * FROM adsense ORDER BY created_at DESC"
      );
      return new Response(JSON.stringify(rows), { status: 200 });
    }
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
    });
  }
};

export const POST = async ({ request }) => {
  const pool = await getDB();
  if (!pool)
    return new Response(JSON.stringify({ error: "DB failed" }), {
      status: 500,
    });

  try {
    const data = await request.json();
    const { name, position, script, status } = data;

    const [result] = await pool.query(
      "INSERT INTO adsense (name, position, script, status) VALUES (?, ?, ?, ?)",
      [name, position, script, status || "active"]
    );

    return new Response(
      JSON.stringify({ success: true, id: result.insertId }),
      { status: 201 }
    );
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
    });
  }
};

export const PUT = async ({ request }) => {
  const pool = await getDB();
  if (!pool)
    return new Response(JSON.stringify({ error: "DB failed" }), {
      status: 500,
    });

  try {
    const data = await request.json();
    const { id, name, position, script, status } = data;

    if (!id)
      return new Response(JSON.stringify({ error: "ID required" }), {
        status: 400,
      });

    await pool.query(
      "UPDATE adsense SET name = ?, position = ?, script = ?, status = ? WHERE id = ?",
      [name, position, script, status, id]
    );

    return new Response(JSON.stringify({ success: true }), { status: 200 });
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
    });
  }
};

export const DELETE = async ({ request }) => {
  const url = new URL(request.url);
  const id = url.searchParams.get("id");
  const pool = await getDB();

  if (!id)
    return new Response(JSON.stringify({ error: "ID required" }), {
      status: 400,
    });

  try {
    await pool.query("DELETE FROM adsense WHERE id = ?", [id]);
    return new Response(JSON.stringify({ success: true }), { status: 200 });
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
    });
  }
};
