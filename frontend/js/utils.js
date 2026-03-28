// Utility functions

function getCurrentUserId() {
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  return user.id;
}

function getCurrentUser() {
  const user = localStorage.getItem('user');
  return user ? JSON.parse(user) : null;
}

function setCurrentUser(user) {
  localStorage.setItem('user', JSON.stringify(user));
}

function setAuthToken(token) {
  localStorage.setItem('token', token);
}

function getAuthToken() {
  return localStorage.getItem('token');
}

function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  window.location.href = '/';
}

function isLoggedIn() {
  return !!getAuthToken();
}

function goToProfile(userId) {
  window.location.href = `profile.html?user=${userId}`;
}

function goToFeed() {
  window.location.href = 'feed.html';
}

function formatDate(dateString) {
  const date = new Date(dateString);
  const now = new Date();
  const diff = now - date;

  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (seconds < 60) return 'just now';
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;

  return date.toLocaleDateString();
}

function showError(message) {
  // Show error message (can be enhanced with toast notifications)
  console.error(message);
  alert(message);
}

function showSuccess(message) {
  // Show success message
  console.log(message);
}

function toggleForm() {
  const loginForm = document.getElementById('loginForm');
  const registerForm = document.getElementById('registerForm');
  loginForm.classList.toggle('hidden');
  registerForm.classList.toggle('hidden');
}

function openModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) modal.classList.remove('hidden');
}

function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) modal.classList.add('hidden');
}

function getQueryParam(param) {
  const params = new URLSearchParams(window.location.search);
  return params.get(param);
}

function getAvatarUrl(username, customUrl) {
  // If user has custom avatar URL, use it
  if (customUrl) {
    // If it's a local file path (starts with /uploads), convert to absolute URL
    if (customUrl.startsWith('/uploads')) {
      return window.location.origin + customUrl;
    }
    return customUrl;
  }
  // Otherwise, generate avatar from username using DiceBear API
  return `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(username)}`;
}

function generateNewAvatar(username) {
  // Generate a new avatar with random style
  const styles = ['avataaars', 'big-ears', 'big-smile', 'bottts', 'croodles', 'fun-emoji'];
  const randomStyle = styles[Math.floor(Math.random() * styles.length)];
  return `https://api.dicebear.com/7.x/${randomStyle}/svg?seed=${encodeURIComponent(username)}&scale=80`;
}

function showFollowNotification(followerName, followerId, avatarUrl) {
  // Create toast notification
  const toast = document.createElement('div');
  toast.className = 'toast-notification';
  toast.style.cursor = 'pointer';

  const avatarImg = avatarUrl ? `<img src="${avatarUrl}" alt="${followerName}" class="toast-avatar">` : '';

  toast.innerHTML = `
    ${avatarImg}
    <div class="toast-content">
      <strong>${followerName}</strong> started following you
    </div>
  `;

  // Click to go to profile
  toast.addEventListener('click', () => {
    window.location.href = `profile.html?user=${followerId}`;
  });

  document.body.appendChild(toast);

  // Auto-dismiss after 3 seconds
  setTimeout(() => {
    toast.style.animation = 'slideOut 0.3s ease-out forwards';
    setTimeout(() => {
      toast.remove();
    }, 300);
  }, 3000);
}
