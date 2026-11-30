import { Router } from 'express';
import {
  getNotifications,
  createNotification,
  markNotificationRead,
  deleteNotification,
} from '../controllers/notification.controller.js';

const router = Router();

router.get('/', getNotifications);
router.post('/', createNotification);
router.put('/read', markNotificationRead);
router.delete('/:id', deleteNotification);

export default router;
