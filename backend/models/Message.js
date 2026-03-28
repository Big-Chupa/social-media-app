const pool = require('../config');

class Message {
  static create(senderId, recipientId, content) {
    return new Promise((resolve, reject) => {
      pool.query(
        'INSERT INTO messages (sender_id, recipient_id, content) VALUES ($1, $2, $3) RETURNING id',
        [senderId, recipientId, content]
      )
        .then(result => Message.findById(result.rows[0].id).then(resolve).catch(reject))
        .catch(reject);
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
        WHERE m.id = $1
      `;
      pool.query(query, [id])
        .then(result => resolve(result.rows[0]))
        .catch(reject);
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
        WHERE (m.sender_id = $1 AND m.recipient_id = $2)
           OR (m.sender_id = $3 AND m.recipient_id = $4)
        ORDER BY m.created_at DESC
        LIMIT $5 OFFSET $6
      `;
      pool.query(query, [userId1, userId2, userId2, userId1, limit, offset])
        .then(result => {
          // Reverse so oldest first
          resolve(result.rows.reverse());
        })
        .catch(reject);
    });
  }

  static findConversations(userId) {
    return new Promise((resolve, reject) => {
      const query = `
        SELECT
          CASE
            WHEN m.sender_id = $1 THEN m.recipient_id
            ELSE m.sender_id
          END as other_user_id,
          u.username, u.avatar_url,
          m.id, m.content, m.created_at, m.read_at,
          (SELECT COUNT(*) FROM messages WHERE
            ((sender_id = $2 AND recipient_id = other_user_id) OR
             (sender_id = other_user_id AND recipient_id = $3))
            AND recipient_id = $4 AND read_at IS NULL) as unread_count
        FROM messages m
        JOIN users u ON (CASE
          WHEN m.sender_id = $5 THEN m.recipient_id
          ELSE m.sender_id
        END) = u.id
        WHERE m.sender_id = $6 OR m.recipient_id = $7
        GROUP BY other_user_id, u.username, u.avatar_url, m.id, m.content, m.created_at, m.read_at
        ORDER BY m.created_at DESC
      `;
      pool.query(query, [userId, userId, userId, userId, userId, userId, userId])
        .then(result => resolve(result.rows))
        .catch(reject);
    });
  }

  static markAsRead(messageId, recipientId) {
    return new Promise((resolve, reject) => {
      pool.query(
        'UPDATE messages SET read_at = CURRENT_TIMESTAMP WHERE id = $1 AND recipient_id = $2 RETURNING id',
        [messageId, recipientId]
      )
        .then(() => Message.findById(messageId).then(resolve).catch(reject))
        .catch(reject);
    });
  }

  static getUnreadCount(userId) {
    return new Promise((resolve, reject) => {
      pool.query(
        'SELECT COUNT(*) as count FROM messages WHERE recipient_id = $1 AND read_at IS NULL',
        [userId]
      )
        .then(result => resolve(parseInt(result.rows[0].count)))
        .catch(reject);
    });
  }

  static getUnreadCountWithUser(userId, otherUserId) {
    return new Promise((resolve, reject) => {
      pool.query(
        `SELECT COUNT(*) as count FROM messages
         WHERE recipient_id = $1 AND sender_id = $2 AND read_at IS NULL`,
        [userId, otherUserId]
      )
        .then(result => resolve(parseInt(result.rows[0].count)))
        .catch(reject);
    });
  }
}

module.exports = Message;

module.exports = Message;
