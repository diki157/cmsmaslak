import { getDB } from "@/lib/db";

export async function GET() {
  try {
    const pool = await getDB();
    if (!pool) {
      return new Response(
        JSON.stringify({ error: "Database not configured" }),
        {
          status: 500,
        }
      );
    }

    const [rows] = await pool.query(
      "SELECT * FROM user_roles ORDER BY priority ASC"
    );

    return new Response(JSON.stringify(rows), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("GET Roles Error:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}

export async function POST({ request }) {
  try {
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
    const { name, slug, description, priority } = data;

    if (!name || !slug) {
      return new Response(
        JSON.stringify({ error: "Name and slug are required" }),
        {
          status: 400,
        }
      );
    }

    await pool.query(
      "INSERT INTO user_roles (name, slug, description, priority) VALUES (?, ?, ?, ?)",
      [name, slug, description || null, priority || 100]
    );

    return new Response(JSON.stringify({ success: true }), {
      status: 201,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("POST Role Error:", error);
    if (error.code === 'ER_DUP_ENTRY') {
      return new Response(
        JSON.stringify({ error: "Role slug sudah digunakan. Silakan gunakan nama lain." }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}

export async function PUT({ request }) {
  try {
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
    const { id, name, slug, description, priority } = data;

    if (!id || !name || !slug) {
      return new Response(
        JSON.stringify({ error: "ID, name and slug are required" }),
        {
          status: 400,
        }
      );
    }

    await pool.query(
      "UPDATE user_roles SET name = ?, slug = ?, description = ?, priority = ? WHERE id = ?",
      [name, slug, description || null, priority || 100, id]
    );

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("PUT Role Error:", error);
    if (error.code === 'ER_DUP_ENTRY') {
      return new Response(
        JSON.stringify({ error: "Role slug sudah digunakan. Silakan gunakan nama lain." }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}

export async function DELETE({ request }) {
  try {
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
    const { id } = data;

    if (!id) {
      return new Response(JSON.stringify({ error: "ID is required" }), {
        status: 400,
      });
    }

    // Check if role is in use
    const [users] = await pool.query(
      "SELECT COUNT(*) as count FROM users WHERE role = (SELECT slug FROM user_roles WHERE id = ?)",
      [id]
    );

    if (users[0].count > 0) {
      return new Response(
        JSON.stringify({
          error: "Cannot delete role that is assigned to users",
        }),
        { status: 400 }
      );
    }

    await pool.query("DELETE FROM user_roles WHERE id = ?", [id]);

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("DELETE Role Error:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
