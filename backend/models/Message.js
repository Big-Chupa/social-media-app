const db = require('../config');

class Message {
  static create(senderId, recipientId, content) {
    return new Promise((resolve, reject) => {
      db.run(
        'INSERT INTO messages (sender_id, recipient_id, content) VALUES (?, ?, ?)',
        [senderId, recipientId, content],
        function(err) {
          if (err) reject(err);
          else {
            Message.findById(this.lastID).then(resolve).catch(reject);
          }
        }
      );
    });
  }

  static findById(id) {
    return new Promise((resolve, reject) => {
      const query = `
        SELECT m.*,
               u1.username as sender_username, u1.avatar_url as sender_avatar,
               u2.username as recipient_username, u2.avatar_url as recipient_avatar
        FROM messages m
        JOIN users u1 ON m.sender_id = u1.id
        JOIN users u2 ON m.recipient_id = u2.id
        WHERE m.id = ?
      `;
      db.get(query, [id], (err, message) => {
        if (err) reject(err);
        else resolve(message);
      });
    });
  }

  static findConversation(userId1, userId2, limit = 50, offset = 0) {
    return new Promise((resolve, reject) => {
      const query = `
        SELECT m.*,
               u1.username as sender_username, u1.avatar_url as sender_avatar,
               u2.username as recipient_username, u2.avatar_url as recipient_avatar
        FROM messages m
        JOIN users u1 ON m.sender_id = u1.id
        JOIN users u2 ON m.recipient_id = u2.id
        WHERE (m.sender_id = ? AND m.recipient_id = ?)
           OR (m.sender_id = ? AND m.recipient_id = ?)
        ORDER BY m.created_at DESC
        LIMIT ? OFFSET ?
      `;
      db.all(query, [userId1, userId2, userId2, userId1, limit, offset], (err, messages) => {
        if (err) reject(err);
        else resolve(messages.reverse()); // Reverse so oldest first
      });
    });
  }

  static findConversations(userId) {
    return new Promise((resolve, reject) => {
      const query = `
        SELECT
          CASE
            WHEN m.sender_id = ? THEN m.recipient_id
            ELSE m.sender_id
          END as other_user_id,
          u.username, u.avatar_url,
          m.id, m.content, m.created_at, m.read_at,
          (SELECT COUNT(*) FROM messages WHERE
            ((sender_id = ? AND recipient_id = other_user_id) OR
             (sender_id = other_user_id AND recipient_id = ?))
            AND recipient_id = ? AND read_at IS NULL) as unread_count
        FROM messages m
        JOIN users u ON (CASE
          WHEN m.sender_id = ? THEN m.recipient_id
          ELSE m.sender_id
        END) = u.id
        WHERE m.sender_id = ? OR m.recipient_id = ?
        GROUP BY other_user_id
        ORDER BY m.created_at DESC
      `;
      db.all(query, [userId, userId, userId, userId, userId, userId, userId], (err, conversations) => {
        if (err) reject(err);
        else resolve(conversations);
      });
    });
  }

  static markAsRead(messageId, recipientId) {
    return new Promise((resolve, reject) => {
      db.run(
        'UPDATE messages SET read_at = CURRENT_TIMESTAMP WHERE id = ? AND recipient_id = ?',
        [messageId, recipientId],
        function(err) {
          if (err) reject(err);
          else {
            Message.findById(messageId).then(resolve).catch(reject);
          }
        }
      );
    });
  }

  static getUnreadCount(userId) {
    return new Promise((resolve, reject) => {
      db.get(
        'SELECT COUNT(*) as count FROM messages WHERE recipient_id = ? AND read_at IS NULL',
        [userId],
        (err, result) => {
          if (err) reject(err);
          else resolve(result.count);
        }
      );
    });
  }

  static getUnreadCountWithUser(userId, otherUserId) {
    return new Promise((resolve, reject) => {
      db.get(
        `SELECT COUNT(*) as count FROM messages
         WHERE recipient_id = ? AND sender_id = ? AND read_at IS NULL`,
        [userId, otherUserId],
        (err, result) => {
          if (err) reject(err);
          else resolve(result.count);
        }
      );
    });
  }
}

module.exports = Message;
