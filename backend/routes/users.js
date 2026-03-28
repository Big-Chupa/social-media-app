const express = require('express');
const router = express.Router();
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const User = require('../models/User');
const Post = require('../models/Post');
const Follow = require('../models/Follow');
const { authenticateToken } = require('../middleware/auth');
const upload = require('../middleware/fileUpload');

// Get user profile
router.get('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const followersCount = await Follow.getFollowersCount(user.id);
    const followingCount = await Follow.getFollowingCount(user.id);
    let isFollowing = false;

    if (req.user) {
      isFollowing = await Follow.isFollowing(req.user.userId, user.id);
    }

    const { password, ...userWithoutPassword } = user;
    res.json({
      ...userWithoutPassword,
      followersCount,
      followingCount,
      isFollowing
    });
  } catch (err) {
    console.error('Get user error:', err);
    res.status(500).json({ error: 'Failed to get user' });
  }
});

// Update user profile
router.put('/:id', authenticateToken, (req, res, next) => {
  upload.single('avatar')(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      console.error('Multer error:', err.code, err.message);
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ error: 'File is too large. Max size is 5MB' });
      }
      return res.status(400).json({ error: 'Upload error: ' + err.message });
    } else if (err) {
      console.error('File upload error:', err.message);
      return res.status(400).json({ error: err.message });
    }
    next();
  });
}, async (req, res) => {
  try {
    if (parseInt(req.params.id) !== req.user.userId) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    const { bio } = req.body;
    let avatar_url = req.body.avatar_url || '';

    // If file was uploaded, use that instead of URL
    if (req.file) {
      console.log('File uploaded:', {
        fieldname: req.file.fieldname,
        filename: req.file.filename,
        size: req.file.size,
        mimetype: req.file.mimetype
      });

      avatar_url = `/uploads/avatars/${req.file.filename}`;

      // Delete old avatar if it's a local file (starts with /uploads)
      const oldUser = await User.findById(req.params.id);
      if (oldUser.avatar_url && oldUser.avatar_url.startsWith('/uploads')) {
        const oldFilePath = path.join(__dirname, '../', oldUser.avatar_url);
        if (fs.existsSync(oldFilePath)) {
          fs.unlinkSync(oldFilePath);
          console.log('Deleted old avatar:', oldFilePath);
        }
      }
    }

    const user = await User.update(req.params.id, { bio, avatar_url });

    console.log('User updated with avatar_url:', avatar_url);

    const { password, ...userWithoutPassword } = user;
    res.json(userWithoutPassword);
  } catch (err) {
    console.error('Update user error:', err);
    res.status(500).json({ error: 'Failed to update user: ' + err.message });
  }
});

// Get user's posts
router.get('/:id/posts', async (req, res) => {
  try {
    const posts = await Post.findByUserId(req.params.id);
    res.json(posts);
  } catch (err) {
    console.error('Get user posts error:', err);
    res.status(500).json({ error: 'Failed to get user posts' });
  }
});

// Get user's followers
router.get('/:id/followers', async (req, res) => {
  try {
    const followers = await Follow.getFollowers(req.params.id);
    res.json(followers);
  } catch (err) {
    console.error('Get followers error:', err);
    res.status(500).json({ error: 'Failed to get followers' });
  }
});

// Get user's following
router.get('/:id/following', async (req, res) => {
  try {
    const following = await Follow.getFollowing(req.params.id);
    res.json(following);
  } catch (err) {
    console.error('Get following error:', err);
    res.status(500).json({ error: 'Failed to get following' });
  }
});

module.exports = router;
