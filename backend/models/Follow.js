const db = require('../config');

class Follow {
  static toggleFollow(followerId, followingId) {
    return new Promise((resolve, reject) => {
      if (followerId === followingId) {
        return reject(new Error('Cannot follow yourself'));
      }

      // Check if already following
      db.get(
        'SELECT * FROM follows WHERE follower_id = ? AND following_id = ?',
        [followerId, followingId],
        (err, follow) => {
          if (err) {
            reject(err);
          } else if (follow) {
            // Unfollow
            db.run(
              'DELETE FROM follows WHERE follower_id = ? AND following_id = ?',
              [followerId, followingId],
              function(err) {
                if (err) reject(err);
                else resolve({ following: false });
              }
            );
          } else {
            // Follow
            db.run(
              'INSERT INTO follows (follower_id, following_id) VALUES (?, ?)',
              [followerId, followingId],
              function(err) {
                if (err) reject(err);
                else resolve({ following: true });
              }
            );
          }
        }
      );
    });
  }

  static isFollowing(followerId, followingId) {
    return new Promise((resolve, reject) => {
      db.get(
        'SELECT * FROM follows WHERE follower_id = ? AND following_id = ?',
        [followerId, followingId],
        (err, follow) => {
          if (err) reject(err);
          else resolve(!!follow);
        }
      );
    });
  }

  static getFollowers(userId) {
    return new Promise((resolve, reject) => {
      const query = `
        SELECT u.* FROM users u
        JOIN follows f ON u.id = f.follower_id
        WHERE f.following_id = ?
      `;
      db.all(query, [userId], (err, followers) => {
        if (err) reject(err);
        else resolve(followers);
      });
    });
  }

  static getFollowing(userId) {
    return new Promise((resolve, reject) => {
      const query = `
        SELECT u.* FROM users u
        JOIN follows f ON u.id = f.following_id
        WHERE f.follower_id = ?
      `;
      db.all(query, [userId], (err, following) => {
        if (err) reject(err);
        else resolve(following);
      });
    });
  }

  static getFollowersCount(userId) {
    return new Promise((resolve, reject) => {
      db.get(
        'SELECT COUNT(*) as count FROM follows WHERE following_id = ?',
        [userId],
        (err, result) => {
          if (err) reject(err);
          else resolve(result.count);
        }
      );
    });
  }

  static getFollowingCount(userId) {
    return new Promise((resolve, reject) => {
      db.get(
        'SELECT COUNT(*) as count FROM follows WHERE follower_id = ?',
        [userId],
        (err, result) => {
          if (err) reject(err);
          else resolve(result.count);
        }
      );
    });
  }
}

module.exports = Follow;
