import { Router } from 'express';
import {
  getStudents,
  getStudentById,
  assignSupervisor,
  startProject,
  submitProjectTopics,
  reviewProjectTopics,
} from '../controllers/student.controller.js';

const router = Router();

router.get('/', getStudents);
router.get('/:id', getStudentById);
router.put('/:id/assign-supervisor', assignSupervisor);
router.post('/:id/start-project', startProject);
router.post('/:id/submit-topics', submitProjectTopics);
router.post('/:id/review-topics', reviewProjectTopics);

export default router;
