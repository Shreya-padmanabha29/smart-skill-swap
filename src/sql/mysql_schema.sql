-- Smart Skill Swap System - MySQL Schema (3NF)
-- For VTU DBMS Mini Project

CREATE DATABASE IF NOT EXISTS skill_swap_db;
USE skill_swap_db;

-- 1. Users Table
CREATE TABLE users (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    bio TEXT,
    experience_level ENUM('Beginner', 'Intermediate', 'Expert') NOT NULL,
    location VARCHAR(100),
    profile_photo VARCHAR(255)
);

-- 2. Skills Table
CREATE TABLE skills (
    skill_id INT AUTO_INCREMENT PRIMARY KEY,
    skill_name VARCHAR(100) UNIQUE NOT NULL
);

-- 3. User_Skills Table (Normalization: Composite Key)
CREATE TABLE user_skills (
    user_id INT,
    skill_id INT,
    type ENUM('Teach', 'Learn') NOT NULL,
    skill_level INT CHECK(skill_level BETWEEN 1 AND 5),
    PRIMARY KEY (user_id, skill_id, type),
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (skill_id) REFERENCES skills(skill_id) ON DELETE CASCADE
);

-- 4. Requests Table
CREATE TABLE requests (
    request_id INT AUTO_INCREMENT PRIMARY KEY,
    sender_id INT,
    receiver_id INT,
    skill_id INT,
    status ENUM('Pending', 'Accepted', 'Rejected') DEFAULT 'Pending',
    FOREIGN KEY (sender_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (receiver_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (skill_id) REFERENCES skills(skill_id) ON DELETE CASCADE
);

-- 5. Matches Table
CREATE TABLE matches (
    match_id INT AUTO_INCREMENT PRIMARY KEY,
    user1_id INT,
    user2_id INT,
    request_id INT,
    status ENUM('Active', 'Completed') DEFAULT 'Active',
    FOREIGN KEY (user1_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (user2_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (request_id) REFERENCES requests(request_id) ON DELETE SET NULL
);

-- 6. Sessions Table
CREATE TABLE sessions (
    session_id INT AUTO_INCREMENT PRIMARY KEY,
    match_id INT,
    start_time DATETIME NOT NULL,
    end_time DATETIME,
    duration INT DEFAULT 0, -- Duration in minutes
    status ENUM('Scheduled', 'Completed', 'Cancelled') DEFAULT 'Scheduled',
    FOREIGN KEY (match_id) REFERENCES matches(match_id) ON DELETE CASCADE
);

-- 7. Feedback Table (Normalization: Multi-criteria rating)
CREATE TABLE feedback (
    feedback_id INT AUTO_INCREMENT PRIMARY KEY,
    session_id INT,
    teaching_rating INT CHECK(teaching_rating BETWEEN 1 AND 5),
    communication_rating INT CHECK(communication_rating BETWEEN 1 AND 5),
    punctuality_rating INT CHECK(punctuality_rating BETWEEN 1 AND 5),
    overall_rating INT CHECK(overall_rating BETWEEN 1 AND 5),
    comments TEXT,
    FOREIGN KEY (session_id) REFERENCES sessions(session_id) ON DELETE CASCADE
);

-- 8. Progress Table
CREATE TABLE progress (
    progress_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    skill_id INT,
    progress_percent INT DEFAULT 0 CHECK(progress_percent BETWEEN 0 AND 100),
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (skill_id) REFERENCES skills(skill_id) ON DELETE CASCADE
);

-- 9. Availability Table
CREATE TABLE availability (
    availability_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    day VARCHAR(20),
    time_slot VARCHAR(50),
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);

-- 10. Notifications Table
CREATE TABLE notifications (
    notification_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    message TEXT NOT NULL,
    status ENUM('Unread', 'Read') DEFAULT 'Unread',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);

-- ADVANCED FEATURE 1: Trigger for Duration Calculation
DELIMITER //
CREATE TRIGGER calculate_duration BEFORE UPDATE ON sessions
FOR EACH ROW
BEGIN
    IF NEW.end_time IS NOT NULL THEN
        SET NEW.duration = TIMESTAMPDIFF(MINUTE, NEW.start_time, NEW.end_time);
    END IF;
END; //
DELIMITER ;

-- ADVANCED FEATURE 2: Trigger for Request Status Update
DELIMITER //
CREATE TRIGGER update_request_status AFTER INSERT ON matches
FOR EACH ROW
BEGIN
    UPDATE requests SET status = 'Accepted' WHERE request_id = NEW.request_id;
END; //
DELIMITER ;

-- SAMPLE DATA INSERTION
INSERT INTO skills (skill_name) VALUES ('Web Development'), ('Data Science'), ('UI/UX Design'), ('Cloud Computing'), ('Project Management');

INSERT INTO users (name, email, password, bio, experience_level, location) 
VALUES ('Rajesh Kumar', 'rajesh@vtu.edu', 'vtu123', 'Expert in Python and ML', 'Expert', 'Bangalore'),
       ('Sunita Rao', 'sunita@vtu.edu', 'vtu123', 'Student learning React', 'Beginner', 'Mysore');

-- INDEXING
CREATE INDEX idx_user_email ON users(email);
CREATE INDEX idx_match_status ON matches(status);
