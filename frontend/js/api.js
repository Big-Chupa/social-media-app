const API_URL = 'http://localhost:5000/api';

class API {
  static getAuthToken() {
    return localStorage.getItem('token');
  }

  static getHeaders(includeAuth = true) {
    const headers = {
      'Content-Type': 'application/json'
    };
    if (includeAuth) {
      const token = this.getAuthToken();
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
    }
    return headers;
  }

  // Auth Endpoints
  static async register(username, email, password, confirmPassword) {
    const response = await fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: this.getHeaders(false),
      body: JSON.stringify({ username, email, password, confirmPassword })
    });
    return response.json();
  }

  static async login(username, password) {
    const response = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: this.getHeaders(false),
      body: JSON.stringify({ username, password })
    });
    return response.json();
  }

  // User Endpoints
  static async getUser(userId) {
    const response = await fetch(`${API_URL}/users/${userId}`, {
      headers: this.getHeaders(false)
    });
    return response.json();
  }

  static async updateUser(userId, bio, avatar_url, avatarFile = null) {
    // If file is provided, use FormData instead of JSON
    if (avatarFile) {
      const formData = new FormData();
      formData.append('bio', bio);
      formData.append('avatar', avatarFile);

      try {
        const response = await fetch(`${API_URL}/users/${userId}`, {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${this.getAuthToken()}`
          },
          body: formData
        });

        if (!response.ok) {
          const error = await response.json();
          throw new Error(error.error || 'Upload failed');
        }

        return response.json();
      } catch (err) {
        console.error('Upload error:', err);
        throw err;
      }
    } else {
      // Use JSON for URL-based avatars
      const response = await fetch(`${API_URL}/users/${userId}`, {
        method: 'PUT',
        headers: this.getHeaders(true),
        body: JSON.stringify({ bio, avatar_url })
      });
      return response.json();
    }
  }

  static async getUserPosts(userId) {
    const response = await fetch(`${API_URL}/users/${userId}/posts`, {
      headers: this.getHeaders(false)
    });
    return response.json();
  }

  static async getUserFollowers(userId) {
    const response = await fetch(`${API_URL}/users/${userId}/followers`, {
      headers: this.getHeaders(false)
    });
    return response.json();
  }

  static async getUserFollowing(userId) {
    const response = await fetch(`${API_URL}/users/${userId}/following`, {
      headers: this.getHeaders(false)
    });
    return response.json();
  }

  // Post Endpoints
  static async getPosts(page = 1) {
    const response = await fetch(`${API_URL}/posts?page=${page}`, {
      headers: this.getHeaders(false)
    });
    return response.json();
  }

  static async getPost(postId) {
    const response = await fetch(`${API_URL}/posts/${postId}`, {
      headers: this.getHeaders(false)
    });
    return response.json();
  }

  static async createPost(content, image_url = '') {
    const response = await fetch(`${API_URL}/posts`, {
      method: 'POST',
      headers: this.getHeaders(true),
      body: JSON.stringify({ content, image_url })
    });
    return response.json();
  }

  static async updatePost(postId, content, image_url = '') {
    const response = await fetch(`${API_URL}/posts/${postId}`, {
      method: 'PUT',
      headers: this.getHeaders(true),
      body: JSON.stringify({ content, image_url })
    });
    return response.json();
  }

  static async deletePost(postId) {
    const response = await fetch(`${API_URL}/posts/${postId}`, {
      method: 'DELETE',
      headers: this.getHeaders(true)
    });
    return response.json();
  }

  // Comment Endpoints
  static async addComment(postId, content) {
    const response = await fetch(`${API_URL}/posts/${postId}/comments`, {
      method: 'POST',
      headers: this.getHeaders(true),
      body: JSON.stringify({ content })
    });
    return response.json();
  }

  static async deleteComment(commentId) {
    const response = await fetch(`${API_URL}/posts/comment/${commentId}`, {
      method: 'DELETE',
      headers: this.getHeaders(true)
    });
    return response.json();
  }

  // Like Endpoints
  static async togglePostLike(postId) {
    const response = await fetch(`${API_URL}/likes/posts/${postId}/like`, {
      method: 'POST',
      headers: this.getHeaders(true)
    });
    return response.json();
  }

  static async toggleCommentLike(commentId) {
    const response = await fetch(`${API_URL}/likes/comments/${commentId}/like`, {
      method: 'POST',
      headers: this.getHeaders(true)
    });
    return response.json();
  }

  // Follow Endpoints
  static async toggleFollow(userId) {
    const response = await fetch(`${API_URL}/follows/users/${userId}/follow`, {
      method: 'POST',
      headers: this.getHeaders(true)
    });
    return response.json();
  }

  // Message Endpoints
  static async sendMessage(recipientId, content) {
    const response = await fetch(`${API_URL}/messages`, {
      method: 'POST',
      headers: this.getHeaders(true),
      body: JSON.stringify({ recipientId, content })
    });
    return response.json();
  }

  static async getConversation(otherUserId, limit = 50, offset = 0) {
    const response = await fetch(
      `${API_URL}/messages/${otherUserId}?limit=${limit}&offset=${offset}`,
      {
        headers: this.getHeaders(true)
      }
    );
    return response.json();
  }

  static async getConversations() {
    const response = await fetch(`${API_URL}/messages`, {
      headers: this.getHeaders(true)
    });
    return response.json();
  }

  static async getUnreadCount() {
    const response = await fetch(`${API_URL}/messages/unread/total`, {
      headers: this.getHeaders(true)
    });
    return response.json();
  }

  static async markMessageAsRead(messageId) {
    const response = await fetch(`${API_URL}/messages/${messageId}/read`, {
      method: 'PUT',
      headers: this.getHeaders(true)
    });
    return response.json();
  }
}
