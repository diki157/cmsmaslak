import { getDB } from "@/lib/db";
import { calculateSEOScore } from "@/lib/seo-helper";

// Helper function to strip HTML tags
function stripHtml(html) {
  return html ? html.replace(/<[^>]*>/g, "").trim() : "";
}

export const GET = async ({ request }) => {
  try {
    const pool = await getDB();
    if (!pool)
      return new Response(JSON.stringify({ error: "DB Error" }), {
        status: 500,
      });

    const [rows] = await pool.query(
      "SELECT * FROM articles ORDER BY created_at DESC"
    );
    return new Response(JSON.stringify(rows), { status: 200 });
  } catch (error) {
    console.error("Article GET Error:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
    });
  }
};

export const POST = async ({ request, cookies }) => {
  try {
    const data = await request.json();
    const pool = await getDB();
    if (!pool)
      return new Response(JSON.stringify({ error: "DB Error" }), {
        status: 500,
      });

    // Get current user ID from session if no author specified
    const session = cookies.get("admin_session");
    let currentUserId =
      session && session.value ? parseInt(session.value) : null;
    if (Number.isNaN(currentUserId)) currentUserId = null;

    let authorId = data.author_id ? parseInt(data.author_id) : currentUserId;
    if (Number.isNaN(authorId)) authorId = currentUserId;

    let publishedBy = data.published_by
      ? parseInt(data.published_by)
      : currentUserId;
    if (Number.isNaN(publishedBy)) publishedBy = currentUserId;

    // Extract plain text from HTML content
    const contentPlain = stripHtml(data.content);

    // Calculate SEO Score
    const seoScore = calculateSEOScore({
      title: data.title,
      content: data.content,
      description: data.description || data.meta_description,
      meta_description: data.meta_description,
      keywords: data.keywords,
      slug: data.slug,
    });

    // Try INSERT with all fields, if columns don't exist, fallback to basic fields
    try {
      await pool.query(
        `INSERT INTO articles 
                (title, slug, content, content_plain, keywords, tags, meta_description, 
                 featured_image, category_id, status, author_id, published_by, seo_score) 
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          data.title,
          data.slug,
          data.content,
          contentPlain,
          data.keywords || "",
          data.tags || "",
          data.meta_description || data.description || "",
          data.featured_image_url,
          data.category_id || null,
          data.status,
          authorId,
          publishedBy,
          seoScore,
        ]
      );
    } catch (err) {
      console.error("Initial INSERT query failed:", err);
      // If columns don't exist, use basic INSERT without new fields
      if (err.code === "ER_BAD_FIELD_ERROR") {
        console.log("Attempting fallback INSERT query...");
        await pool.query(
          `INSERT INTO articles 
                    (title, slug, content, featured_image, category_id, status, author_id) 
                     VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [
            data.title,
            data.slug,
            data.content,
            data.featured_image_url,
            data.category_id || null,
            data.status,
            authorId,
          ]
        );
      } else {
        throw err;
      }
    }

    return new Response(JSON.stringify({ success: true }), { status: 200 });
  } catch (error) {
    console.error("Article POST Error:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
    });
  }
};

export const PUT = async ({ request, cookies }) => {
  try {
    const data = await request.json();
    const pool = await getDB();
    if (!pool)
      return new Response(JSON.stringify({ error: "DB Error" }), {
        status: 500,
      });

    // Get current user ID from session for fallback
    const session = cookies.get("admin_session");
    let currentUserId =
      session && session.value ? parseInt(session.value) : null;
    if (Number.isNaN(currentUserId)) currentUserId = null;

    // Validate IDs
    let authorId = data.author_id ? parseInt(data.author_id) : currentUserId;
    if (Number.isNaN(authorId)) authorId = currentUserId;

    let publishedBy = data.published_by
      ? parseInt(data.published_by)
      : currentUserId;
    if (Number.isNaN(publishedBy)) publishedBy = currentUserId;

    // Extract plain text from HTML content
    const contentPlain = stripHtml(data.content);

    // Calculate SEO Score
    const seoScore = calculateSEOScore({
      title: data.title,
      content: data.content,
      description: data.description || data.meta_description,
      meta_description: data.meta_description,
      keywords: data.keywords,
      slug: data.slug,
    });

    // Try UPDATE with all fields, if columns don't exist, fallback to basic fields
    try {
      await pool.query(
        `UPDATE articles SET 
                title = ?, 
                slug = ?, 
                content = ?, 
                content_plain = ?,
                keywords = ?,
                tags = ?,
                meta_description = ?,
                featured_image = ?, 
                category_id = ?, 
                status = ?,
                author_id = ?,
                published_by = ?,
                seo_score = ?
                WHERE id = ?`,
        [
          data.title,
          data.slug,
          data.content,
          contentPlain,
          data.keywords || "",
          data.tags || "",
          data.meta_description || data.description || "",
          data.featured_image_url,
          data.category_id || null,
          data.status,
          authorId,
          publishedBy,
          seoScore,
          data.id,
        ]
      );
    } catch (err) {
      console.error("Initial UPDATE query failed:", err);
      // If new columns don't exist, use basic UPDATE
      if (err.code === "ER_BAD_FIELD_ERROR") {
        console.log("Attempting fallback UPDATE query...");
        await pool.query(
          `UPDATE articles SET 
                    title = ?, 
                    slug = ?, 
                    content = ?, 
                    featured_image = ?, 
                    category_id = ?, 
                    status = ?
                    WHERE id = ?`,
          [
            data.title,
            data.slug,
            data.content,
            data.featured_image_url,
            data.category_id || null,
            data.status,
            data.id,
          ]
        );
      } else {
        throw err;
      }
    }

    return new Response(JSON.stringify({ success: true }), { status: 200 });
  } catch (error) {
    console.error("Article PUT Error:", error);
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

    await pool.query("DELETE FROM articles WHERE id = ?", [id]);

    return new Response(JSON.stringify({ success: true }), { status: 200 });
  } catch (error) {
    console.error("Article DELETE Error:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
    });
  }
};
