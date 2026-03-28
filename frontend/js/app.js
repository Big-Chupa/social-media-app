// Main app logic

document.addEventListener('DOMContentLoaded', async () => {
  // Check if user is on auth page
  if (document.getElementById('loginForm')) {
    initAuthPage();
  }
  // Check if user is on feed page
  else if (document.getElementById('createPostForm')) {
    await initFeedPage();
    initFollowNotificationListener();
  }
  // Check if user is on profile page
  else if (document.getElementById('editProfileForm')) {
    await initProfilePage();
    initFollowNotificationListener();
  }
  // Check if user is on messages page
  else if (document.getElementById('messagesArea')) {
    await initMessagesPage();
    initFollowNotificationListener();
  }
});

// ===== AUTH PAGE =====
function initAuthPage() {
  if (isLoggedIn()) {
    goToFeed();
    return;
  }

  const loginForm = document.getElementById('loginForm');
  const registerForm = document.getElementById('registerForm');

  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    await handleLogin();
  });

  registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    await handleRegister();
  });

  // Show login form by default
  if (!loginForm.classList.contains('hidden')) {
    loginForm.style.display = 'block';
  }
}

async function handleLogin() {
  const username = document.getElementById('loginUsername').value;
  const password = document.getElementById('loginPassword').value;
  const errorDiv = document.getElementById('loginError');

  try {
    const result = await API.login(username, password);

    if (result.error) {
      errorDiv.textContent = result.error;
      return;
    }

    setAuthToken(result.token);
    setCurrentUser(result.user);
    goToFeed();
  } catch (err) {
    errorDiv.textContent = 'Login failed. Please try again.';
  }
}

async function handleRegister() {
  const username = document.getElementById('registerUsername').value;
  const email = document.getElementById('registerEmail').value;
  const password = document.getElementById('registerPassword').value;
  const confirmPassword = document.getElementById('registerConfirm').value;
  const errorDiv = document.getElementById('registerError');

  try {
    const result = await API.register(username, email, password, confirmPassword);

    if (result.error) {
      errorDiv.textContent = result.error;
      return;
    }

    setAuthToken(result.token);
    setCurrentUser(result.user);
    goToFeed();
  } catch (err) {
    errorDiv.textContent = 'Registration failed. Please try again.';
  }
}

// ===== FEED PAGE =====
async function initFeedPage() {
  if (!isLoggedIn()) {
    window.location.href = '/';
    return;
  }

  const currentUserId = getCurrentUserId();

  try {
    // Fetch fresh user data including avatar
    const user = await API.getUser(currentUserId);
    setCurrentUser(user);

    // Set current user avatar
    const avatarUrl = getAvatarUrl(user.username, user.avatar_url);
    document.getElementById('currentUserAvatar').src = avatarUrl;
  } catch (err) {
    console.error('Failed to load user profile:', err);
  }

  // Set up logout button
  document.getElementById('logoutBtn').addEventListener('click', logout);

  // Set up create post form
  const createPostForm = document.getElementById('createPostForm');
  createPostForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    await handleCreatePost();
  });

  // Load posts
  await loadPosts();

  // Load suggestions
  await loadSuggestions();
}

async function handleCreatePost() {
  const content = document.getElementById('postContent').value;
  const image_url = document.getElementById('postImageUrl').value;
  const errorDiv = document.getElementById('postError');

  try {
    const result = await API.createPost(content, image_url);

    if (result.error) {
      errorDiv.textContent = result.error;
      return;
    }

    document.getElementById('postContent').value = '';
    document.getElementById('postImageUrl').value = '';
    errorDiv.textContent = '';
    await loadPosts();
  } catch (err) {
    errorDiv.textContent = 'Failed to create post.';
  }
}

let currentPage = 1;

async function loadPosts() {
  try {
    const posts = await API.getPosts(currentPage);
    renderPosts(posts);
  } catch (err) {
    console.error('Failed to load posts:', err);
  }
}

