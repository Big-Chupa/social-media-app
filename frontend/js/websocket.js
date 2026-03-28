// WebSocket client for real-time messaging
// Requires Socket.IO library loaded in HTML

class WebSocketClient {
  constructor() {
    this.socket = null;
    this.isConnected = false;
    this.listeners = {};
  }

  connect() {
    const token = localStorage.getItem('token');
    if (!token) {
      console.log('No token, WebSocket connection skipped');
      return;
    }

    // Check if Socket.IO is loaded
    if (typeof io === 'undefined') {
      console.log('Socket.IO library not loaded');
      return;
    }

    const API_URL = window.location.origin;

    this.socket = io(API_URL, {
      auth: {
        token: token
      }
    });

    this.socket.on('connected', (data) => {
      this.isConnected = true;
      console.log('Connected to WebSocket:', data);
      this.emit('ws:connected', data);
    });

    this.socket.on('message:received', (message) => {
      console.log('Message received:', message);
      this.emit('message:received', message);
    });

    this.socket.on('message:sent', (message) => {
      console.log('Message sent:', message);
      this.emit('message:sent', message);
    });

    this.socket.on('message:read', (data) => {
      console.log('Message read status:', data);
      this.emit('message:read', data);
    });

    this.socket.on('notification:follow', (data) => {
      console.log('Follow notification received:', data);
      this.emit('notification:follow', data);
    });

    this.socket.on('error', (error) => {
      console.error('WebSocket error:', error);
      this.emit('ws:error', error);
    });

    this.socket.on('disconnect', () => {
      this.isConnected = false;
      console.log('Disconnected from WebSocket');
      this.emit('ws:disconnected');
    });
  }

  sendMessage(recipientId, content) {
    if (!this.socket || !this.isConnected) {
      console.log('WebSocket not connected');
      return;
    }

    this.socket.emit('message:send', {
      recipientId: parseInt(recipientId),
      content: content
    });
  }

  markAsRead(messageId) {
    if (!this.socket || !this.isConnected) {
      return;
    }

    this.socket.emit('message:read', {
      messageId: messageId
    });
  }

  on(event, callback) {
    if (!this.listeners[event]) {
      this.listeners[event] = [];
    }
    this.listeners[event].push(callback);
  }

  emit(event, data) {
    if (this.listeners[event]) {
      this.listeners[event].forEach(callback => callback(data));
    }
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.isConnected = false;
    }
  }
}

// Create global instance
const wsClient = new WebSocketClient();
