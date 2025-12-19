-- Fix Videos Table Column Names
-- Run this if you get error: Unknown column 'video_url' in 'INSERT INTO'

-- Rename 'url' to 'video_url'
ALTER TABLE videos CHANGE COLUMN url video_url VARCHAR(255) NOT NULL;

-- Rename 'thumbnail' to 'thumbnail_url'
ALTER TABLE videos CHANGE COLUMN thumbnail thumbnail_url VARCHAR(255);

-- Also fix default status from 'published' to 'active'
ALTER TABLE videos MODIFY COLUMN status VARCHAR(20) DEFAULT 'active';

-- Verify changes
DESCRIBE videos;

-- Expected result:
-- +---------------+--------------+------+-----+-------------------+
-- | Field         | Type         | Null | Key | Default           |
-- +---------------+--------------+------+-----+-------------------+
-- | id            | int          | NO   | PRI | NULL              |
-- | title         | varchar(255) | NO   |     | NULL              |
-- | video_url     | varchar(255) | NO   |     | NULL              | <- Changed
-- | video_id      | varchar(100) | YES  |     | NULL              |
-- | thumbnail_url | varchar(255) | YES  |     | NULL              | <- Changed
-- | platform      | varchar(50)  | YES  |     | youtube           |
-- | description   | text         | YES  |     | NULL              |
-- | status        | varchar(20)  | YES  |     | active            | <- Changed
-- | featured      | tinyint(1)   | YES  |     | 0                 |
-- | created_at    | timestamp    | YES  |     | CURRENT_TIMESTAMP |
-- | updated_at    | timestamp    | YES  |     | CURRENT_TIMESTAMP |
-- +---------------+--------------+------+-----+-------------------+
