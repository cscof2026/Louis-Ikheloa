import pool from '../config/db.js';
import { v4 as uuidv4 } from 'uuid';

export const getMeetings = async (req, res) => {
  try {
    const [meetings] = await pool.query(
      `SELECT m.id, m.title, m.date, m.time, m.duration, m.location, m.type, m.meet_link AS meetLink,
              m.status, m.student_id AS studentId, m.supervisor_id AS supervisorId, m.student_type AS studentType,
              m.level, u.name AS studentName, s.name AS supervisorName
       FROM meetings m
       LEFT JOIN users u ON m.student_id = u.id
       LEFT JOIN users s ON m.supervisor_id = s.id`
    );
    return res.json(meetings);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const createMeeting = async (req, res) => {
  try {
    const { title, date, time, duration, location, type, meetLink, studentId, supervisorId, status, studentType, level } = req.body;
    const id = uuidv4();
    await pool.query(
      'INSERT INTO meetings (id, title, date, time, duration, location, type, meet_link, student_id, supervisor_id, status, student_type, level, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())',
      [id, title, date, time, duration, location, type, meetLink ?? null, studentId, supervisorId, status ?? 'upcoming', studentType ?? null, level ?? null]
    );
    return res.status(201).json({ id, message: 'Meeting created' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const updateMeeting = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, date, time, duration, location, type, meetLink, status } = req.body;
    await pool.query(
      'UPDATE meetings SET title = ?, date = ?, time = ?, duration = ?, location = ?, type = ?, meet_link = ?, status = ? WHERE id = ?',
      [title, date, time, duration, location, type, meetLink ?? null, status, id]
    );
    return res.json({ message: 'Meeting updated' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const deleteMeeting = async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM meetings WHERE id = ?', [id]);
    return res.json({ message: 'Meeting deleted' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error' });
  }
};
