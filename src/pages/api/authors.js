import { getDB } from "@/lib/db";

// GET - Get all authors or single author
export const GET = async ({ url }) => {
  const pool = await getDB();
  const id = url.searchParams.get("id");

  try {
    if (id) {
      const [rows] = await pool.query("SELECT * FROM authors WHERE id = ?", [
        id,
      ]);
      return new Response(JSON.stringify(rows[0] || null), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    } else {
      const [rows] = await pool.query(
        "SELECT * FROM authors ORDER BY name ASC"
      );
      return new Response(JSON.stringify(rows), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }
  } catch (error) {
    console.error("GET /api/authors error:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
};

// POST - Create new author
export const POST = async ({ request }) => {
  const pool = await getDB();

  try {
    const data = await request.json();
    const { name, bio, photo, email, social_links, status } = data;

    console.log("Creating author:", {
      name,
      email,
      hasPhoto: !!photo,
      hasSocial: !!social_links,
    });

    // Process photo if it exists (assuming it's base64)
    let processedPhoto = photo;
    if (photo && photo.startsWith("data:image")) {
      const { processBase64Image } = await import("@/lib/image-utils");
      processedPhoto = await processBase64Image(photo);
    }

    const [result] = await pool.query(
      "INSERT INTO authors (name, bio, photo, email, social_links, status) VALUES (?, ?, ?, ?, ?, ?)",
      [
        name,
        bio || null,
        processedPhoto || null,
        email || null,
        social_links || null,
        status || "active",
      ]
    );

    return new Response(
      JSON.stringify({ success: true, id: result.insertId }),
      {
        status: 201,
        headers: { "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("POST /api/authors error:", error);
    return new Response(
      JSON.stringify({ error: error.message, stack: error.stack }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }
    );
  }
};

// PUT - Update author
export const PUT = async ({ request, url }) => {
  const pool = await getDB();
  const id = url.searchParams.get("id");

  try {
    const data = await request.json();
    const { name, bio, photo, email, social_links, status } = data;

    console.log(`Updating author ID: ${id}`, {
      name,
      email,
      hasPhoto: !!photo,
      hasSocial: !!social_links,
    });

    // Process photo if it is new base64
    let processedPhoto = photo;
    if (photo && photo.startsWith("data:image")) {
      const { processBase64Image } = await import("@/lib/image-utils");
      processedPhoto = await processBase64Image(photo);
    }

    const [result] = await pool.query(
      "UPDATE authors SET name = ?, bio = ?, photo = ?, email = ?, social_links = ?, status = ? WHERE id = ?",
      [
        name,
        bio || null,
        processedPhoto || null,
        email || null,
        social_links || null,
        status || "active",
        id,
      ]
    );

    console.log("Update result:", result);

    if (result.affectedRows === 0) {
      return new Response(JSON.stringify({ error: "Author not found" }), {
        status: 404,
        headers: { "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("PUT /api/authors error:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
};

// DELETE - Delete author
export const DELETE = async ({ url }) => {
  const pool = await getDB();
  const id = url.searchParams.get("id");

  try {
    await pool.query("DELETE FROM authors WHERE id = ?", [id]);

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("DELETE /api/authors error:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
};
