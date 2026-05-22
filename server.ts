import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import db, { initDb } from "./src/lib/db.ts";

// Initialize Database
initDb();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // --- API ROUTES ---

  // 1. User Management (Admin & Auth)
  app.get("/api/stats", (req, res) => {
    try {
      const users = db.prepare("SELECT COUNT(*) as count FROM users").get() as any;
      const skills = db.prepare("SELECT COUNT(*) as count FROM skills").get() as any;
      const requests = db.prepare("SELECT COUNT(*) as count FROM requests").get() as any;
      const sessions = db.prepare("SELECT COUNT(*) as count FROM sessions").get() as any;
      const hours = db.prepare("SELECT SUM(duration) as total FROM sessions").get() as any;
      
      res.json({
        users: users.count,
        skills: skills.count,
        requests: requests.count,
        sessions: sessions.count,
        hours: Math.floor((hours.total || 0) / 60) // Convert mins to hours
      });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  db.exec(`
    CREATE TABLE IF NOT EXISTS messages (
      message_id INTEGER PRIMARY KEY AUTOINCREMENT,
      sender_id INTEGER,
      receiver_id INTEGER,
      content TEXT,
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (sender_id) REFERENCES users(user_id),
      FOREIGN KEY (receiver_id) REFERENCES users(user_id)
    )
  `);

  app.get("/api/messages/:user1/:user2", (req, res) => {
    const { user1, user2 } = req.params;
    const messages = db.prepare(`
      SELECT * FROM messages 
      WHERE (sender_id = ? AND receiver_id = ?) 
      OR (sender_id = ? AND receiver_id = ?)
      ORDER BY timestamp ASC
    `).all(user1, user2, user2, user1);
    res.json(messages);
  });

  app.post("/api/messages", (req, res) => {
    const { sender_id, receiver_id, content } = req.body;
    try {
      db.prepare("INSERT INTO messages (sender_id, receiver_id, content) VALUES (?, ?, ?)").run(sender_id, receiver_id, content);
      res.json({ success: true });
    } catch (e: any) {
      res.status(400).json({ error: e.message });
    }
  });

  // Updated Recommendations Engine
  app.get("/api/recommendations/:userId", (req, res) => {
    const { userId } = req.params;
    // Simple recommendation: skills the user wants to learn that others can teach, 
    // weighted by the teacher's average rating
    const recs = db.prepare(`
      SELECT DISTINCT u.name as teacher_name, s.skill_name, u.user_id as teacher_id,
             (SELECT AVG(overall_rating) FROM feedback f JOIN sessions sess ON f.session_id = sess.session_id WHERE sess.user1_id = u.user_id OR sess.user2_id = u.user_id) as avg_rating
      FROM user_skills us_learn
      JOIN user_skills us_teach ON us_learn.skill_id = us_teach.skill_id
      JOIN users u ON us_teach.user_id = u.user_id
      JOIN skills s ON us_learn.skill_id = s.skill_id
      WHERE us_learn.user_id = ? AND us_learn.type = 'Learn' AND us_teach.type = 'Teach'
      ORDER BY avg_rating DESC
      LIMIT 3
    `).all(userId);
    res.json(recs);
  });

  app.delete("/api/users/:id", (req, res) => {
    try {
      db.prepare("DELETE FROM users WHERE user_id = ?").run(req.params.id);
      res.json({ success: true });
    } catch (e: any) {
      res.status(400).json({ error: e.message });
    }
  });

  app.post("/api/users", (req, res) => {
    const { name, email, password, bio, experience_level, location, role } = req.body;
    try {
      const result = db.prepare(`
        INSERT INTO users (name, email, password, bio, experience_level, location, role)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `).run(name, email, password, bio, experience_level, location, role || 'user');
      res.json({ success: true, id: result.lastInsertRowid });
    } catch (e: any) {
      res.status(400).json({ error: e.message });
    }
  });

  // 2. Skills
  app.get("/api/skills", (req, res) => {
    const skills = db.prepare("SELECT * FROM skills").all();
    res.json(skills);
  });

  app.post("/api/skills", (req, res) => {
    const { skill_name, category } = req.body;
    try {
      const result = db.prepare("INSERT INTO skills (skill_name, category) VALUES (?, ?)").run(skill_name, category);
      res.json({ success: true, id: result.lastInsertRowid });
    } catch (e: any) {
      res.status(400).json({ error: e.message });
    }
  });

  app.delete("/api/skills/:id", (req, res) => {
    try {
      db.prepare("DELETE FROM skills WHERE skill_id = ?").run(req.params.id);
      res.json({ success: true });
    } catch (e: any) {
      res.status(400).json({ error: e.message });
    }
  });

  app.get("/api/user-skills", (req, res) => {
    const skills = db.prepare(`
      SELECT us.*, s.skill_name 
      FROM user_skills us 
      JOIN skills s ON us.skill_id = s.skill_id
    `).all();
    res.json(skills);
  });

  app.post("/api/user-skills", (req, res) => {
    const { user_id, skill_id, type, skill_level } = req.body;
    try {
      db.prepare(`
        INSERT INTO user_skills (user_id, skill_id, type, skill_level)
        VALUES (?, ?, ?, ?)
      `).run(user_id, skill_id, type, skill_level);
      res.json({ success: true });
    } catch (e: any) {
      res.status(400).json({ error: e.message });
    }
  });

  // 3. Smart Matching Query (Teach vs Learn)
  app.get("/api/matching-skills", (req, res) => {
    const matches = db.prepare(`
      SELECT 
        u1.name as teacher_name, 
        u1.user_id as teacher_id,
        u2.name as learner_name, 
        u2.user_id as learner_id,
        s.skill_name,
        s.skill_id
      FROM user_skills us1
      JOIN user_skills us2 ON us1.skill_id = us2.skill_id
      JOIN users u1 ON us1.user_id = u1.user_id
      JOIN users u2 ON us2.user_id = u2.user_id
      JOIN skills s ON us1.skill_id = s.skill_id
      WHERE us1.type = 'Teach' AND us2.type = 'Learn'
      AND us1.user_id != us2.user_id
    `).all();
    res.json(matches);
  });

  // 4. Requests & Matches (TRANSACTION EXAMPLE)
  app.post("/api/requests/accept", (req, res) => {
    const { request_id } = req.body;
    
    // Explicit Transaction Example
    const createMatchTransaction = db.transaction((id: number) => {
      // Get request info
      const request = db.prepare("SELECT * FROM requests WHERE request_id = ?").get(id) as any;
      if (!request) throw new Error("Request not found");

      // Insert into matches
      const insertMatch = db.prepare(`
        INSERT INTO matches (user1_id, user2_id, request_id, status)
        VALUES (?, ?, ?, 'Active')
      `).run(request.sender_id, request.receiver_id, id);

      // Note: The trigger 'after_match_insert' will automatically update request status to 'Accepted'
      return insertMatch.lastInsertRowid;
    });

    try {
      const matchId = createMatchTransaction(request_id);
      res.json({ success: true, matchId });
    } catch (e: any) {
      res.status(400).json({ error: e.message });
    }
  });

  app.get("/api/requests", (req, res) => {
    const requests = db.prepare(`
      SELECT r.*, s.skill_name, u_sender.name as sender_name, u_receiver.name as receiver_name
      FROM requests r
      JOIN skills s ON r.skill_id = s.skill_id
      JOIN users u_sender ON r.sender_id = u_sender.user_id
      JOIN users u_receiver ON r.receiver_id = u_receiver.user_id
    `).all();
    res.json(requests);
  });

  app.post("/api/requests", (req, res) => {
    const { sender_id, receiver_id, skill_id } = req.body;
    try {
      const result = db.prepare(`
        INSERT INTO requests (sender_id, receiver_id, skill_id, status)
        VALUES (?, ?, ?, 'Pending')
      `).run(sender_id, receiver_id, skill_id);
      res.json({ success: true, id: result.lastInsertRowid });
    } catch (e: any) {
      res.status(400).json({ error: e.message });
    }
  });

  // 5. Sessions & Feedback
  app.get("/api/sessions", (req, res) => {
    const sessions = db.prepare(`
      SELECT s.*, m.user1_id, m.user2_id, u1.name as user1_name, u2.name as user2_name
      FROM sessions s
      JOIN matches m ON s.match_id = m.match_id
      JOIN users u1 ON m.user1_id = u1.user_id
      JOIN users u2 ON m.user2_id = u2.user_id
    `).all();
    res.json(sessions);
  });

  app.post("/api/feedback", (req, res) => {
    const { session_id, rater_id, val_rating, comment } = req.body;
    try {
      db.prepare(`
        INSERT INTO feedback (session_id, rater_id, overall_rating, comments)
        VALUES (?, ?, ?, ?)
      `).run(session_id, rater_id || 1, val_rating, comment);
      res.json({ success: true });
    } catch (e: any) {
      res.status(400).json({ error: e.message });
    }
  });

  app.post("/api/sessions/complete", (req, res) => {
    const { session_id, end_time } = req.body;
    try {
      // This update will trigger 'update_session_duration'
      db.prepare(`
        UPDATE sessions SET end_time = ?, status = 'Completed'
        WHERE session_id = ?
      `).run(end_time, session_id);
      res.json({ success: true });
    } catch (e: any) {
      res.status(400).json({ error: e.message });
    }
  });

  // 6. Notifications
  app.get("/api/notifications", (req, res) => {
    const notes = db.prepare("SELECT * FROM notifications ORDER BY created_at DESC").all();
    res.json(notes);
  });

  // 7. Leaderboard Query (Aggregated ratings)
  app.get("/api/leaderboard", (req, res) => {
    const top = db.prepare(`
      SELECT u.name, AVG(f.overall_rating) as avg_rating, COUNT(f.feedback_id) as feedback_count
      FROM users u
      JOIN matches m ON u.user_id = m.user1_id OR u.user_id = m.user2_id
      JOIN sessions s ON m.match_id = s.match_id
      JOIN feedback f ON s.session_id = f.session_id
      GROUP BY u.user_id
      ORDER BY avg_rating DESC
      LIMIT 10
    `).all();
    res.json(top);
  });

  // --- VITE MIDDLEWARE ---

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
