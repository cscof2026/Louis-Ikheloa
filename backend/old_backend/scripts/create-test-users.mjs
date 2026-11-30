import mysql from 'mysql2/promise';
import bcrypt from 'bcryptjs';
import { randomUUID } from 'crypto';

const testPassword = process.env.TEST_ACCOUNT_PASSWORD;
if (!testPassword) {
  throw new Error('Set TEST_ACCOUNT_PASSWORD before creating test accounts.');
}

const conn = await mysql.createConnection({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'project_supervision',
});

const accounts = [
  {
    name: 'Student One',
    email: 'student1@uniben.edu',
    phone: '+2348000000001',
    studentId: '22260001',
    role: 'student',
    department: null,
    studentType: 'project',
    level: '400',
    projectTitle: 'AI for Climate Monitoring',
  },
  {
    name: 'Student Two',
    email: 'student2@uniben.edu',
    phone: '+2348000000002',
    studentId: '22260002',
    role: 'student',
    department: null,
    studentType: 'others',
    level: '300',
    projectTitle: 'Community Research Project',
  },
  {
    name: 'Other User',
    email: 'other@uniben.edu',
    phone: '+2348000000003',
    studentId: 'OTH001',
    role: 'student',
    department: null,
    studentType: 'others',
    level: '200',
    projectTitle: 'Research Collaboration',
  },
  {
    name: 'Supervisor User',
    email: 'supervisor@uniben.edu',
    phone: '+2348000000004',
    studentId: 'SUP001',
    role: 'supervisor',
    department: 'Computer Science',
  },
  {
    name: 'Admin User',
    email: 'admin@uniben.edu',
    phone: '+2348000000005',
    studentId: 'ADM001',
    role: 'admin',
    department: 'ICT',
  },
];

for (const account of accounts) {
  await conn.query('DELETE FROM users WHERE email = ? OR student_id = ?', [account.email, account.studentId]);
  const passwordHash = await bcrypt.hash(testPassword, 10);
  const userId = randomUUID();
  await conn.query(
    'INSERT INTO users (id, name, email, phone, student_id, role, password_hash, department, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())',
    [userId, account.name, account.email, account.phone, account.studentId, account.role, passwordHash, account.department || null, 'active']
  );
  if (account.role === 'student') {
    await conn.query(
      'INSERT INTO students (user_id, student_type, level, project_title, supervisor_id) VALUES (?, ?, ?, ?, ?)',
      [userId, account.studentType, account.level, account.projectTitle, null]
    );
  }
}

console.log('Created test accounts successfully.');
await conn.end();
