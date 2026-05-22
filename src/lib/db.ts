import Database from 'better-sqlite3';
import path from 'path';

const db = new Database('skillswap.db');

// Enable foreign keys
db.pragma('foreign_keys = ON');

export function initDb() {
  // 1. Users Table
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      user_id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT CHECK(role IN ('admin', 'user')) DEFAULT 'user',
      bio TEXT,
      experience_level TEXT CHECK(experience_level IN ('Beginner', 'Intermediate', 'Expert')) NOT NULL,
      location TEXT,
      profile_photo TEXT
    )
  `);

  // 2. Skills Table
  db.exec(`
    CREATE TABLE IF NOT EXISTS skills (
      skill_id INTEGER PRIMARY KEY AUTOINCREMENT,
      skill_name TEXT UNIQUE NOT NULL
    )
  `);

  // 3. User_Skills Table
  db.exec(`
    CREATE TABLE IF NOT EXISTS user_skills (
      user_id INTEGER,
      skill_id INTEGER,
      type TEXT CHECK(type IN ('Teach', 'Learn')) NOT NULL,
      skill_level INTEGER CHECK(skill_level >= 1 AND skill_level <= 5),
      PRIMARY KEY (user_id, skill_id, type),
      FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
      FOREIGN KEY (skill_id) REFERENCES skills(skill_id) ON DELETE CASCADE
    )
  `);

  // 4. Requests Table
  db.exec(`
    CREATE TABLE IF NOT EXISTS requests (
      request_id INTEGER PRIMARY KEY AUTOINCREMENT,
      sender_id INTEGER,
      receiver_id INTEGER,
      skill_id INTEGER,
      status TEXT CHECK(status IN ('Pending', 'Accepted', 'Rejected')) DEFAULT 'Pending',
      FOREIGN KEY (sender_id) REFERENCES users(user_id) ON DELETE CASCADE,
      FOREIGN KEY (receiver_id) REFERENCES users(user_id) ON DELETE CASCADE,
      FOREIGN KEY (skill_id) REFERENCES skills(skill_id) ON DELETE CASCADE
    )
  `);

  // 5. Matches Table (Added request_id for trigger logic)
  db.exec(`
    CREATE TABLE IF NOT EXISTS matches (
      match_id INTEGER PRIMARY KEY AUTOINCREMENT,
      user1_id INTEGER,
      user2_id INTEGER,
      request_id INTEGER,
      status TEXT CHECK(status IN ('Active', 'Completed')) DEFAULT 'Active',
      FOREIGN KEY (user1_id) REFERENCES users(user_id) ON DELETE CASCADE,
      FOREIGN KEY (user2_id) REFERENCES users(user_id) ON DELETE CASCADE,
      FOREIGN KEY (request_id) REFERENCES requests(request_id) ON DELETE SET NULL
    )
  `);

  // 6. Sessions Table
  db.exec(`
    CREATE TABLE IF NOT EXISTS sessions (
      session_id INTEGER PRIMARY KEY AUTOINCREMENT,
      match_id INTEGER,
      start_time DATETIME NOT NULL,
      end_time DATETIME,
      duration INTEGER DEFAULT 0,
      status TEXT CHECK(status IN ('Scheduled', 'Completed', 'Cancelled')) DEFAULT 'Scheduled',
      FOREIGN KEY (match_id) REFERENCES matches(match_id) ON DELETE CASCADE
    )
  `);

  // 7. Feedback Table
  db.exec(`
    CREATE TABLE IF NOT EXISTS feedback (
      feedback_id INTEGER PRIMARY KEY AUTOINCREMENT,
      session_id INTEGER,
      teaching_rating INTEGER CHECK(teaching_rating >= 1 AND teaching_rating <= 5),
      communication_rating INTEGER CHECK(communication_rating >= 1 AND communication_rating <= 5),
      punctuality_rating INTEGER CHECK(punctuality_rating >= 1 AND punctuality_rating <= 5),
      overall_rating INTEGER CHECK(overall_rating >= 1 AND overall_rating <= 5),
      comments TEXT,
      FOREIGN KEY (session_id) REFERENCES sessions(session_id) ON DELETE CASCADE
    )
  `);

  // 8. Progress Table
  db.exec(`
    CREATE TABLE IF NOT EXISTS progress (
      progress_id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      skill_id INTEGER,
      progress_percent INTEGER DEFAULT 0 CHECK(progress_percent >= 0 AND progress_percent <= 100),
      FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
      FOREIGN KEY (skill_id) REFERENCES skills(skill_id) ON DELETE CASCADE
    )
  `);

  // 9. Availability Table
  db.exec(`
    CREATE TABLE IF NOT EXISTS availability (
      availability_id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      day TEXT,
      time_slot TEXT,
      FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
    )
  `);

  // 10. Notifications Table
  db.exec(`
    CREATE TABLE IF NOT EXISTS notifications (
      notification_id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      message TEXT NOT NULL,
      status TEXT DEFAULT 'Unread',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
    )
  `);

  // TRIGGER A: Automatically update request status when a match is created
  db.exec(`
    CREATE TRIGGER IF NOT EXISTS after_match_insert
    AFTER INSERT ON matches
    BEGIN
      UPDATE requests 
      SET status = 'Accepted' 
      WHERE request_id = NEW.request_id;
    END;
  `);

  // TRIGGER B: Automatically calculate session duration from start_time and end_time
  // SQLite doesn't have a TIMESTAMPDIFF function like MySQL, so we use (strftime('%s', end_time) - strftime('%s', start_time)) / 60
  db.exec(`
    CREATE TRIGGER IF NOT EXISTS update_session_duration
    AFTER UPDATE OF end_time ON sessions
    WHEN NEW.end_time IS NOT NULL
    BEGIN
      UPDATE sessions 
      SET duration = (strftime('%s', NEW.end_time) - strftime('%s', NEW.start_time)) / 60
      WHERE session_id = NEW.session_id;
    END;
  `);

  // SEEDING DATA
  const userCount = db.prepare('SELECT count(*) as count FROM users').get() as { count: number };
  if (userCount.count === 0) {
    db.exec(`
      INSERT INTO users (name, email, password, bio, experience_level, location) VALUES
      ('Alice Johnson', 'alice@example.com', 'pass123', 'Passionate web developer', 'Expert', 'London'),
      ('Bob Smith', 'bob@example.com', 'pass123', 'Aspiring data scientist', 'Beginner', 'New York'),
      ('Charlie Brown', 'charlie@example.com', 'pass123', 'Graphic designer', 'Intermediate', 'Paris');

      INSERT INTO skills (skill_name) VALUES
      ('React'), ('Python'), ('UI Design'), ('Database Management'), ('Public Speaking');

      INSERT INTO user_skills (user_id, skill_id, type, skill_level) VALUES
      (1, 1, 'Teach', 5),
      (1, 2, 'Learn', 1),
      (2, 2, 'Learn', 2),
      (2, 4, 'Learn', 1),
      (3, 3, 'Teach', 4),
      (3, 1, 'Learn', 2);

      INSERT INTO availability (user_id, day, time_slot) VALUES
      (1, 'Monday', '10:00 - 12:00'),
      (2, 'Tuesday', '14:00 - 16:00'),
      (3, 'Wednesday', '18:00 - 20:00');
    `);
  }
}

export default db;
