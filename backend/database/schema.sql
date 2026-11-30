CREATE DATABASE IF NOT EXISTS project_supervision CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE project_supervision;

CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(36) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  phone VARCHAR(50) NULL,
  student_id VARCHAR(100) NULL UNIQUE,
  role ENUM('student','other','supervisor','admin') NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  department VARCHAR(255) NULL,
  status VARCHAR(50) NOT NULL DEFAULT 'active',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS password_reset_tokens (
  id VARCHAR(36) PRIMARY KEY,
  user_id VARCHAR(36) NOT NULL,
  token_hash CHAR(64) NOT NULL UNIQUE,
  expires_at DATETIME NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS otp_codes (
  user_id VARCHAR(36) PRIMARY KEY,
  code_hash VARCHAR(255) NOT NULL,
  expires_at DATETIME NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS students (
  user_id VARCHAR(36) PRIMARY KEY,
  student_type ENUM('project','seminar','others') DEFAULT 'project',
  level VARCHAR(50) NULL,
  project_title VARCHAR(255) NULL,
  supervisor_id VARCHAR(36) NULL,
  project_status VARCHAR(50) NULL,
  topic_1 VARCHAR(255) NULL,
  topic_2 VARCHAR(255) NULL,
  topic_3 VARCHAR(255) NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (supervisor_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS meetings (
  id VARCHAR(36) PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  date DATE NOT NULL,
  time VARCHAR(50) NOT NULL,
  duration VARCHAR(50) NULL,
  location VARCHAR(255) NULL,
  type ENUM('virtual','physical') DEFAULT 'virtual',
  meet_link VARCHAR(500) NULL,
  student_id VARCHAR(36) NULL,
  supervisor_id VARCHAR(36) NULL,
  status VARCHAR(50) DEFAULT 'upcoming',
  student_type VARCHAR(50) NULL,
  level VARCHAR(50) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE SET NULL,
  FOREIGN KEY (supervisor_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS documents (
  id VARCHAR(36) PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  filename VARCHAR(255) NULL,
  date DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  status VARCHAR(50) NOT NULL DEFAULT 'Pending',
  feedback TEXT NULL,
  student_id VARCHAR(36) NULL,
  google_doc_link VARCHAR(500) NULL,
  supervisor_doc_link VARCHAR(500) NULL,
  github_repo VARCHAR(500) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS messages (
  id VARCHAR(36) PRIMARY KEY,
  chat_id VARCHAR(100) NOT NULL,
  sender_id VARCHAR(36) NOT NULL,
  recipient_id VARCHAR(36) NOT NULL,
  sender_name VARCHAR(255) NOT NULL,
  recipient_name VARCHAR(255) NOT NULL,
  sender_role VARCHAR(50) NOT NULL,
  text TEXT NOT NULL,
  unread TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_messages_chat_created (chat_id, created_at),
  INDEX idx_messages_recipient_unread (recipient_id, unread),
  FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (recipient_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;
