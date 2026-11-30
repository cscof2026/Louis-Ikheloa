import pool from '../config/db.js';
import { v4 as uuidv4 } from 'uuid';

export const getDocuments = async (req, res) => {
  try {
    const [documents] = await pool.query(
      `SELECT d.id, d.title, d.filename, d.date, d.status, d.feedback, d.student_id AS studentId, u.name AS studentName, d.google_doc_link AS googleDocLink, d.supervisor_doc_link AS supervisorDocLink, d.github_repo AS githubRepo
       FROM documents d
       LEFT JOIN users u ON d.student_id = u.id`
    );
    return res.json(documents);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const getDocumentById = async (req, res) => {
  try {
    const { id } = req.params;
    const [documents] = await pool.query(
      `SELECT d.id, d.title, d.filename, d.date, d.status, d.feedback, d.student_id AS studentId, u.name AS studentName, d.google_doc_link AS googleDocLink, d.supervisor_doc_link AS supervisorDocLink, d.github_repo AS githubRepo
       FROM documents d
       LEFT JOIN users u ON d.student_id = u.id
       WHERE d.id = ?`,
      [id]
    );
    const document = Array.isArray(documents) ? documents[0] : null;
    if (!document) {
      return res.status(404).json({ message: 'Document not found' });
    }
    return res.json(document);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const uploadDocument = async (req, res) => {
  try {
    const { title, filename, studentId, googleDocLink, githubRepo } = req.body;
    const id = uuidv4();
    const status = 'Pending';
    await pool.query(
      'INSERT INTO documents (id, title, filename, date, status, student_id, google_doc_link, github_repo, created_at) VALUES (?, ?, ?, NOW(), ?, ?, ?, ?, NOW())',
      [id, title, filename, status, studentId, googleDocLink ?? null, githubRepo ?? null]
    );
    return res.status(201).json({ id, message: 'Document uploaded' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const reviewDocument = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, feedback } = req.body;
    await pool.query('UPDATE documents SET status = ?, feedback = ? WHERE id = ?', [status, feedback, id]);
    return res.json({ message: 'Document reviewed' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error' });
  }
};
