import { getDB } from "@/lib/db";

export const POST = async ({ request }) => {
  try {
    const data = await request.json();
    const pool = await getDB();
    if (!pool)
      return new Response(JSON.stringify({ error: "DB Error" }), {
        status: 500,
      });

    await pool.query("INSERT INTO categories (name, slug) VALUES (?, ?)", [
      data.name,
      data.slug,
    ]);

    return new Response(JSON.stringify({ success: true }), { status: 200 });
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
    });
  }
};

export const PUT = async ({ request }) => {
  try {
    const data = await request.json();
    const pool = await getDB();
    if (!pool)
      return new Response(JSON.stringify({ error: "DB Error" }), {
        status: 500,
      });

    await pool.query("UPDATE categories SET name = ?, slug = ? WHERE id = ?", [
      data.name,
      data.slug,
      data.id,
    ]);

    return new Response(JSON.stringify({ success: true }), { status: 200 });
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
    });
  }
};

export const DELETE = async ({ request }) => {
  try {
    const url = new URL(request.url);
    const id = url.searchParams.get("id");
    const pool = await getDB();
    if (!pool)
      return new Response(JSON.stringify({ error: "DB Error" }), {
        status: 500,
      });

    await pool.query("DELETE FROM categories WHERE id = ?", [id]);

    return new Response(JSON.stringify({ success: true }), { status: 200 });
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
    });
  }
};