function renderPosts(posts) {
  const container = document.getElementById('postsContainer');
  const currentUserId = getCurrentUserId();

  if (!posts || posts.length === 0) {
    container.innerHTML = '<div class="loading">No posts yet. Start following users!</div>';
    return;
  }

  container.innerHTML = posts.map(post => `
    <div class="post">
      <div class="post-header">
        <div class="post-user" onclick="goToProfile(${post.user_id})">
          <img src="${getAvatarUrl(post.username, post.avatar_url)}" class="post-user-avatar" alt="${post.username}">
          <div class="post-user-info">
            <div class="post-username">${post.username}</div>
            <div class="post-timestamp">${formatDate(post.created_at)}</div>
          </div>
        </div>
        ${post.user_id === currentUserId ? `
          <div class="post-menu" onclick="showPostMenu(${post.id}, this)">⋯</div>
        ` : ''}
      </div>

      <div class="post-content">${post.content}</div>
      ${post.image_url ? `<img src="${post.image_url}" class="post-image" alt="Post image">` : ''}

      <div class="post-stats">
        <div class="stat-item">
          <span>${post.likes_count || 0}</span>
          <span>Likes</span>
        </div>
        <div class="stat-item">
          <span>${post.comments_count || 0}</span>
          <span>Comments</span>
        </div>
      </div>

      <div class="post-actions">
        <button class="action-btn" onclick="toggleLike(${post.id})">
          ❤️ Like
        </button>
        <button class="action-btn" onclick="toggleCommentSection(${post.id})">
          💬 Comment
        </button>
      </div>

      <div id="comments-${post.id}" class="comments-section hidden">
        <div class="comment-form">
          <input type="text" placeholder="Write a comment..." id="comment-input-${post.id}">
          <button class="btn btn-primary" onclick="handleAddComment(${post.id})">Post</button>
        </div>
        <div id="comments-list-${post.id}" class="comments-list">
          <div class="loading">Loading comments...</div>
        </div>
      </div>
    </div>
  `).join('');
}

function toggleCommentSection(postId) {
  const section = document.getElementById(`comments-${postId}`);
  section.classList.toggle('hidden');
  if (!section.classList.contains('hidden')) {
    loadComments(postId);
  }
}

async function loadComments(postId) {
  try {
    const post = await API.getPost(postId);
    renderComments(postId, post.comments || []);
  } catch (err) {
    console.error('Failed to load comments:', err);
  }
}

function renderComments(postId, comments) {
  const container = document.getElementById(`comments-list-${postId}`);
  const currentUserId = getCurrentUserId();

  if (!comments || comments.length === 0) {
    container.innerHTML = '<div class="loading">No comments yet.</div>';
    return;
  }

  container.innerHTML = comments.map(comment => `
    <div class="comment">
      <div class="comment-header">
        <div style="display: flex; align-items: center; gap: 8px;">
          <img src="${getAvatarUrl(comment.username, '')}" alt="${comment.username}" style="width: 24px; height: 24px; border-radius: 50%; object-fit: cover;">
          <span class="comment-user">${comment.username}</span>
          <span class="comment-time">${formatDate(comment.created_at)}</span>
        </div>
        ${comment.user_id === currentUserId ? `
          <button class="action-btn" style="padding: 0; font-size: 12px;" onclick="deleteComment(${comment.id})">Delete</button>
        ` : ''}
      </div>
      <div class="comment-content">${comment.content}</div>
    </div>
  `).join('');
}

async function handleAddComment(postId) {
  const input = document.getElementById(`comment-input-${postId}`);
  const content = input.value.trim();

  if (!content) {
    alert('Comment cannot be empty');
    return;
  }

  try {
    await API.addComment(postId, content);
    input.value = '';
    await loadComments(postId);
  } catch (err) {
    alert('Failed to add comment');
  }
}

async function deleteComment(commentId) {
  if (confirm('Delete this comment?')) {
    try {
      await API.deleteComment(commentId);
      location.reload();
    } catch (err) {
      alert('Failed to delete comment');
    }
  }
}

async function toggleLike(postId) {
  try {
    await API.togglePostLike(postId);
    await loadPosts();
  } catch (err) {
    alert('Failed to like post');
  }
}

function showPostMenu(postId, element) {
  const currentUserId = getCurrentUserId();
  if (confirm('Delete this post?')) {
    deletePost(postId);
  }
}

