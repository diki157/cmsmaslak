import { getDB } from "../../lib/db";

export async function GET({ url }) {
  const query = url.searchParams.get("q");

  if (!query || query.trim().length < 2) {
    return new Response(
      JSON.stringify({ success: false, message: "Query too short" }),
      {
        status: 400,
        headers: { "Content-Type": "application/json" },
      }
    );
  }

  const pool = await getDB();
  if (!pool) {
    return new Response(
      JSON.stringify({ success: false, message: "Database connection failed" }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }
    );
  }

  try {
    const searchTerm = `%${query}%`;

    // Search in articles
    const [articles] = await pool.query(
      `SELECT id, title, slug, meta_description as excerpt, featured_image, created_at, 'article' as type
       FROM articles 
       WHERE status = 'published' 
       AND (title LIKE ? OR content LIKE ?)
       ORDER BY created_at DESC
       LIMIT 5`,
      [searchTerm, searchTerm]
    );

    // Search in pages
    const [pages] = await pool.query(
      `SELECT id, title, slug, 'page' as type
       FROM pages 
       WHERE status = 'published' 
       AND (title LIKE ? OR content LIKE ?)
       ORDER BY title ASC
       LIMIT 5`,
      [searchTerm, searchTerm]
    );

    const results = {
      success: true,
      articles: articles || [],
      pages: pages || [],
      total: (articles?.length || 0) + (pages?.length || 0),
    };

    return new Response(JSON.stringify(results), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Search error:", error);
    return new Response(
      JSON.stringify({ success: false, message: error.message }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }
    );
  }
}
