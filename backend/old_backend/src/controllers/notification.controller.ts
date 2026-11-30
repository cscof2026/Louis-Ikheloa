import pool from '../config/db.js';
import { v4 as uuidv4 } from 'uuid';

export const getNotifications = async (req, res) => {
  try {
    const userId = String(req.query.userId ?? '');
    if (!userId) {
      return res.status(400).json({ message: 'Missing userId' });
    }

    const [rows] = await pool.query(
      `SELECT id, user_id AS userId, title, body, type, \`read\`, created_at AS createdAt
       FROM notifications
       WHERE user_id = ?
       ORDER BY created_at DESC`,
      [userId]
    );

    const notifications = Array.isArray(rows)
      ? rows.map((r: any) => ({
          id: r.id,
          userId: r.userId,
          title: r.title,
          body: r.body,
          time: r.createdAt ? new Date(r.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Recently',
          read: Boolean(r.read),
          type: r.type,
          createdAt: r.createdAt,
        }))
      : [];

    return res.json(notifications);
  } catch (error) {
    console.error('Error fetching notifications:', error);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const createNotification = async (req, res) => {
  try {
    const { userId, title, body, type } = req.body;
    if (!userId || !title || !body) {
      return res.status(400).json({ message: 'Missing required fields (userId, title, body)' });
    }

    const id = uuidv4();
    await pool.query(
      'INSERT INTO notifications (id, user_id, title, body, type, `read`, created_at) VALUES (?, ?, ?, ?, ?, 0, NOW())',
      [id, userId, title, body, type ?? 'general']
    );

    return res.status(201).json({
      id,
      userId,
      title,
      body,
      type: type ?? 'general',
      time: 'Just now',
      read: false,
      createdAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Error creating notification:', error);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const markNotificationRead = async (req, res) => {
  try {
    const { userId, id, markAll } = req.body;
    if (!userId) {
      return res.status(400).json({ message: 'Missing userId' });
    }

    if (markAll) {
      await pool.query('UPDATE notifications SET `read` = 1 WHERE user_id = ?', [userId]);
    } else if (id) {
      await pool.query('UPDATE notifications SET `read` = 1 WHERE id = ? AND user_id = ?', [id, userId]);
    }

    return res.json({ message: 'Notification(s) marked as read' });
  } catch (error) {
    console.error('Error marking notification as read:', error);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const deleteNotification = async (req, res) => {
  try {
    const { id } = req.params;
    if (!id) {
      return res.status(400).json({ message: 'Missing id' });
    }

    await pool.query('DELETE FROM notifications WHERE id = ?', [id]);
    return res.json({ message: 'Notification deleted' });
  } catch (error) {
    console.error('Error deleting notification:', error);
    return res.status(500).json({ message: 'Server error' });
  }
};