async function deletePost(postId) {
  try {
    await API.deletePost(postId);
    await loadPosts();
  } catch (err) {
    alert('Failed to delete post');
  }
}

async function loadSuggestions() {
  try {
    const posts = await API.getPosts(1);
    const userIds = new Set(posts.map(p => p.user_id));
    const currentUserId = getCurrentUserId();

    const suggestions = Array.from(userIds)
      .filter(id => id !== currentUserId)
      .slice(0, 5);

    renderSuggestions(suggestions);
  } catch (err) {
    console.error('Failed to load suggestions:', err);
  }
}

async function renderSuggestions(userIds) {
  const container = document.getElementById('suggestionsContainer');

  try {
    const users = await Promise.all(userIds.map(id => API.getUser(id)));

    container.innerHTML = users.map(user => `
      <div class="suggestion-item">
        <div class="suggestion-user">
          <img src="${getAvatarUrl(user.username, user.avatar_url)}" alt="${user.username}" style="width: 40px; height: 40px; border-radius: 50%; object-fit: cover;">
          <div class="suggestion-info">
            <div class="suggestion-name">${user.username}</div>
            <div class="suggestion-username">@${user.username}</div>
          </div>
          <button class="btn btn-secondary suggestion-follow-btn" onclick="handleFollowUser(${user.id})">
            Follow
          </button>
        </div>
      </div>
    `).join('');
  } catch (err) {
    container.innerHTML = '<div class="loading">Could not load suggestions</div>';
  }
}

async function handleFollowUser(userId) {
  try {
    await API.toggleFollow(userId);
    await loadSuggestions();
  } catch (err) {
    alert('Failed to follow user');
  }
}

// ===== PROFILE PAGE =====
async function initProfilePage() {
  if (!isLoggedIn()) {
    window.location.href = '/';
    return;
  }

  const queryUserId = getQueryParam('user') || getCurrentUserId();
  const currentUserId = getCurrentUserId();

  // Set up logout button
  document.getElementById('logoutBtn').addEventListener('click', logout);

  // Load and display profile
  await loadProfile(queryUserId, currentUserId);

  // Load user's posts
  await loadUserPosts(queryUserId);

  // Load followers/following
  await loadFollowers(queryUserId);

  // Set up edit profile form (only if it's own profile)
  if (parseInt(queryUserId) === currentUserId) {
    const editForm = document.getElementById('editProfileForm');
    editForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      await handleUpdateProfile();
    });

    // Set up file input for avatar upload
    const fileInput = document.getElementById('avatarFileInput');
    const fileLabel = document.querySelector('.file-input-label');

    fileInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (file) {
        // Show file name
        document.getElementById('fileName').textContent = `Selected: ${file.name}`;

        // Show preview
        const reader = new FileReader();
        reader.onload = (event) => {
          document.getElementById('previewAvatar').src = event.target.result;
        };
        reader.readAsDataURL(file);
      }
    });

    // Make label clickable
    fileLabel.addEventListener('click', () => {
      fileInput.click();
    });
  }

  // Set up modal close buttons
  document.querySelectorAll('.modal-close').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.target.closest('.modal').classList.add('hidden');
    });
  });
}

async function loadProfile(userId, currentUserId) {
  try {
    const user = await API.getUser(userId);

    document.getElementById('profileUsername').textContent = user.username;
    document.getElementById('profileBio').textContent = user.bio || 'No bio';
    document.getElementById('postsCount').textContent = '0'; // Will be updated after loading posts
    document.getElementById('followersCount').textContent = user.followersCount || 0;
    document.getElementById('followingCount').textContent = user.followingCount || 0;

    // Update avatar
    const avatarUrl = getAvatarUrl(user.username, user.avatar_url);
    const profileAvatar = document.querySelector('.profile-avatar');
    profileAvatar.innerHTML = `<img src="${avatarUrl}" alt="${user.username}" style="width: 100%; height: 100%; border-radius: 50%; object-fit: cover;">`;

    // Set up action buttons
    const actionsDiv = document.getElementById('profileActions');
    if (parseInt(userId) === currentUserId) {
      actionsDiv.innerHTML = `
        <button class="btn btn-primary" onclick="openModal('editProfileModal')">Edit Profile</button>
      `;

      // Pre-fill edit form and preview
      document.getElementById('editBio').value = user.bio || '';
      document.getElementById('avatarFileInput').value = '';
      document.getElementById('fileName').textContent = '';
      const previewUrl = getAvatarUrl(user.username, user.avatar_url);
      document.getElementById('previewAvatar').src = previewUrl;
    } else {
      const isFollowing = user.isFollowing;
      actionsDiv.innerHTML = `
        <button class="btn ${isFollowing ? 'btn-secondary' : 'btn-primary'}" onclick="handleFollowUser(${userId})">
          ${isFollowing ? 'Following' : 'Follow'}
        </button>
      `;
    }
  } catch (err) {
    console.error('Failed to load profile:', err);
  }
}

