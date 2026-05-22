-- Smart Skill Swap System - MySQL Schema
-- For VTU DBMS Mini Project Submission

CREATE DATABASE IF NOT EXISTS skillswap_vtu;
USE skillswap_vtu;

-- 1. Users
CREATE TABLE users (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('admin', 'user') DEFAULT 'user',
    bio TEXT,
    experience_level ENUM('Beginner', 'Intermediate', 'Expert') NOT NULL,
    location VARCHAR(100)
);

-- 2. Skills
CREATE TABLE skills (
    skill_id INT AUTO_INCREMENT PRIMARY KEY,
    skill_name VARCHAR(100) UNIQUE NOT NULL
);

-- 3. User Skills
CREATE TABLE user_skills (
    user_id INT,
    skill_id INT,
    type ENUM('Teach', 'Learn') NOT NULL,
    skill_level INT CHECK(skill_level BETWEEN 1 AND 5),
    PRIMARY KEY (user_id, skill_id, type),
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (skill_id) REFERENCES skills(skill_id) ON DELETE CASCADE
);

-- 4. Requests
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

-- 5. Sessions
CREATE TABLE sessions (
    session_id INT AUTO_INCREMENT PRIMARY KEY,
    match_id INT,
    start_time DATETIME NOT NULL,
    end_time DATETIME,
    duration INT DEFAULT 0,
    status ENUM('Scheduled', 'Completed', 'Cancelled') DEFAULT 'Scheduled'
);

-- TRIIGGER: Duration Calculation
DELIMITER //
CREATE TRIGGER before_session_update 
BEFORE UPDATE ON sessions
FOR EACH ROW
BEGIN
    IF NEW.end_time IS NOT NULL THEN
        SET NEW.duration = TIMESTAMPDIFF(MINUTE, NEW.start_time, NEW.end_time);
    END IF;
END; //
DELIMITER ;

-- SAMPLE DATA
INSERT INTO users (name, email, password, role, experience_level) 
VALUES ('Admin User', 'admin@skillswap.com', 'admin123', 'admin', 'Expert'),
       ('John Doe', 'john@gmail.com', 'user123', 'user', 'Intermediate');

INSERT INTO skills (skill_name) VALUES ('Web Dev'), ('AI'), ('Python');
