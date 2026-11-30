import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const dbHost = process.env.DB_HOST ?? '127.0.0.1';
const dbPort = Number(process.env.DB_PORT ?? 3306);
const dbUser = process.env.DB_USER ?? 'root';
const dbPassword = process.env.DB_PASSWORD ?? '';
const dbName = process.env.DB_NAME ?? 'project_supervision';

export async function initializeDatabase() {
  const adminConnection = await mysql.createConnection({
    host: dbHost,
    port: dbPort,
    user: dbUser,
    password: dbPassword,
    multipleStatements: true,
  });

  try {
    await adminConnection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\``);
    await adminConnection.query(`USE \`${dbName}\``);

    const schemaStatements = [
      `CREATE TABLE IF NOT EXISTS users (
        id VARCHAR(36) PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL UNIQUE,
        phone VARCHAR(50) NULL,
        student_id VARCHAR(100) NULL UNIQUE,
        role ENUM('student','other','supervisor','admin') NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        department VARCHAR(255) NULL,
        status VARCHAR(50) DEFAULT 'active',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )`,
      `CREATE TABLE IF NOT EXISTS password_reset_tokens (
        id VARCHAR(36) PRIMARY KEY,
        user_id VARCHAR(36) NOT NULL,
        token_hash CHAR(64) NOT NULL UNIQUE,
        expires_at DATETIME NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT fk_password_reset_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )`,
      `CREATE TABLE IF NOT EXISTS students (
        user_id VARCHAR(36) PRIMARY KEY,
        student_type ENUM('project','seminar','others') DEFAULT 'project',
        level VARCHAR(50) NULL,
        project_title VARCHAR(255) NULL,
        supervisor_id VARCHAR(36) NULL,
        CONSTRAINT fk_students_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        CONSTRAINT fk_students_supervisor FOREIGN KEY (supervisor_id) REFERENCES users(id) ON DELETE SET NULL
      )`,
      `CREATE TABLE IF NOT EXISTS meetings (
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
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT fk_meetings_student FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE SET NULL,
        CONSTRAINT fk_meetings_supervisor FOREIGN KEY (supervisor_id) REFERENCES users(id) ON DELETE SET NULL
      )`,
      `CREATE TABLE IF NOT EXISTS documents (
        id VARCHAR(36) PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        filename VARCHAR(255) NULL,
        date DATETIME DEFAULT CURRENT_TIMESTAMP,
        status VARCHAR(50) DEFAULT 'Pending',
        feedback TEXT NULL,
        student_id VARCHAR(36) NULL,
        google_doc_link VARCHAR(500) NULL,
        supervisor_doc_link VARCHAR(500) NULL,
        github_repo VARCHAR(500) NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT fk_documents_student FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE SET NULL
      )`,
      `CREATE TABLE IF NOT EXISTS messages (
        id VARCHAR(36) PRIMARY KEY,
        chat_id VARCHAR(100) NOT NULL,
        sender_id VARCHAR(36) NOT NULL,
        recipient_id VARCHAR(36) NOT NULL,
        sender_name VARCHAR(255) NOT NULL,
        recipient_name VARCHAR(255) NOT NULL,
        sender_role VARCHAR(50) NOT NULL,
        text TEXT NOT NULL,
        unread TINYINT(1) DEFAULT 1,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT fk_messages_sender FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE,
        CONSTRAINT fk_messages_recipient FOREIGN KEY (recipient_id) REFERENCES users(id) ON DELETE CASCADE
      )`,
    ];

    for (const statement of schemaStatements) {
      await adminConnection.query(statement);
    }

    await adminConnection.query("ALTER TABLE users MODIFY COLUMN role ENUM('student','other','supervisor','admin') NOT NULL");
    await adminConnection.query("UPDATE users SET role = 'other' WHERE LOWER(email) LIKE 'other%'");

    console.log(`Database schema initialized for ${dbName}`);
  } finally {
    await adminConnection.end();
  }
}
