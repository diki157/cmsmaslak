import { getDB } from "@/lib/db";

export const POST = async ({ request }) => {
  try {
    const data = await request.json();
    const { title, slug, content, status, keywords, thumbnail, thumbnail_alt } =
      data;

    const pool = await getDB();

    // Auto-migration: Ensure columns exist and have correct types
    try {
      // Add columns if they don't exist
      try {
        await pool.query(`ALTER TABLE pages ADD COLUMN keywords TEXT`);
      } catch (err) {}
      try {
        await pool.query(`ALTER TABLE pages ADD COLUMN thumbnail LONGTEXT`);
      } catch (err) {}
      try {
        await pool.query(
          `ALTER TABLE pages ADD COLUMN thumbnail_alt VARCHAR(255)`
        );
      } catch (err) {}

      // Ensure LONGTEXT for large content
      try {
        await pool.query(`ALTER TABLE pages MODIFY COLUMN content LONGTEXT`);
      } catch (err) {}
      try {
        await pool.query(`ALTER TABLE pages MODIFY COLUMN thumbnail LONGTEXT`);
      } catch (err) {}
    } catch (e) {
      console.log("Migration warning:", e.message);
    }

    await pool.query(
      "INSERT INTO pages (title, slug, content, status, keywords, thumbnail, thumbnail_alt) VALUES (?, ?, ?, ?, ?, ?, ?)",
      [
        title,
        slug,
        content,
        status || "draft",
        keywords || "",
        thumbnail || "",
        thumbnail_alt || "",
      ]
    );

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error(error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
};

export const PUT = async ({ request }) => {
  try {
    const url = new URL(request.url);
    const id = url.searchParams.get("id");
    const data = await request.json();
    const { title, slug, content, status, keywords, thumbnail, thumbnail_alt } =
      data;

    const pool = await getDB();

    await pool.query(
      "UPDATE pages SET title = ?, slug = ?, content = ?, status = ?, keywords = ?, thumbnail = ?, thumbnail_alt = ? WHERE id = ?",
      [
        title,
        slug,
        content,
        status || "draft",
        keywords || "",
        thumbnail || "",
        thumbnail_alt || "",
        id,
      ]
    );

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error(error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
};

export const DELETE = async ({ request }) => {
  try {
    const url = new URL(request.url);
    const id = url.searchParams.get("id");

    const pool = await getDB();
    await pool.query("DELETE FROM pages WHERE id = ?", [id]);

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error(error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
};
