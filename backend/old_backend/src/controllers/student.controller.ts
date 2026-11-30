import pool from '../config/db.js';

export const getStudents = async (req, res) => {
  try {
    const [students] = await pool.query(
      `SELECT u.id, u.name, u.email, u.phone, u.student_id AS studentId, u.role, u.status, u.department,
              s.student_type AS type, s.level, s.project_title AS projectTitle, s.supervisor_id AS supervisorId,
              s.project_status AS projectStatus, s.topic_1 AS topic1, s.topic_2 AS topic2, s.topic_3 AS topic3,
              sup.name AS supervisorName
       FROM users u
       LEFT JOIN students s ON u.id = s.user_id
       LEFT JOIN users sup ON s.supervisor_id = sup.id
       WHERE u.role = 'student'`
    );

    return res.json(students);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const getStudentById = async (req, res) => {
  try {
    const { id } = req.params;
    const [students] = await pool.query(
      `SELECT u.id, u.name, u.email, u.phone, u.student_id AS studentId, u.role, u.status, u.department,
              s.student_type AS type, s.level, s.project_title AS projectTitle, s.supervisor_id AS supervisorId,
              s.project_status AS projectStatus, s.topic_1 AS topic1, s.topic_2 AS topic2, s.topic_3 AS topic3,
              sup.name AS supervisorName
       FROM users u
       LEFT JOIN students s ON u.id = s.user_id
       LEFT JOIN users sup ON s.supervisor_id = sup.id
       WHERE u.id = ? AND u.role = 'student'`,
      [id]
    );

    const student = Array.isArray(students) ? students[0] : null;
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    return res.json(student);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const assignSupervisor = async (req, res) => {
  try {
    const { id } = req.params;
    const { supervisorId } = req.body;

    await pool.query('UPDATE students SET supervisor_id = ? WHERE user_id = ?', [supervisorId, id]);
    return res.json({ message: 'Supervisor assigned' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const startProject = async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query(
      `UPDATE students SET project_status = 'awaiting_topics' WHERE user_id = ?`,
      [id]
    );
    return res.json({ message: 'Project started; awaiting topics from student' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const submitProjectTopics = async (req, res) => {
  try {
    const { id } = req.params;
    const topic1 = String(req.body?.topic1 ?? '').trim();
    const topic2 = String(req.body?.topic2 ?? '').trim();
    const topic3 = String(req.body?.topic3 ?? '').trim();
    if (!topic1 || !topic2 || !topic3) {
      return res.status(400).json({ message: 'Three topics are required' });
    }

    const [result] = await pool.query(
      `UPDATE students s
       INNER JOIN users u ON u.id = s.user_id
       SET s.project_status = 'topics_submitted', s.topic_1 = ?, s.topic_2 = ?, s.topic_3 = ?
       WHERE s.user_id = ? OR u.student_id = ?`,
      [topic1, topic2, topic3, id, id]
    );
    if (!('affectedRows' in result) || result.affectedRows === 0) {
      return res.status(404).json({ message: 'Student record not found' });
    }
    return res.json({ message: 'Topics submitted successfully for supervisor approval' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const reviewProjectTopics = async (req, res) => {
  try {
    const { id } = req.params;
    const { action, selectedTopic } = req.body; // action: 'approve' | 'reject'

    if (action === 'approve') {
      const title = String(selectedTopic ?? '').trim();
      if (!title) {
        return res.status(400).json({ message: 'A topic must be selected for approval' });
      }
      const [result] = await pool.query(
        `UPDATE students s
         INNER JOIN users u ON u.id = s.user_id
         SET s.project_status = 'approved', s.project_title = ?
         WHERE s.user_id = ? OR u.student_id = ?`,
        [title, id, id]
      );
      if (!('affectedRows' in result) || result.affectedRows === 0) {
        return res.status(404).json({ message: 'Student record not found' });
      }
      return res.json({ message: `Approved project topic: ${title}` });
    } else {
      const [result] = await pool.query(
        `UPDATE students s
         INNER JOIN users u ON u.id = s.user_id
         SET s.project_status = 'awaiting_topics', s.topic_1 = NULL, s.topic_2 = NULL, s.topic_3 = NULL
         WHERE s.user_id = ? OR u.student_id = ?`,
        [id, id]
      );
      if (!('affectedRows' in result) || result.affectedRows === 0) {
        return res.status(404).json({ message: 'Student record not found' });
      }
      return res.json({ message: 'Topics rejected; requested student to submit new set of 3 topics' });
    }
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error' });
  }
};
