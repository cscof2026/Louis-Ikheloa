import pool from '../config/db.js';
import { v4 as uuidv4 } from 'uuid';
import { sendNotificationEmail } from '../utils/email.js';
import logger from '../utils/logger.js';

export const createMessage = async (req, res) => {
  try {
    const { chatId, senderId, recipientId, senderName, recipientName, senderRole, text } = req.body;
    if (!senderId || !recipientId || !senderName || !recipientName || !text) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const finalChatId = chatId && String(chatId).trim().length > 0 ? String(chatId) : `chat-${uuidv4()}`;
    const id = uuidv4();
    await pool.query(
      'INSERT INTO messages (id, chat_id, sender_id, recipient_id, sender_name, recipient_name, sender_role, text, unread, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())',
      [id, finalChatId, senderId, recipientId, senderName, recipientName, senderRole, text, 1]
    );

    try {
      const [rows] = await pool.query('SELECT email FROM users WHERE id = ?', [recipientId]);
      const recipient = (Array.isArray(rows) && rows.length > 0 ? rows[0] : null) as any;
      const recipientEmail = recipient?.email as string | undefined;
      if (recipientEmail) {
        await sendNotificationEmail(
          recipientEmail,
          `New message from ${senderName}`,
          text.length > 160 ? `${text.slice(0, 157)}...` : text,
          senderName
        );
      } else {
        logger.warn(`No recipient email found for user ${recipientId}`);
      }
    } catch (emailError) {
      logger.error(`Failed sending message notification for recipient ${recipientId}: ${String(emailError)}`);
    }

    return res.status(201).json({
      id,
      chatId: finalChatId,
      senderId,
      recipientId,
      senderName,
      recipientName,
      senderRole,
      text,
      unread: 1,
      createdAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const getMessagesByChat = async (req, res) => {
  try {
    const chatId = String(req.query.chatId ?? '');
    if (!chatId) {
      return res.status(400).json({ message: 'Missing chatId' });
    }

    const [messages] = await pool.query(
      `SELECT id, chat_id AS chatId, sender_id AS senderId, recipient_id AS recipientId,
              sender_name AS senderName, recipient_name AS recipientName, sender_role AS senderRole,
              text, unread, created_at AS createdAt
       FROM messages
       WHERE chat_id = ?
       ORDER BY created_at ASC`,
      [chatId]
    );

    return res.json(messages);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const getConversationsForUser = async (req, res) => {
  try {
    const userId = String(req.query.userId ?? '');
    if (!userId) {
      return res.status(400).json({ message: 'Missing userId' });
    }

    // 1. Fetch latest message for each chat involving this user
    const [messages] = await pool.query(
      `SELECT m.id, m.chat_id, m.sender_id, m.recipient_id, m.sender_name, m.recipient_name, m.sender_role, m.text, m.created_at
       FROM messages m
       INNER JOIN (
         SELECT chat_id, MAX(created_at) as max_created
         FROM messages
         WHERE sender_id = ? OR recipient_id = ?
         GROUP BY chat_id
       ) latest ON m.chat_id = latest.chat_id AND m.created_at = latest.max_created
       ORDER BY m.created_at DESC`,
      [userId, userId]
    );

    const msgsList = Array.isArray(messages) ? messages : [];

    // 2. Fetch unread counts for this user per chat
    const [unreads] = await pool.query(
      `SELECT chat_id, COUNT(*) as unreadCount
       FROM messages
       WHERE recipient_id = ? AND unread = 1
       GROUP BY chat_id`,
      [userId]
    );

    const unreadMap = new Map<string, number>();
    if (Array.isArray(unreads)) {
      unreads.forEach((u: any) => {
        unreadMap.set(u.chat_id, Number(u.unreadCount) || 0);
      });
    }

    const conversations = msgsList.map((m: any) => {
      const isSender = m.sender_id === userId;
      return {
        chatId: m.chat_id,
        partnerId: isSender ? m.recipient_id : m.sender_id,
        partnerName: isSender ? m.recipient_name : m.sender_name,
        partnerRole: isSender ? 'Participant' : (m.sender_role || 'Participant'),
        lastText: m.text,
        lastMessageTime: m.created_at,
        unreadCount: unreadMap.get(m.chat_id) || 0,
      };
    });

    return res.json(conversations);
  } catch (error) {
    console.error('Error in getConversationsForUser:', error);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const markChatAsRead = async (req, res) => {
  try {
    const { chatId, userId } = req.body;
    if (!chatId || !userId) {
      return res.status(400).json({ message: 'Missing chatId or userId' });
    }

    await pool.query(
      'UPDATE messages SET unread = 0 WHERE chat_id = ? AND recipient_id = ?',
      [chatId, userId]
    );

    return res.json({ message: 'Messages marked as read' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error' });
  }
};

