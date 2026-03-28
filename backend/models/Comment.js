const pool = require('../config');

class Comment {
  static create(commentData) {
    return new Promise((resolve, reject) => {
      const { post_id, user_id, content } = commentData;

      pool.query(
        'INSERT INTO comments (post_id, user_id, content) VALUES ($1, $2, $3) RETURNING id',
        [post_id, user_id, content]
      )
        .then(result => Comment.findById(result.rows[0].id).then(resolve).catch(reject))
        .catch(reject);
    });
  }

  static findById(id) {
    return new Promise((resolve, reject) => {
      const query = `
        SELECT c.*, u.username, u.avatar_url,
               (SELECT COUNT(*) FROM likes WHERE comment_id = c.id) as likes_count
        FROM comments c
        JOIN users u ON c.user_id = u.id
        WHERE c.id = $1
      `;
      pool.query(query, [id])
        .then(result => resolve(result.rows[0]))
        .catch(reject);
    });
  }

  static findByPostId(postId) {
    return new Promise((resolve, reject) => {
      const query = `
        SELECT c.*, u.username, u.avatar_url,
               (SELECT COUNT(*) FROM likes WHERE comment_id = c.id) as likes_count
        FROM comments c
        JOIN users u ON c.user_id = u.id
        WHERE c.post_id = $1
        ORDER BY c.created_at ASC
      `;
      pool.query(query, [postId])
        .then(result => resolve(result.rows))
        .catch(reject);
    });
  }

  static delete(id) {
    return new Promise((resolve, reject) => {
      pool.query('DELETE FROM comments WHERE id = $1', [id])
        .then(() => resolve({ success: true }))
        .catch(reject);
    });
  }
}

module.exports = Comment;

module.exports = Comment;
