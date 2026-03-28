const pool = require('../config');

class Like {
  static togglePostLike(userId, postId) {
    return new Promise((resolve, reject) => {
      // Check if already liked
      pool.query(
        'SELECT * FROM likes WHERE user_id = $1 AND post_id = $2 AND comment_id IS NULL',
        [userId, postId]
      )
        .then(result => {
          if (result.rows.length > 0) {
            // Unlike
            pool.query(
              'DELETE FROM likes WHERE user_id = $1 AND post_id = $2 AND comment_id IS NULL',
              [userId, postId]
            )
              .then(() => resolve({ liked: false }))
              .catch(reject);
          } else {
            // Like
            pool.query(
              'INSERT INTO likes (user_id, post_id) VALUES ($1, $2)',
              [userId, postId]
            )
              .then(() => resolve({ liked: true }))
              .catch(reject);
          }
        })
        .catch(reject);
    });
  }

  static toggleCommentLike(userId, commentId) {
    return new Promise((resolve, reject) => {
      // Check if already liked
      pool.query(
        'SELECT * FROM likes WHERE user_id = $1 AND comment_id = $2',
        [userId, commentId]
      )
        .then(result => {
          if (result.rows.length > 0) {
            // Unlike
            pool.query(
              'DELETE FROM likes WHERE user_id = $1 AND comment_id = $2',
              [userId, commentId]
            )
              .then(() => resolve({ liked: false }))
              .catch(reject);
          } else {
            // Like
            pool.query(
              'INSERT INTO likes (user_id, comment_id) VALUES ($1, $2)',
              [userId, commentId]
            )
              .then(() => resolve({ liked: true }))
              .catch(reject);
          }
        })
        .catch(reject);
    });
  }

  static isPostLikedBy(userId, postId) {
    return new Promise((resolve, reject) => {
      pool.query(
        'SELECT * FROM likes WHERE user_id = $1 AND post_id = $2 AND comment_id IS NULL',
        [userId, postId]
      )
        .then(result => resolve(result.rows.length > 0))
        .catch(reject);
    });
  }

  static isCommentLikedBy(userId, commentId) {
    return new Promise((resolve, reject) => {
      pool.query(
        'SELECT * FROM likes WHERE user_id = $1 AND comment_id = $2',
        [userId, commentId]
      )
        .then(result => resolve(result.rows.length > 0))
        .catch(reject);
    });
  }
}

module.exports = Like;

module.exports = Like;
