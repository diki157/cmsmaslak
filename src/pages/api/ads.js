import { getDB } from "@/lib/db";

export const GET = async ({ request }) => {
  const url = new URL(request.url);
  const id = url.searchParams.get("id");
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
    if (id) {
      const [rows] = await pool.query("SELECT * FROM ads WHERE id = ?", [id]);
      if (rows.length === 0) {
        return new Response(JSON.stringify({ error: "Ad not found" }), {
          status: 404,
        });
      }
      return new Response(JSON.stringify(rows[0]), { status: 200 });
    } else {
      const [rows] = await pool.query(
        "SELECT * FROM ads ORDER BY created_at DESC"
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
  if (!pool) {
    return new Response(
      JSON.stringify({ error: "Database connection failed" }),
      {
        status: 500,
      }
    );
  }

  try {
    const data = await request.json();
    const { name, code, link, image, status, home } = data;

    // Process image if it is base64
    let processedImage = image;
    if (image && image.startsWith("data:image")) {
      const { processBase64Image } = await import("@/lib/image-utils");
      processedImage = await processBase64Image(image);
    }

    const [result] = await pool.query(
      "INSERT INTO ads (name, code, link, image, status, home) VALUES (?, ?, ?, ?, ?, ?)",
      [name, code, link, processedImage, status || "active", home || false]
    );

    return new Response(
      JSON.stringify({ success: true, id: result.insertId }),
      {
        status: 201,
      }
    );
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
    });
  }
};

export const PUT = async ({ request }) => {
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
    const data = await request.json();
    const { id, name, code, link, image, status, home } = data;

    if (!id) {
      return new Response(JSON.stringify({ error: "ID is required" }), {
        status: 400,
      });
    }

    // Process image if it is base64
    let processedImage = image;
    if (image && image.startsWith("data:image")) {
      const { processBase64Image } = await import("@/lib/image-utils");
      processedImage = await processBase64Image(image);
    }

    await pool.query(
      "UPDATE ads SET name = ?, code = ?, link = ?, image = ?, status = ?, home = ? WHERE id = ?",
      [name, code, link, processedImage, status, home, id]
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

  if (!pool) {
    return new Response(
      JSON.stringify({ error: "Database connection failed" }),
      {
        status: 500,
      }
    );
  }

  if (!id) {
    return new Response(JSON.stringify({ error: "ID is required" }), {
      status: 400,
    });
  }

  try {
    await pool.query("DELETE FROM ads WHERE id = ?", [id]);
    return new Response(JSON.stringify({ success: true }), { status: 200 });
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
    });
  }
};
