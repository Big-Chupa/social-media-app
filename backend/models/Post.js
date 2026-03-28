const pool = require('../config');

class Post {
  static create(postData) {
    return new Promise((resolve, reject) => {
      const { user_id, content, image_url } = postData;

      pool.query(
        'INSERT INTO posts (user_id, content, image_url) VALUES ($1, $2, $3) RETURNING id',
        [user_id, content, image_url]
      )
        .then(result => Post.findById(result.rows[0].id).then(resolve).catch(reject))
        .catch(reject);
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
        WHERE p.id = $1
      `;
      pool.query(query, [id])
        .then(result => resolve(result.rows[0]))
        .catch(reject);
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
        WHERE p.user_id = $1
        ORDER BY p.created_at DESC
        LIMIT $2 OFFSET $3
      `;
      pool.query(query, [userId, limit, offset])
        .then(result => resolve(result.rows))
        .catch(reject);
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
        LIMIT $1 OFFSET $2
      `;
      pool.query(query, [limit, offset])
        .then(result => resolve(result.rows))
        .catch(reject);
    });
  }

  static update(id, postData) {
    return new Promise((resolve, reject) => {
      const { content, image_url } = postData;
      pool.query(
        'UPDATE posts SET content = $1, image_url = $2, updated_at = CURRENT_TIMESTAMP WHERE id = $3 RETURNING id',
        [content, image_url, id]
      )
        .then(() => Post.findById(id).then(resolve).catch(reject))
        .catch(reject);
    });
  }

  static delete(id) {
    return new Promise((resolve, reject) => {
      pool.query('DELETE FROM posts WHERE id = $1', [id])
        .then(() => resolve({ success: true }))
        .catch(reject);
    });
  }
}

module.exports = Post;

module.exports = Post;
