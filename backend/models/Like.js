const db = require('../config');

class Like {
  static togglePostLike(userId, postId) {
    return new Promise((resolve, reject) => {
      // Check if already liked
      db.get(
        'SELECT * FROM likes WHERE user_id = ? AND post_id = ? AND comment_id IS NULL',
        [userId, postId],
        (err, like) => {
          if (err) {
            reject(err);
          } else if (like) {
            // Unlike
            db.run(
              'DELETE FROM likes WHERE user_id = ? AND post_id = ? AND comment_id IS NULL',
              [userId, postId],
              function(err) {
                if (err) reject(err);
                else resolve({ liked: false });
              }
            );
          } else {
            // Like
            db.run(
              'INSERT INTO likes (user_id, post_id) VALUES (?, ?)',
              [userId, postId],
              function(err) {
                if (err) reject(err);
                else resolve({ liked: true });
              }
            );
          }
        }
      );
    });
  }

  static toggleCommentLike(userId, commentId) {
    return new Promise((resolve, reject) => {
      // Check if already liked
      db.get(
        'SELECT * FROM likes WHERE user_id = ? AND comment_id = ?',
        [userId, commentId],
        (err, like) => {
          if (err) {
            reject(err);
          } else if (like) {
            // Unlike
            db.run(
              'DELETE FROM likes WHERE user_id = ? AND comment_id = ?',
              [userId, commentId],
              function(err) {
                if (err) reject(err);
                else resolve({ liked: false });
              }
            );
          } else {
            // Like
            db.run(
              'INSERT INTO likes (user_id, comment_id) VALUES (?, ?)',
              [userId, commentId],
              function(err) {
                if (err) reject(err);
                else resolve({ liked: true });
              }
            );
          }
        }
      );
    });
  }

  static isPostLikedBy(userId, postId) {
    return new Promise((resolve, reject) => {
      db.get(
        'SELECT * FROM likes WHERE user_id = ? AND post_id = ? AND comment_id IS NULL',
        [userId, postId],
        (err, like) => {
          if (err) reject(err);
          else resolve(!!like);
        }
      );
    });
  }

  static isCommentLikedBy(userId, commentId) {
    return new Promise((resolve, reject) => {
      db.get(
        'SELECT * FROM likes WHERE user_id = ? AND comment_id = ?',
        [userId, commentId],
        (err, like) => {
          if (err) reject(err);
          else resolve(!!like);
        }
      );
    });
  }
}

module.exports = Like;
