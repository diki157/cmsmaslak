// SEO Score Calculation Helper
// This function matches the logic from SEOAnalyzer.astro

import type { Article } from "./types";

export function calculateSEOScore(article: Article): number {
  let score = 0;

  const title = article.title || "";
  const description = article.description || article.meta_description || "";
  const keywords = article.keywords || "";
  const content = article.content || "";
  const slug = article.slug || "";

  // Title Length Check (50-60 chars optimal) - 15 points
  if (title.length >= 50 && title.length <= 60) {
    score += 15;
  } else if (title.length > 0 && title.length < 50) {
    score += 8;
  } else if (title.length > 60) {
    score += 8;
  }

  // Description Length Check (120-160 chars optimal) - 15 points
  if (description.length >= 120 && description.length <= 160) {
    score += 15;
  } else if (description.length > 0 && description.length < 120) {
    score += 8;
  } else if (description.length > 160) {
    score += 8;
  }

  // Keywords Check - 10 points
  if (keywords.length > 0) {
    const keywordCount = keywords
      .split(",")
      .filter((k: string) => k.trim()).length;
    if (keywordCount >= 3 && keywordCount <= 10) {
      score += 10;
    } else if (keywordCount > 0) {
      score += 5;
    }
  }

  // Content Length Check (minimum 300 words) - 15 points
  const plainText = content.replace(/<[^>]*>/g, "").trim();
  const wordCount = plainText
    .split(/\s+/)
    .filter((w: string) => w.length > 0).length;
  if (wordCount >= 300) {
    score += 15;
  } else if (wordCount > 0) {
    score += 7;
  }

  // Slug Check - 10 points
  if (slug.length > 0) {
    if (slug.length <= 50 && /^[a-z0-9-]+$/.test(slug)) {
      score += 10;
    } else {
      score += 5;
    }
  }

  // Keyword in Title - 10 points
  if (keywords && title) {
    const firstKeyword = keywords.split(",")[0].trim().toLowerCase();
    if (firstKeyword && title.toLowerCase().includes(firstKeyword)) {
      score += 10;
    }
  }

  // Keyword in Description - 10 points
  if (keywords && description) {
    const firstKeyword = keywords.split(",")[0].trim().toLowerCase();
    if (firstKeyword && description.toLowerCase().includes(firstKeyword)) {
      score += 10;
    }
  }

  // Content has images - 10 points
  const imageCount = (content.match(/<img[^>]*>/gi) || []).length;
  if (imageCount > 0) {
    score += 10;
  }

  // Readability - sentences - 5 points
  const sentences = plainText
    .split(/[.!?]+/)
    .filter((s: string) => s.trim().length > 0);
  if (sentences.length >= 5) {
    score += 5;
  }

  return Math.min(score, 100); // Cap at 100
}

export function getSEOBadgeColor(score: number): string {
  const badgeColors = {
    good: "bg-green-100 text-green-800 border-green-200 dark:bg-green-900/50 dark:text-green-100 dark:border-green-700",
    warning:
      "bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/50 dark:text-yellow-100 dark:border-yellow-700",
    error:
      "bg-red-100 text-red-800 border-red-200 dark:bg-red-900/50 dark:text-red-100 dark:border-red-700",
  };
  if (score >= 80) return badgeColors.good;
  if (score >= 50) return badgeColors.warning;
  return badgeColors.error;
}
