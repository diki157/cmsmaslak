-- Fix Settings Table for Large Images (Logo/Favicon)
-- Run this if logo/favicon images are not displaying after upload

-- Change the 'value' column from TEXT to LONGTEXT
ALTER TABLE settings MODIFY COLUMN value LONGTEXT;

-- Check the change
DESCRIBE settings;

-- If you want to verify existing logo_url data:
SELECT key_name, CHAR_LENGTH(value) as value_length 
FROM settings 
WHERE key_name = 'logo_url';

-- Note: TEXT max length is 65,535 bytes (~64KB)
-- LONGTEXT max length is 4,294,967,295 bytes (~4GB)
-- Base64 encoding increases size by ~33%, so:
-- - 5MB image → ~7MB base64 (won't fit in TEXT)
-- - After changing to LONGTEXT, you need to re-upload logo
