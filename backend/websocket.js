const jwt = require('jsonwebtoken');
const Message = require('./models/Message');

const JWT_SECRET = 'your-secret-key-change-this-in-production';

function initializeSocket(io) {
  // Track connected users
  const userSockets = new Map();

  io.on('connection', (socket) => {
    console.log('New socket connection:', socket.id);

    // Authenticate socket connection with JWT token
    const token = socket.handshake.auth.token;
    if (!token) {
      console.log('Socket connection rejected - no token');
      socket.disconnect();
      return;
    }

    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      const userId = decoded.userId;
      socket.userId = userId;

      // Store socket for this user
      if (!userSockets.has(userId)) {
        userSockets.set(userId, []);
      }
      userSockets.get(userId).push(socket.id);

      console.log(`User ${userId} connected with socket ${socket.id}`);
      socket.emit('connected', { userId });

      // Handle message sending
      socket.on('message:send', async (data) => {
        try {
          const { recipientId, content } = data;

          // Validate recipient
          if (!recipientId || !content) {
            socket.emit('error', { error: 'Missing recipientId or content' });
            return;
          }

          // Create message in database
          const message = await Message.create(userId, recipientId, content);

          // Emit to sender
          socket.emit('message:sent', message);

          // Broadcast to recipient if online
          const recipientSockets = userSockets.get(recipientId);
          if (recipientSockets && recipientSockets.length > 0) {
            io.to(recipientSockets[0]).emit('message:received', message);
          }

          console.log(`Message from ${userId} to ${recipientId}:`, content);
        } catch (err) {
          console.error('Error sending message:', err);
          socket.emit('error', { error: 'Failed to send message' });
        }
      });

      // Handle message read status
      socket.on('message:read', async (data) => {
        try {
          const { messageId } = data;
          await Message.markAsRead(messageId, userId);

          // Notify sender that message was read
          const message = await Message.findById(messageId);
          if (message) {
            const senderSockets = userSockets.get(message.sender_id);
            if (senderSockets && senderSockets.length > 0) {
              io.to(senderSockets[0]).emit('message:read', { messageId, read_at: message.read_at });
            }
          }
        } catch (err) {
          console.error('Error marking message as read:', err);
        }
      });

      // Handle follow notifications (received from server)
      socket.on('follow:notify', (data) => {
        // Forward follow notification to the followed user
        const { followedUserId, followerId, followerName, followerAvatar } = data;
        const followedSockets = userSockets.get(followedUserId);
        if (followedSockets && followedSockets.length > 0) {
          io.to(followedSockets[0]).emit('notification:follow', {
            followerId,
            followerName,
            followerAvatar
          });
        }
      });

      // Handle disconnect
      socket.on('disconnect', () => {
        const userSocketList = userSockets.get(userId);
        if (userSocketList) {
          const index = userSocketList.indexOf(socket.id);
          if (index > -1) {
            userSocketList.splice(index, 1);
          }
          if (userSocketList.length === 0) {
            userSockets.delete(userId);
          }
        }
        console.log(`User ${userId} disconnected from socket ${socket.id}`);
      });

    } catch (err) {
      console.log('Socket authentication failed:', err.message);
      socket.disconnect();
    }
  });
}

module.exports = { initializeSocket };
