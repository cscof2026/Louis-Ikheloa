import { Router } from 'express';
import pool from '../config/db.js';
import { hashPassword, comparePassword } from '../utils/hash.js';
import { sendOtpEmail, sendPasswordResetEmail } from '../utils/email.js';
import logger from '../utils/logger.js';
import { v4 as uuidv4 } from 'uuid';
import crypto from 'node:crypto';

const otpStore = new Map<string, { code: string; expiresAt: number; userId: string }>();

const hashResetToken = (token: string) => crypto.createHash('sha256').update(token).digest('hex');

export const registerUser = async (req, res) => {
  try {
    const { name, email, phone, studentId, role, password, department, studentType, level, projectTitle } = req.body;
    if (!name || !email || !password || !role) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const [existing] = await pool.query('SELECT id FROM users WHERE email = ? OR student_id = ?', [email, studentId]);
    if (Array.isArray(existing) && existing.length > 0) {
      return res.status(409).json({ message: 'User already exists' });
    }

    const passwordHash = await hashPassword(password);
    const userId = uuidv4();

    await pool.query(
      'INSERT INTO users (id, name, email, phone, student_id, role, password_hash, department, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())',
      [userId, name, email, phone ?? null, studentId ?? null, role, passwordHash, department ?? null, 'active']
    );

    if (role === 'student') {
      await pool.query(
        'INSERT INTO students (user_id, student_type, level, project_title, supervisor_id) VALUES (?, ?, ?, ?, ?)',
        [userId, studentType ?? 'project', level ?? null, projectTitle ?? null, null]
      );
    }

    const code = String(Math.floor(100000 + Math.random() * 900000));
    const expiresAt = Date.now() + 10 * 60 * 1000;
    otpStore.set(userId, { code, expiresAt, userId });
    logger.info(`OTP generated for registration user ${userId}`);
    console.log(`[auth-debug] registration otp for ${userId}: ${code}`);
    try {
      await sendOtpEmail(email, code, 'Email Verification');
    } catch (err) {
      logger.warn(`Failed to send OTP email for registration user ${userId}: ${String(err)}`);
    }

    return res.status(201).json({ id: userId, email });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const loginUser = async (req, res) => {
  try {
    const { identifier, password, role } = req.body;
    if (!identifier || !password) {
      return res.status(400).json({ message: 'Missing identifier or password' });
    }

    const normalizedRole = role === 'admin' ? 'admin' : role;
    let query = '';
    let params: unknown[] = [];

    if (normalizedRole === 'student') {
      query = 'SELECT id, email, student_id AS studentId, role, password_hash AS passwordHash FROM users WHERE student_id = ? AND role = ? LIMIT 1';
      params = [identifier, 'student'];
    } else if (normalizedRole === 'other') {
      query = 'SELECT id, email, student_id AS studentId, role, password_hash AS passwordHash FROM users WHERE email = ? AND role = ? LIMIT 1';
      params = [identifier, 'other'];
    } else {
      query = 'SELECT id, email, student_id AS studentId, role, password_hash AS passwordHash FROM users WHERE (email = ? OR student_id = ?) AND role = ? LIMIT 1';
      params = [identifier, identifier, normalizedRole];
    }

    const [rows] = await pool.query(query, params);
    const user = Array.isArray(rows) ? rows[0] as { id: string; email: string | null; studentId: string | null; role: string; passwordHash: string } : null;

    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const isValid = await comparePassword(password, user.passwordHash);
    if (!isValid) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const code = String(Math.floor(100000 + Math.random() * 900000));
    const expiresAt = Date.now() + 10 * 60 * 1000;
    otpStore.set(user.id, { code, expiresAt, userId: user.id });

    logger.info(`OTP generated for user ${user.id}`);
    console.log(`[auth-debug] login otp for ${user.id}: ${code}`);
    try {
      await sendOtpEmail(user.email ?? user.studentId ?? identifier, code, 'Login Verification');
    } catch (err) {
      logger.warn(`Failed to send OTP email for login user ${user.id}: ${String(err)}`);
    }

    return res.status(200).json({ userId: user.id, identifier: user.studentId ?? user.email ?? identifier, role: user.role, message: 'OTP generated', otp: code });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const verifyOtp = async (req, res) => {
  try {
    const { userId, code } = req.body;
    if (!userId || !code) {
      return res.status(400).json({ message: 'Missing userId or code' });
    }

    const stored = otpStore.get(userId);
    if (!stored || stored.code !== code || stored.expiresAt < Date.now()) {
      return res.status(401).json({ message: 'Invalid or expired OTP' });
    }

    otpStore.delete(userId);
    return res.status(200).json({ message: 'Verification successful' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const resendOtp = async (req, res) => {
  try {
    const { userId } = req.body;
    if (!userId) {
      return res.status(400).json({ message: 'Missing userId' });
    }

    const [users] = await pool.query('SELECT id, email, student_id AS studentId FROM users WHERE id = ?', [userId]);
    const user = Array.isArray(users) && users.length > 0 ? (users[0] as { email?: string | null; studentId?: string | null }) : null;
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const code = String(Math.floor(100000 + Math.random() * 900000));
    const expiresAt = Date.now() + 10 * 60 * 1000;
    otpStore.set(userId, { code, expiresAt, userId });
    logger.info(`OTP resent for user ${userId}`);
    try {
      await sendOtpEmail(user.email ?? user.studentId ?? 'unknown recipient', code, 'Verification');
    } catch (err) {
      logger.warn(`Failed to resend OTP email for user ${userId}: ${String(err)}`);
    }

    return res.status(200).json({ message: 'OTP resent' });
  } catch (error) {
    logger.error(String(error));
    return res.status(500).json({ message: 'Server error' });
  }
};

export const requestPasswordReset = async (req, res) => {
  try {
    const email = String(req.body?.email ?? '').trim().toLowerCase();
    if (!email) {
      return res.status(400).json({ message: 'Email is required' });
    }

    const [rows] = await pool.query('SELECT id, email FROM users WHERE email = ? AND status = ? LIMIT 1', [email, 'active']);
    const user = Array.isArray(rows) && rows.length > 0 ? rows[0] as { id: string; email: string } : null;

    // Always return the same response so the endpoint does not reveal account existence.
    if (user) {
      const rawToken = crypto.randomBytes(32).toString('hex');
      const tokenHash = hashResetToken(rawToken);
      const expiresAt = new Date(Date.now() + 30 * 60 * 1000);
      const appUrl = process.env.APP_URL ?? 'http://localhost:5173';

      await pool.query('DELETE FROM password_reset_tokens WHERE user_id = ?', [user.id]);
      await pool.query(
        'INSERT INTO password_reset_tokens (id, user_id, token_hash, expires_at) VALUES (?, ?, ?, ?)',
        [uuidv4(), user.id, tokenHash, expiresAt]
      );
      await sendPasswordResetEmail(user.email, `${appUrl}/?resetToken=${encodeURIComponent(rawToken)}`);
    }

    return res.status(200).json({ message: 'If an account exists for that email, a password reset link has been sent.' });
  } catch (error) {
    logger.error(`Password reset request failed: ${String(error)}`);
    return res.status(500).json({ message: 'Unable to process password reset request' });
  }
};

export const resetPassword = async (req, res) => {
  const connection = await pool.getConnection();
  try {
    const token = String(req.body?.token ?? '');
    const password = String(req.body?.password ?? '');
    if (!token || password.length < 6) {
      return res.status(400).json({ message: 'A valid token and password of at least 6 characters are required' });
    }

    await connection.beginTransaction();
    const [rows] = await connection.query(
      'SELECT id, user_id FROM password_reset_tokens WHERE token_hash = ? AND expires_at > UTC_TIMESTAMP() LIMIT 1 FOR UPDATE',
      [hashResetToken(token)]
    );
    const resetToken = Array.isArray(rows) && rows.length > 0 ? rows[0] as { id: string; user_id: string } : null;
    if (!resetToken) {
      await connection.rollback();
      return res.status(400).json({ message: 'This password reset link is invalid or expired' });
    }

    const passwordHash = await hashPassword(password);
    await connection.query('UPDATE users SET password_hash = ? WHERE id = ?', [passwordHash, resetToken.user_id]);
    await connection.query('DELETE FROM password_reset_tokens WHERE id = ?', [resetToken.id]);
    await connection.commit();
    return res.status(200).json({ message: 'Password reset successful' });
  } catch (error) {
    await connection.rollback();
    logger.error(`Password reset failed: ${String(error)}`);
    return res.status(500).json({ message: 'Unable to reset password' });
  } finally {
    connection.release();
  }
};
