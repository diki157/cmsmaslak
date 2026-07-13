import { getDB } from "@/lib/db";

export const POST = async ({ request }) => {
  try {
    const data = await request.json();
    const pool = await getDB();
    if (!pool) return new Response(JSON.stringify({ error: "DB Error" }), { status: 500 });

    await pool.query(
      `INSERT INTO carousels (
        title, image, description, badges, buttons,
        primary_button_text, primary_button_link, 
        secondary_button_text, secondary_button_link, 
        bottom_text, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        data.title, data.image, data.description || "", data.badges || "", data.buttons || "[]",
        data.primary_button_text || "", data.primary_button_link || "",
        data.secondary_button_text || "", data.secondary_button_link || "",
        data.bottom_text || "", data.status || "active"
      ]
    );

    return new Response(JSON.stringify({ success: true }), { status: 200 });
  } catch (error) {
    console.error("Carousel POST Error:", error);
    return new Response(JSON.stringify({ error: error.message }), { status: 500 });
  }
};

export const PUT = async ({ request }) => {
  try {
    const data = await request.json();
    const pool = await getDB();
    if (!pool) return new Response(JSON.stringify({ error: "DB Error" }), { status: 500 });

    if (data.partial) {
      // For status toggle
      await pool.query("UPDATE carousels SET status = ? WHERE id = ?", [data.status, data.id]);
    } else {
      await pool.query(
        `UPDATE carousels SET 
          title = ?, image = ?, description = ?, badges = ?, buttons = ?,
          primary_button_text = ?, primary_button_link = ?, 
          secondary_button_text = ?, secondary_button_link = ?, 
          bottom_text = ?, status = ?
         WHERE id = ?`,
        [
          data.title, data.image, data.description || "", data.badges || "", data.buttons || "[]",
          data.primary_button_text || "", data.primary_button_link || "",
          data.secondary_button_text || "", data.secondary_button_link || "",
          data.bottom_text || "", data.status || "active",
          data.id
        ]
      );
    }
    return new Response(JSON.stringify({ success: true }), { status: 200 });
  } catch (error) {
    console.error("Carousel PUT Error:", error);
    return new Response(JSON.stringify({ error: error.message }), { status: 500 });
  }
};

export const DELETE = async ({ request }) => {
  try {
    const url = new URL(request.url);
    const id = url.searchParams.get("id");
    
    if (!id) {
      return new Response(JSON.stringify({ error: "Missing ID" }), { status: 400 });
    }

    const pool = await getDB();
    if (!pool) return new Response(JSON.stringify({ error: "DB Error" }), { status: 500 });

    await pool.query("DELETE FROM carousels WHERE id = ?", [id]);
    
    return new Response(JSON.stringify({ success: true }), { status: 200 });
  } catch (error) {
    console.error("Carousel DELETE Error:", error);
    return new Response(JSON.stringify({ error: error.message }), { status: 500 });
  }
};
