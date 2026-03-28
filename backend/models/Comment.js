const db = require('../config');

class Comment {
  static create(commentData) {
    return new Promise((resolve, reject) => {
      const { post_id, user_id, content } = commentData;

      db.run(
        'INSERT INTO comments (post_id, user_id, content) VALUES (?, ?, ?)',
        [post_id, user_id, content],
        function(err) {
          if (err) reject(err);
          else {
            Comment.findById(this.lastID).then(resolve).catch(reject);
          }
        }
      );
    });
  }

  static findById(id) {
    return new Promise((resolve, reject) => {
      const query = `
        SELECT c.*, u.username, u.avatar_url,
               (SELECT COUNT(*) FROM likes WHERE comment_id = c.id) as likes_count
        FROM comments c
        JOIN users u ON c.user_id = u.id
        WHERE c.id = ?
      `;
      db.get(query, [id], (err, comment) => {
        if (err) reject(err);
        else resolve(comment);
      });
    });
  }

  static findByPostId(postId) {
    return new Promise((resolve, reject) => {
      const query = `
        SELECT c.*, u.username, u.avatar_url,
               (SELECT COUNT(*) FROM likes WHERE comment_id = c.id) as likes_count
        FROM comments c
        JOIN users u ON c.user_id = u.id
        WHERE c.post_id = ?
        ORDER BY c.created_at ASC
      `;
      db.all(query, [postId], (err, comments) => {
        if (err) reject(err);
        else resolve(comments);
      });
    });
  }

  static delete(id) {
    return new Promise((resolve, reject) => {
      db.run('DELETE FROM comments WHERE id = ?', [id], function(err) {
        if (err) reject(err);
        else resolve({ success: true });
      });
    });
  }
}

module.exports = Comment;
