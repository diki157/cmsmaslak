import { getDB } from "@/lib/db";

export const GET = async ({ request }) => {
  const url = new URL(request.url);
  const id = url.searchParams.get("id");
  const pool = await getDB();

  if (!pool) {
    return new Response(JSON.stringify({ error: "DB failed" }), {
      status: 500,
    });
  }

  try {
    if (id) {
      const [rows] = await pool.query(
        "SELECT * FROM endorsements WHERE id = ?",
        [id]
      );
      return new Response(JSON.stringify(rows[0] || null), { status: 200 });
    } else {
      const [rows] = await pool.query(
        "SELECT * FROM endorsements ORDER BY created_at DESC"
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
    let {
      name,
      image,
      link,
      position,
      show_home,
      show_page,
      show_article,
      status,
    } = data;

    // Process image if base64
    if (image && image.startsWith("data:image")) {
      const { processBase64Image } = await import("@/lib/image-utils");
      image = await processBase64Image(image);
    }

    const [result] = await pool.query(
      `INSERT INTO endorsements 
      (name, image, link, position, show_home, show_page, show_article, status) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        name,
        image,
        link,
        position,
        !!show_home,
        !!show_page,
        !!show_article,
        status || "active",
      ]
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
    let {
      id,
      name,
      image,
      link,
      position,
      show_home,
      show_page,
      show_article,
      status,
    } = data;

    if (!id)
      return new Response(JSON.stringify({ error: "ID required" }), {
        status: 400,
      });

    // Process image if base64
    if (image && image.startsWith("data:image")) {
      const { processBase64Image } = await import("@/lib/image-utils");
      image = await processBase64Image(image);
    }

    await pool.query(
      `UPDATE endorsements SET 
      name = ?, image = ?, link = ?, position = ?, show_home = ?, show_page = ?, show_article = ?, status = ? 
      WHERE id = ?`,
      [
        name,
        image,
        link,
        position,
        !!show_home,
        !!show_page,
        !!show_article,
        status,
        id,
      ]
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
    await pool.query("DELETE FROM endorsements WHERE id = ?", [id]);
    return new Response(JSON.stringify({ success: true }), { status: 200 });
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
    });
  }
};
