const db = require('../config');

class Post {
  static create(postData) {
    return new Promise((resolve, reject) => {
      const { user_id, content, image_url } = postData;

      db.run(
        'INSERT INTO posts (user_id, content, image_url) VALUES (?, ?, ?)',
        [user_id, content, image_url],
        function(err) {
          if (err) reject(err);
          else {
            Post.findById(this.lastID).then(resolve).catch(reject);
          }
        }
      );
    });
  }

  static findById(id) {
    return new Promise((resolve, reject) => {
      const query = `
        SELECT p.*, u.username, u.avatar_url,
               (SELECT COUNT(*) FROM likes WHERE post_id = p.id) as likes_count,
               (SELECT COUNT(*) FROM comments WHERE post_id = p.id) as comments_count
        FROM posts p
        JOIN users u ON p.user_id = u.id
        WHERE p.id = ?
      `;
      db.get(query, [id], (err, post) => {
        if (err) reject(err);
        else resolve(post);
      });
    });
  }

  static findByUserId(userId, limit = 20, offset = 0) {
    return new Promise((resolve, reject) => {
      const query = `
        SELECT p.*, u.username, u.avatar_url,
               (SELECT COUNT(*) FROM likes WHERE post_id = p.id) as likes_count,
               (SELECT COUNT(*) FROM comments WHERE post_id = p.id) as comments_count
        FROM posts p
        JOIN users u ON p.user_id = u.id
        WHERE p.user_id = ?
        ORDER BY p.created_at DESC
        LIMIT ? OFFSET ?
      `;
      db.all(query, [userId, limit, offset], (err, posts) => {
        if (err) reject(err);
        else resolve(posts);
      });
    });
  }

  static getAllPosts(limit = 20, offset = 0) {
    return new Promise((resolve, reject) => {
      const query = `
        SELECT p.*, u.username, u.avatar_url,
               (SELECT COUNT(*) FROM likes WHERE post_id = p.id) as likes_count,
               (SELECT COUNT(*) FROM comments WHERE post_id = p.id) as comments_count
        FROM posts p
        JOIN users u ON p.user_id = u.id
        ORDER BY p.created_at DESC
        LIMIT ? OFFSET ?
      `;
      db.all(query, [limit, offset], (err, posts) => {
        if (err) reject(err);
        else resolve(posts);
      });
    });
  }

  static update(id, postData) {
    return new Promise((resolve, reject) => {
      const { content, image_url } = postData;
      db.run(
        'UPDATE posts SET content = ?, image_url = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
        [content, image_url, id],
        function(err) {
          if (err) reject(err);
          else {
            Post.findById(id).then(resolve).catch(reject);
          }
        }
      );
    });
  }

  static delete(id) {
    return new Promise((resolve, reject) => {
      db.run('DELETE FROM posts WHERE id = ?', [id], function(err) {
        if (err) reject(err);
        else resolve({ success: true });
      });
    });
  }
}

module.exports = Post;