async function loadUserPosts(userId) {
  try {
    const posts = await API.getUserPosts(userId);
    document.getElementById('postsCount').textContent = posts.length;
    renderProfilePosts(posts);
  } catch (err) {
    console.error('Failed to load user posts:', err);
  }
}

function renderProfilePosts(posts) {
  const container = document.getElementById('userPostsContainer');
  const currentUserId = getCurrentUserId();

  if (!posts || posts.length === 0) {
    container.innerHTML = '<div class="loading">This user hasn\'t posted yet.</div>';
    return;
  }

  container.innerHTML = posts.map(post => `
    <div class="post">
      <div class="post-header">
        <div class="post-user">
          <img src="${getAvatarUrl(post.username, post.avatar_url)}" class="post-user-avatar" alt="${post.username}">
          <div class="post-user-info">
            <div class="post-username">${post.username}</div>
            <div class="post-timestamp">${formatDate(post.created_at)}</div>
          </div>
        </div>
        ${post.user_id === currentUserId ? `
          <div class="post-menu" onclick="deletePost(${post.id})">⋯</div>
        ` : ''}
      </div>

      <div class="post-content">${post.content}</div>
      ${post.image_url ? `<img src="${post.image_url}" class="post-image" alt="Post image">` : ''}

      <div class="post-stats">
        <div class="stat-item">
          <span>${post.likes_count || 0}</span>
          <span>Likes</span>
        </div>
        <div class="stat-item">
          <span>${post.comments_count || 0}</span>
          <span>Comments</span>
        </div>
      </div>

      <div class="post-actions">
        <button class="action-btn" onclick="toggleLike(${post.id})">
          ❤️ Like
        </button>
        <button class="action-btn" onclick="toggleCommentSection(${post.id})">
          💬 Comment
        </button>
      </div>

      <div id="comments-${post.id}" class="comments-section hidden">
        <div class="comment-form">
          <input type="text" placeholder="Write a comment..." id="comment-input-${post.id}">
          <button class="btn btn-primary" onclick="handleAddComment(${post.id})">Post</button>
        </div>
        <div id="comments-list-${post.id}" class="comments-list">
          <div class="loading">Loading comments...</div>
        </div>
      </div>
    </div>
  `).join('');
}

async function loadFollowers(userId) {
  try {
    const followers = await API.getUserFollowers(userId);
    renderFollowers(followers);
  } catch (err) {
    console.error('Failed to load followers:', err);
  }
}

function renderFollowers(followers) {
  const container = document.getElementById('followersContainer');

  if (!followers || followers.length === 0) {
    container.innerHTML = '<div class="loading">No followers yet.</div>';
    return;
  }

  container.innerHTML = followers.map(user => `
    <div class="suggestion-item">
      <div class="suggestion-user">
        <img src="${getAvatarUrl(user.username, user.avatar_url)}" alt="${user.username}" style="width: 40px; height: 40px; border-radius: 50%; object-fit: cover;">
        <div class="suggestion-info">
          <div class="suggestion-name" style="cursor: pointer;" onclick="goToProfile(${user.id})">${user.username}</div>
          <div class="suggestion-username">@${user.username}</div>
        </div>
        <button class="btn btn-secondary" style="font-size: 12px; padding: 6px 12px;" onclick="handleQuickMessage(${user.id})">
          💬 Message
        </button>
      </div>
    </div>
  `).join('');
}

