-- Add seo_score field to articles table
ALTER TABLE articles ADD COLUMN seo_score INT DEFAULT 0;

-- Update existing articles with calculated SEO scores
-- This is a placeholder - the actual calculation will be done by the application
UPDATE articles SET seo_score = 0 WHERE seo_score IS NULL;
