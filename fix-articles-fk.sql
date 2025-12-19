-- =====================================================
-- FIX ARTICLES FOREIGN KEYS
-- Change from users table to authors table
-- =====================================================

-- Step 1: Drop old foreign key constraints
ALTER TABLE articles DROP FOREIGN KEY articles_ibfk_2;
ALTER TABLE articles DROP FOREIGN KEY articles_ibfk_3;

-- Step 2: Add new foreign key constraints to authors table
ALTER TABLE articles 
ADD CONSTRAINT articles_author_fk 
FOREIGN KEY (author_id) REFERENCES authors(id) ON DELETE SET NULL;

ALTER TABLE articles 
ADD CONSTRAINT articles_publisher_fk 
FOREIGN KEY (published_by) REFERENCES authors(id) ON DELETE SET NULL;

-- Done! Now articles table references authors instead of users.
