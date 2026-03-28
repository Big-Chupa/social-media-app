const pool = require('../config');
const bcrypt = require('bcryptjs');

class User {
  static create(userData) {
    return new Promise((resolve, reject) => {
      const { username, email, password } = userData;

      bcrypt.hash(password, 10, async (err, hashedPassword) => {
        if (err) {
          reject(err);
          return;
        }

        try {
          const result = await pool.query(
            'INSERT INTO users (username, email, password) VALUES ($1, $2, $3) RETURNING *',
            [username, email, hashedPassword]
          );
          resolve(result.rows[0]);
        } catch (err) {
          reject(err);
        }
      });
    });
  }

  static findById(id) {
    return new Promise((resolve, reject) => {
      pool.query('SELECT * FROM users WHERE id = $1', [id])
        .then(result => resolve(result.rows[0]))
        .catch(reject);
    });
  }

  static findByUsername(username) {
    return new Promise((resolve, reject) => {
      pool.query('SELECT * FROM users WHERE username = $1', [username])
        .then(result => resolve(result.rows[0]))
        .catch(reject);
    });
  }

  static findByEmail(email) {
    return new Promise((resolve, reject) => {
      pool.query('SELECT * FROM users WHERE email = $1', [email])
        .then(result => resolve(result.rows[0]))
        .catch(reject);
    });
  }

  static update(id, userData) {
    return new Promise((resolve, reject) => {
      const { bio, avatar_url } = userData;
      pool.query(
        'UPDATE users SET bio = $1, avatar_url = $2, updated_at = CURRENT_TIMESTAMP WHERE id = $3 RETURNING *',
        [bio, avatar_url, id]
      )
        .then(result => resolve(result.rows[0]))
        .catch(reject);
    });
  }

  static verifyPassword(plainPassword, hashedPassword) {
    return new Promise((resolve, reject) => {
      bcrypt.compare(plainPassword, hashedPassword, (err, isMatch) => {
        if (err) reject(err);
        else resolve(isMatch);
      });
    });
  }
}

module.exports = User;