async function handleUpdateProfile() {
  const bio = document.getElementById('editBio').value;
  const userId = getCurrentUserId();
  const fileInput = document.getElementById('avatarFileInput');
  const avatarFile = fileInput.files[0];

  try {
    console.log('Updating profile...', { userId, bio, hasFile: !!avatarFile });

    // If file was selected, pass it; otherwise use empty string (keeps existing avatar)
    const result = await API.updateUser(userId, bio, '', avatarFile || null);

    console.log('Update successful:', result);

    // Clear file input
    fileInput.value = '';
    document.getElementById('fileName').textContent = '';

    await loadProfile(userId, userId);
    closeModal('editProfileModal');
    alert('Profile updated successfully!');
  } catch (err) {
    console.error('Profile update failed:', err);
    alert('Failed to update profile: ' + err.message);
  }
}

function generateAndPreviewAvatar() {
  const user = getCurrentUser();
  const newAvatarUrl = generateNewAvatar(user.username);
  // Clear file input when generating avatar
  document.getElementById('avatarFileInput').value = '';
  document.getElementById('fileName').textContent = '';
  document.getElementById('previewAvatar').src = newAvatarUrl;
}

// ===== MESSAGES PAGE =====
let currentConversationUserId = null;

async function initMessagesPage() {
  if (!isLoggedIn()) {
    window.location.href = '/';
    return;
  }

  // Set up logout button
  document.getElementById('logoutBtn').addEventListener('click', logout);

  // Connect WebSocket
  wsClient.connect();
  wsClient.on('message:received', handleMessageReceived);
  wsClient.on('message:sent', handleMessageSent);
  wsClient.on('message:read', handleMessageRead);

  // Load conversations
  await loadConversations();

  // Check if opening specific user from query param
  const userIdParam = getQueryParam('user');
  if (userIdParam) {
    await openConversation(parseInt(userIdParam));
  }

  // Set up message form
  const messageForm = document.getElementById('messageForm');
  messageForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    await handleSendMessage();
  });

  // Update unread badge when page loads
  await updateUnreadBadge();
}

async function loadConversations() {
  try {
    const conversations = await API.getConversations();
    renderConversationsList(conversations);
  } catch (err) {
    console.error('Failed to load conversations:', err);
    document.getElementById('conversationsList').innerHTML = '<div class="loading">Failed to load conversations</div>';
  }
}

function renderConversationsList(conversations) {
  const container = document.getElementById('conversationsList');

  if (!conversations || conversations.length === 0) {
    container.innerHTML = '<div class="loading">No conversations yet. Start messaging someone!</div>';
    return;
  }

  container.innerHTML = conversations.map(conv => `
    <div class="conversation-item ${conv.unread_count > 0 ? 'unread' : ''}" onclick="openConversation(${conv.other_user.id})">
      <img src="${getAvatarUrl(conv.other_user.username, conv.other_user.avatar_url)}" alt="${conv.other_user.username}" class="conversation-avatar">
      <div class="conversation-preview">
        <div class="conversation-name">${conv.other_user.username}</div>
        <div class="conversation-last-message">${conv.last_message || 'No messages yet'}</div>
      </div>
      ${conv.unread_count > 0 ? `<span class="conversation-unread-badge">${conv.unread_count}</span>` : ''}
    </div>
  `).join('');
}

async function openConversation(userId) {
  currentConversationUserId = userId;

  try {
    // Load conversation
    const data = await API.getConversation(userId);

    // Show conversation view, hide empty state
    document.getElementById('noConversation').classList.add('hidden');
    document.getElementById('conversationView').classList.remove('hidden');

    // Set conversation header
    document.getElementById('activeUserAvatar').src = getAvatarUrl(data.otherUser.username, data.otherUser.avatar_url);
    document.getElementById('activeUserName').textContent = data.otherUser.username;
    document.getElementById('activeUserStatus').textContent = 'Online'; // Can be enhanced with actual status

    // Render messages
    renderMessages(data.messages);

    // Clear input
    document.getElementById('messageInput').value = '';
    document.getElementById('messageInput').focus();

    // Scroll to bottom
    scrollMessagesBottom();
  } catch (err) {
    console.error('Failed to open conversation:', err);
    alert('Failed to load conversation');
  }
}

