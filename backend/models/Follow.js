const pool = require('../config');

class Follow {
  static toggleFollow(followerId, followingId) {
    return new Promise((resolve, reject) => {
      if (followerId === followingId) {
        return reject(new Error('Cannot follow yourself'));
      }

      // Check if already following
      pool.query(
        'SELECT * FROM follows WHERE follower_id = $1 AND following_id = $2',
        [followerId, followingId]
      )
        .then(result => {
          if (result.rows.length > 0) {
            // Unfollow
            pool.query(
              'DELETE FROM follows WHERE follower_id = $1 AND following_id = $2',
              [followerId, followingId]
            )
              .then(() => resolve({ following: false }))
              .catch(reject);
          } else {
            // Follow
            pool.query(
              'INSERT INTO follows (follower_id, following_id) VALUES ($1, $2)',
              [followerId, followingId]
            )
              .then(() => resolve({ following: true }))
              .catch(reject);
          }
        })
        .catch(reject);
    });
  }

  static isFollowing(followerId, followingId) {
    return new Promise((resolve, reject) => {
      pool.query(
        'SELECT * FROM follows WHERE follower_id = $1 AND following_id = $2',
        [followerId, followingId]
      )
        .then(result => resolve(result.rows.length > 0))
        .catch(reject);
    });
  }

  static getFollowers(userId) {
    return new Promise((resolve, reject) => {
      const query = `
        SELECT u.* FROM users u
        JOIN follows f ON u.id = f.follower_id
        WHERE f.following_id = $1
      `;
      pool.query(query, [userId])
        .then(result => resolve(result.rows))
        .catch(reject);
    });
  }

  static getFollowing(userId) {
    return new Promise((resolve, reject) => {
      const query = `
        SELECT u.* FROM users u
        JOIN follows f ON u.id = f.following_id
        WHERE f.follower_id = $1
      `;
      pool.query(query, [userId])
        .then(result => resolve(result.rows))
        .catch(reject);
    });
  }

  static getFollowersCount(userId) {
    return new Promise((resolve, reject) => {
      pool.query(
        'SELECT COUNT(*) as count FROM follows WHERE following_id = $1',
        [userId]
      )
        .then(result => resolve(parseInt(result.rows[0].count)))
        .catch(reject);
    });
  }

  static getFollowingCount(userId) {
    return new Promise((resolve, reject) => {
      pool.query(
        'SELECT COUNT(*) as count FROM follows WHERE follower_id = $1',
        [userId]
      )
        .then(result => resolve(parseInt(result.rows[0].count)))
        .catch(reject);
    });
  }
}

module.exports = Follow;
