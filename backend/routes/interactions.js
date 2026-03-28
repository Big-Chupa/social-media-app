const express = require('express');
const router = express.Router();
const Like = require('../models/Like');
const Follow = require('../models/Follow');
const User = require('../models/User');
const { authenticateToken } = require('../middleware/auth');

// Like/Unlike post
router.post('/posts/:postId/like', authenticateToken, async (req, res) => {
  try {
    const result = await Like.togglePostLike(req.user.userId, req.params.postId);
    res.json(result);
  } catch (err) {
    console.error('Toggle like error:', err);
    res.status(500).json({ error: 'Failed to toggle like' });
  }
});

// Like/Unlike comment
router.post('/comments/:commentId/like', authenticateToken, async (req, res) => {
  try {
    const result = await Like.toggleCommentLike(req.user.userId, req.params.commentId);
    res.json(result);
  } catch (err) {
    console.error('Toggle comment like error:', err);
    res.status(500).json({ error: 'Failed to toggle like' });
  }
});

// Follow/Unfollow user
router.post('/users/:userId/follow', authenticateToken, async (req, res) => {
  try {
    if (req.user.userId === parseInt(req.params.userId)) {
      return res.status(400).json({ error: 'Cannot follow yourself' });
    }

    const user = await User.findById(req.params.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const result = await Follow.toggleFollow(req.user.userId, req.params.userId);

    // If this is a new follow (not unfollowing), emit notification
    if (result.following) {
      const currentUser = await User.findById(req.user.userId);
      // Emit follow notification to the followed user
      req.io.emit('follow:notify', {
        followedUserId: parseInt(req.params.userId),
        followerId: currentUser.id,
        followerName: currentUser.username,
        followerAvatar: currentUser.avatar_url
      });
    }

    res.json(result);
  } catch (err) {
    console.error('Toggle follow error:', err);
    res.status(500).json({ error: 'Failed to toggle follow' });
  }
});

module.exports = router;