function renderMessages(messages) {
  const container = document.getElementById('messagesArea');
  const currentUserId = getCurrentUserId();

  if (!messages || messages.length === 0) {
    container.innerHTML = '<div class="loading">No messages yet. Start the conversation!</div>';
    return;
  }

  container.innerHTML = messages.map(msg => `
    <div class="message-wrapper ${msg.sender_id === currentUserId ? 'sent' : 'received'}">
      <div class="message-bubble" title="${new Date(msg.created_at).toLocaleString()}">
        ${msg.content}
        ${msg.sender_id === currentUserId && msg.read_at ? '<span class="message-read">✓✓</span>' : ''}
      </div>
    </div>
  `).join('');

  scrollMessagesBottom();
}

function scrollMessagesBottom() {
  const container = document.getElementById('messagesArea');
  container.scrollTop = container.scrollHeight;
}

async function handleSendMessage() {
  if (!currentConversationUserId) {
    alert('Select a conversation first');
    return;
  }

  const input = document.getElementById('messageInput');
  const content = input.value.trim();

  if (!content) return;

  try {
    // Send message via WebSocket for real-time delivery
    wsClient.sendMessage(currentConversationUserId, content);

    // Also send via REST API as fallback
    await API.sendMessage(currentConversationUserId, content);

    input.value = '';
    input.focus();
  } catch (err) {
    console.error('Failed to send message:', err);
    alert('Failed to send message');
  }
}

function handleMessageReceived(message) {
  // If this message is from the current conversation, add it to the view
  if (currentConversationUserId === message.sender_id) {
    const container = document.getElementById('messagesArea');
    const currentUserId = getCurrentUserId();

    const messageEl = document.createElement('div');
    messageEl.className = 'message-wrapper received';
    messageEl.innerHTML = `
      <div class="message-bubble" title="${new Date(message.created_at).toLocaleString()}">
        ${message.content}
      </div>
    `;

    container.appendChild(messageEl);
    scrollMessagesBottom();

    // Mark as read
    wsClient.markAsRead(message.id);
  }

  // Update unread badge
  updateUnreadBadge();
  // Reload conversations to update badge counts
  loadConversations();
}

function handleMessageSent(message) {
  // If this message is for the current conversation, add it to the view
  if (currentConversationUserId === message.recipient_id) {
    const container = document.getElementById('messagesArea');
    const currentUserId = getCurrentUserId();

    const messageEl = document.createElement('div');
    messageEl.className = 'message-wrapper sent';
    messageEl.innerHTML = `
      <div class="message-bubble" title="${new Date(message.created_at).toLocaleString()}">
        ${message.content}
      </div>
    `;

    container.appendChild(messageEl);
    scrollMessagesBottom();
  }
}

function handleMessageRead(data) {
  // Update message UI to show read status
  const bubbles = document.querySelectorAll('.message-bubble');
  bubbles.forEach(bubble => {
    if (bubble.textContent.includes('✓✓')) return; // Already marked
    // Find the message that was read and update it
  });

  // Reload conversations to update UI
  loadConversations();
}

async function updateUnreadBadge() {
  try {
    const data = await API.getUnreadCount();
    const badge = document.getElementById('unreadBadge');

    if (data.unreadCount > 0) {
      badge.textContent = data.unreadCount;
      badge.style.display = 'inline-block';
    } else {
      badge.style.display = 'none';
    }
  } catch (err) {
    console.error('Failed to update unread badge:', err);
  }
}

// ===== FOLLOW NOTIFICATIONS =====
function initFollowNotificationListener() {
  wsClient.on('notification:follow', (data) => {
    const { followerId, followerName, followerAvatar } = data;
    showFollowNotification(followerName, followerId, getAvatarUrl(followerName, followerAvatar));
  });
}

// ===== QUICK MESSAGE =====
function handleQuickMessage(userId) {
  window.location.href = `messages.html?user=${userId}`;
}
