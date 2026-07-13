import type { PoolConnection } from "mysql2/promise";

interface RelatedArticle {
  title: string;
  slug: string;
  id: number;
  featured_image: string | null;
  created_at: string;
}

/**
 * Get related articles based on category and tags
 */
export async function getRelatedArticles(
  pool: PoolConnection | any,
  currentArticleId: number,
  categoryId: number | null,
  tags: string | null,
  limit: number = 1
): Promise<RelatedArticle[]> {
  if (!pool) return [];

  try {
    let query = `
      SELECT articles.title, articles.slug, articles.id, articles.featured_image, articles.created_at
      FROM articles
      WHERE articles.status = 'published'
        AND (articles.scheduled_publish IS NULL OR articles.scheduled_publish <= NOW())
        AND articles.id != ?
    `;

    const params: any[] = [currentArticleId];

    // Filter by category if exists
    if (categoryId) {
      query += ` AND articles.category_id = ?`;
      params.push(categoryId);
    }

    // Add tag matching if tags exist
    if (tags) {
      const tagArray = tags.split(",").map((t) => t.trim());
      const tagConditions = tagArray
        .map(() => `articles.tags LIKE ?`)
        .join(" OR ");
      query += ` AND (${tagConditions})`;
      tagArray.forEach((tag) => params.push(`%${tag}%`));
    }

    query += ` ORDER BY RAND() LIMIT ?`;
    params.push(limit);

    const [rows]: any = await pool.query(query, params);
    return rows;
  } catch (error) {
    console.error("Error getting related articles:", error);
    return [];
  }
}

/**
 * Inject "Baca Juga" links into article content
 * Inserts after the 3rd paragraph or in the middle
 */
export function injectRelatedArticles(
  content: string,
  relatedArticles: RelatedArticle[]
): string {
  if (!relatedArticles || relatedArticles.length === 0) {
    return content;
  }

  // Split content by paragraphs
  const paragraphs = content.split("</p>");

  if (paragraphs.length < 4) {
    // If less than 4 paragraphs, don't inject
    return content;
  }

  // Calculate injection points
  const midPoint = Math.floor(paragraphs.length / 2);
  const injectionPoint = Math.min(3, midPoint); // After 3rd paragraph or mid-point

  // Create "Baca Juga" HTML - Simple style
  const bacaJugaHTML = relatedArticles
    .map(
      (article) => `
    <p class="baca-juga text-lg lg:text-xl font-medium my-6" style="color: hsl(var(--primary)) !important; text-decoration: none !important;">
      Baca Juga: <a href="/article/${article.slug}" style="color: hsl(var(--primary)) !important; text-decoration: none !important;">${article.title}</a>
    </p>
  `
    )
    .join("");

  // Inject at calculated point
  paragraphs.splice(injectionPoint, 0, bacaJugaHTML);

  return paragraphs.join("</p>");
}

/**
 * Process article content with auto-injected related articles
 */
export async function processArticleContent(
  pool: PoolConnection | any,
  article: {
    id: number;
    content: string;
    category_id: number | null;
    tags: string | null;
  }
): Promise<string> {
  // Get related articles
  const relatedArticles = await getRelatedArticles(
    pool,
    article.id,
    article.category_id,
    article.tags,
    1 // Show 1 random related article
  );

  // Inject into content
  return injectRelatedArticles(article.content, relatedArticles);
}
