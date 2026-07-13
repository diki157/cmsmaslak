// Type definitions for the application

export interface Article {
  id: number;
  title: string;
  slug: string;
  content: string;
  excerpt?: string;
  description?: string;
  meta_description?: string;
  keywords?: string;
  category_id?: number;
  category_name?: string;
  status: "draft" | "published";
  created_at: Date | string;
  updated_at?: Date | string;
  author_id?: number;
  featured_image?: string;
  seo_score?: number;
  scheduled_publish?: Date | string;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description?: string;
  created_at: Date | string;
  updated_at?: Date | string;
}
