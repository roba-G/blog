const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("./db.config/db");
const { verifyToken, isBlogger } = require("./middleware/auth");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());

// --- AUTH ROUTES ---
app.post("/api/auth/register", async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);

    const [result] = await db.execute(
      "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)",
      [name, email, hashedPassword, role || 'reader'],
    );
    res.status(201).json({ message: "User registered successfully!" });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(400).json({ error: "Email already exists." });
    }
    res.status(500).json({ error: error.message });
  }
});

app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const [rows] = await db.execute("SELECT * FROM users WHERE email = ?", [
      email,
    ]);
    if (rows.length === 0)
      return res.status(404).json({ error: "User not found." });

    const user = rows[0];
    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword)
      return res.status(401).json({ error: "Invalid credentials." });

    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1d" },
    );

    // Remove password from returned user object
    delete user.password;
    res.json({ token, user });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// --- POST ROUTES ---
app.get("/api/posts", async (req, res) => {
  try {
    const [rows] = await db.execute(`
      SELECT 
        p.id,
        p.title,
        p.content,
        p.created_at,
        p.author_id,
        u.name AS author_name,
        COALESCE(COUNT(c.id), 0) AS comment_count
        -- you can keep recent_comments if you want to show preview later
      FROM posts p
      JOIN users u ON p.author_id = u.id
      LEFT JOIN comments c ON p.id = c.post_id
      GROUP BY p.id, p.title, p.content, p.created_at, p.author_id, u.name
      ORDER BY p.created_at DESC
    `);

    // Optional safety cast
    const posts = rows.map((post) => ({
      ...post,
      comment_count: Number(post.comment_count) || 0,
    }));

    res.json(posts);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to load posts" });
  }
});

app.get("/api/posts/:id", async (req, res) => {
  try {
    const [posts] = await db.execute(
      `
      SELECT posts.*, users.name AS author_name 
      FROM posts 
      JOIN users ON posts.author_id = users.id 
      WHERE posts.id = ?
    `,
      [req.params.id],
    );
    if (posts.length === 0)
      return res.status(404).json({ error: "Post not found." });
    res.json(posts[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post("/api/posts", verifyToken, isBlogger, async (req, res) => {
  try {
    const { title, content } = req.body;
    await db.execute(
      "INSERT INTO posts (title, content, author_id) VALUES (?, ?, ?)",
      [title, content, req.user.id],
    );
    res.status(201).json({ message: "Post created successfully." });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
// DELETE Post
app.delete('/api/posts/:id', verifyToken, isBlogger, async (req, res) => {
  try {
    const [post] = await db.execute('SELECT author_id FROM posts WHERE id = ?', [req.params.id]);
    if (post[0].author_id !== req.user.id) return res.status(403).json({ error: "Unauthorized" });

    await db.execute('DELETE FROM posts WHERE id = ?', [req.params.id]);
    res.json({ message: "Post deleted successfully" });
  } catch (error) { res.status(500).json({ error: error.message }); }
});

// EDIT Post
app.put('/api/posts/:id', verifyToken, isBlogger, async (req, res) => {
  try {
    const { title, content } = req.body;
    const [post] = await db.execute('SELECT author_id FROM posts WHERE id = ?', [req.params.id]);
    if (post[0].author_id !== req.user.id) return res.status(403).json({ error: "Unauthorized" });

    await db.execute('UPDATE posts SET title = ?, content = ? WHERE id = ?', [title, content, req.params.id]);
    res.json({ message: "Post updated successfully" });
  } catch (error) { res.status(500).json({ error: error.message }); }
});

// POST a comment
app.post('/api/posts/:id/comments', verifyToken, async (req, res) => {
  try {
    const { content } = req.body;
    const postId = req.params.id;
    const userId = req.user.id;

    await db.execute(
      'INSERT INTO comments (post_id, user_id, content) VALUES (?, ?, ?)',
      [postId, userId, content]
    );
    res.status(201).json({ message: "Comment added" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET comments for a specific post
app.get('/api/posts/:id/comments', async (req, res) => {
  try {
    const [comments] = await db.execute(`
      SELECT comments.*, users.name AS user_name 
      FROM comments 
      JOIN users ON comments.user_id = users.id 
      WHERE post_id = ? 
      ORDER BY created_at DESC
    `, [req.params.id]);
    res.json(comments);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
