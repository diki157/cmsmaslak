-- Direct SQL Script to Fix Users Table
-- Run this in your MySQL client (phpMyAdmin SQL tab or MySQL Workbench)

-- 1. Disable foreign key checks
SET FOREIGN_KEY_CHECKS = 0;

-- 2. Drop users table
DROP TABLE IF EXISTS users;

-- 3. Create users table with CORRECT structure
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(255) UNIQUE NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  fullname VARCHAR(255),
  role VARCHAR(50) DEFAULT 'editor',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 4. Insert admin user (password is 'admin123' hashed with bcrypt)
INSERT INTO users (username, email, password, fullname, role) 
VALUES (
  'admin',
  'admin@example.com',
  '$2b$10$XmXbnkgMkz43paQJjwVgUeM5UB1JwVqUBE9hhqaR7vEP8fGvPrx0S',
  'Administrator',
  'admin'
);

-- 5. Re-enable foreign key checks
SET FOREIGN_KEY_CHECKS = 1;

-- 6. Verify the data
SELECT 
  id,
  username,
  email,
  LEFT(password, 30) as password_hash,
  fullname,
  role,
  created_at
FROM users;

-- Expected Result:
-- id=1, username=admin, email=admin@example.com, password=$2b$10$..., fullname=Administrator, role=admin
