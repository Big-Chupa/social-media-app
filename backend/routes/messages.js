const express = require('express');
const router = express.Router();
const Message = require('../models/Message');
const User = require('../models/User');
const { authenticateToken } = require('../middleware/auth');

// Send message
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { recipientId, content } = req.body;
    const senderId = req.user.userId;

    if (!recipientId || !content) {
      return res.status(400).json({ error: 'recipientId and content are required' });
    }

    // Verify recipient exists
    const recipient = await User.findById(recipientId);
    if (!recipient) {
      return res.status(404).json({ error: 'Recipient not found' });
    }

    const message = await Message.create(senderId, recipientId, content);
    res.status(201).json(message);
  } catch (err) {
    console.error('Send message error:', err);
    res.status(500).json({ error: 'Failed to send message' });
  }
});

// Get conversation between two users
router.get('/:otherUserId', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.userId;
    const otherUserId = parseInt(req.params.otherUserId);
    const limit = parseInt(req.query.limit) || 50;
    const offset = parseInt(req.query.offset) || 0;

    // Verify other user exists (can be same user for self-messaging)
    const otherUser = await User.findById(otherUserId);
    if (!otherUser) {
      return res.status(404).json({ error: 'User not found' });
    }

    const messages = await Message.findConversation(userId, otherUserId, limit, offset);

    // Mark all received messages as read
    for (const message of messages) {
      if (message.recipient_id === userId && !message.read_at) {
        await Message.markAsRead(message.id, userId);
      }
    }

    res.json({
      otherUser: {
        id: otherUser.id,
        username: otherUser.username,
        avatar_url: otherUser.avatar_url
      },
      messages
    });
  } catch (err) {
    console.error('Get conversation error:', err);
    res.status(500).json({ error: 'Failed to get conversation' });
  }
});

// Get all conversations
router.get('/', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.userId;
    const conversations = await Message.findConversations(userId);
    res.json(conversations);
  } catch (err) {
    console.error('Get conversations error:', err);
    res.status(500).json({ error: 'Failed to get conversations' });
  }
});

// Get unread count
router.get('/unread/total', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.userId;
    const unreadCount = await Message.getUnreadCount(userId);
    res.json({ unreadCount });
  } catch (err) {
    console.error('Get unread count error:', err);
    res.status(500).json({ error: 'Failed to get unread count' });
  }
});

// Mark message as read
router.put('/:messageId/read', authenticateToken, async (req, res) => {
  try {
    const messageId = parseInt(req.params.messageId);
    const userId = req.user.userId;

    const message = await Message.markAsRead(messageId, userId);
    res.json(message);
  } catch (err) {
    console.error('Mark as read error:', err);
    res.status(500).json({ error: 'Failed to mark as read' });
  }
});

module.exports = router;
