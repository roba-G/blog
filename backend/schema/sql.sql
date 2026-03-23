
-- Users Table
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role ENUM('blogger', 'reader') DEFAULT 'reader',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Posts Table
CREATE TABLE posts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  content TEXT NOT NULL,
  author_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Comments Table
CREATE TABLE IF NOT EXISTS comments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    post_id INT NOT NULL,
    user_id INT NOT NULL,
    content TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Add Rating to Posts
ALTER TABLE posts ADD COLUMN rating_avg DECIMAL(3,2) DEFAULT 0;
ALTER TABLE posts ADD COLUMN rating_count INT DEFAULT 0;

-- Seed Data
-- Hashed password is 'password123'
INSERT INTO users (name, email, password, role) VALUES 
('Master Blogger', 'blogger@test.com', '$2a$10$wY.uB32hB4Z.s.yH0v4gY.F/0sO/rX8rQe8d2eG3Z1yWzVq/q/TqC', 'blogger'),
('Avid Reader', 'reader@test.com', '$2a$10$wY.uB32hB4Z.s.yH0v4gY.F/0sO/rX8rQe8d2eG3Z1yWzVq/q/TqC', 'reader');

INSERT INTO posts (title, content, author_id) VALUES 
('The Philosophy of Body Language', 'Body language is the unspoken element of communication that we use to reveal our true feelings and emotions...', 1),
('Structuring Complex Cadences in Lyricism', 'A complex cadence requires an understanding of rhythm that transcends the basic 4/4 beat. It is about the interplay between syllables and the snare...', 1);