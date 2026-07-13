import { getDB } from "@/lib/db";

export async function GET({ site }) {
  const pool = await getDB();
  const baseUrl = site ? site.toString() : "https://elmaslak.com";

  let urls = [
    { loc: baseUrl, lastmod: new Date().toISOString() },
    { loc: `${baseUrl}/articles`, lastmod: new Date().toISOString() },
    { loc: `${baseUrl}/authors`, lastmod: new Date().toISOString() },
  ];

  if (pool) {
    try {
      // Get Articles
      const [articles] = await pool.query(
        "SELECT slug, updated_at FROM articles WHERE status = 'published'"
      );
      articles.forEach((a) => {
        urls.push({
          loc: `${baseUrl}/article/${a.slug}`,
          lastmod: new Date(a.updated_at || Date.now()).toISOString(),
        });
      });

      // Get Categories
      const [categories] = await pool.query("SELECT slug FROM categories");
      categories.forEach((c) => {
        urls.push({
          loc: `${baseUrl}/category/${c.slug}`,
          lastmod: new Date().toISOString(),
        });
      });

      // Get Pages
      const [pages] = await pool.query(
        "SELECT slug, updated_at FROM pages WHERE status = 'published'"
      );
      pages.forEach((p) => {
        urls.push({
          loc: `${baseUrl}/${p.slug}`,
          lastmod: new Date(p.updated_at || Date.now()).toISOString(),
        });
      });

      // Get Authors
      const [authors] = await pool.query("SELECT id FROM authors");
      authors.forEach((au) => {
        urls.push({
          loc: `${baseUrl}/author/${au.id}`,
          lastmod: new Date().toISOString(),
        });
      });
    } catch (e) {
      console.error("Sitemap generation error:", e);
    }
  }

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (url) => `  <url>
    <loc>${url.loc}</loc>
    <lastmod>${url.lastmod}</lastmod>
    <changefreq>daily</changefreq>
    <priority>${url.loc === baseUrl ? "1.0" : "0.7"}</priority>
  </url>`
  )
  .join("\n")}
</urlset>`;

  return new Response(sitemap, {
    headers: {
      "Content-Type": "application/xml",
    },
  });
}
