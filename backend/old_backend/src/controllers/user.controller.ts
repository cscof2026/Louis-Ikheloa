import pool from '../config/db.js';
import { hashPassword } from '../utils/hash.js';
import { v4 as uuidv4 } from 'uuid';

export const getUsers = async (req, res) => {
  try {
    const [users] = await pool.query('SELECT id, name, email, phone, student_id AS studentId, role, status, department, created_at AS createdAt FROM users');
    return res.json(users);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const getUserById = async (req, res) => {
  try {
    const { id } = req.params;
    const [users] = await pool.query('SELECT id, name, email, phone, student_id AS studentId, role, status, department, created_at AS createdAt FROM users WHERE id = ?', [id]);
    const user = Array.isArray(users) ? users[0] : null;
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    return res.json(user);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const createUser = async (req, res) => {
  try {
    const { name, email, phone, studentId, role, password, department, status = 'active', studentType, level, projectTitle } = req.body;
    if (!name || !email || !password || !role) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const [existing] = await pool.query('SELECT id FROM users WHERE email = ? OR student_id = ?', [email, studentId ?? null]);
    if (Array.isArray(existing) && existing.length > 0) {
      return res.status(409).json({ message: 'User already exists' });
    }

    const passwordHash = await hashPassword(password);
    const id = uuidv4();

    await pool.query(
      'INSERT INTO users (id, name, email, phone, student_id, role, password_hash, department, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())',
      [id, name, email, phone ?? null, studentId ?? null, role, passwordHash, department ?? null, status,]
    );

    if (role === 'student') {
      await pool.query(
        'INSERT INTO students (user_id, student_type, level, project_title, supervisor_id) VALUES (?, ?, ?, ?, ?)',
        [id, studentType ?? 'project', level ?? null, projectTitle ?? null, null]
      );
    }

    return res.status(201).json({ id, name, email, role, studentId });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, phone, role, status, department, studentId } = req.body;
    await pool.query(
      'UPDATE users SET name = ?, email = ?, phone = ?, role = ?, status = ?, department = ?, student_id = ? WHERE id = ?',[
      name, email, phone, role, status, department, studentId, id
    ]);
    return res.json({ message: 'User updated' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM users WHERE id = ?', [id]);
    return res.json({ message: 'User deleted' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error' });
  }
};
