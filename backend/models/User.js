const db = require('../config');
const bcrypt = require('bcryptjs');

class User {
  static create(userData) {
    return new Promise((resolve, reject) => {
      const { username, email, password } = userData;

      bcrypt.hash(password, 10, (err, hashedPassword) => {
        if (err) reject(err);

        db.run(
          'INSERT INTO users (username, email, password) VALUES (?, ?, ?)',
          [username, email, hashedPassword],
          function(err) {
            if (err) reject(err);
            else {
              db.get('SELECT * FROM users WHERE id = ?', [this.lastID], (err, user) => {
                if (err) reject(err);
                else resolve(user);
              });
            }
          }
        );
      });
    });
  }

  static findById(id) {
    return new Promise((resolve, reject) => {
      db.get('SELECT * FROM users WHERE id = ?', [id], (err, user) => {
        if (err) reject(err);
        else resolve(user);
      });
    });
  }

  static findByUsername(username) {
    return new Promise((resolve, reject) => {
      db.get('SELECT * FROM users WHERE username = ?', [username], (err, user) => {
        if (err) reject(err);
        else resolve(user);
      });
    });
  }

  static findByEmail(email) {
    return new Promise((resolve, reject) => {
      db.get('SELECT * FROM users WHERE email = ?', [email], (err, user) => {
        if (err) reject(err);
        else resolve(user);
      });
    });
  }

  static update(id, userData) {
    return new Promise((resolve, reject) => {
      const { bio, avatar_url } = userData;
      db.run(
        'UPDATE users SET bio = ?, avatar_url = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
        [bio, avatar_url, id],
        function(err) {
          if (err) reject(err);
          else {
            db.get('SELECT * FROM users WHERE id = ?', [id], (err, user) => {
              if (err) reject(err);
              else resolve(user);
            });
          }
        }
      );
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
