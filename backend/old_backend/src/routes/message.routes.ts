import { Router } from 'express';
import { createMessage, getMessagesByChat, getConversationsForUser, markChatAsRead } from '../controllers/message.controller.js';

const router = Router();

router.post('/', createMessage);
router.get('/', getConversationsForUser);
router.get('/chat', getMessagesByChat);
router.put('/read', markChatAsRead);

export default router;
