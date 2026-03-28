# SocialHub - Mini Social Media App

A full-stack social media application built with Express.js backend and vanilla HTML/CSS/JavaScript frontend.

## Features

- **User Profiles**: Create and customize user profiles with bio and avatar
- **Posts & Comments**: Create, view, update, and delete posts with commenting functionality
- **Like System**: Like and unlike posts and comments
- **Follow System**: Follow/unfollow users and view their posts
- **Feed**: Personalized feed showing posts from followed users
- **User Discovery**: Discover and follow new users

## Tech Stack

- **Backend**: Express.js (Node.js)
- **Database**: SQLite3
- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Authentication**: JWT Tokens

## Project Structure

```
social-media-app/
├── backend/
│   ├── server.js          # Main Express server
│   ├── config.js          # Database configuration
│   ├── package.json       # Dependencies
│   ├── .env               # Environment variables
│   ├── models/            # Database models
│   │   ├── User.js
│   │   ├── Post.js
│   │   ├── Comment.js
│   │   ├── Like.js
│   │   └── Follow.js
│   ├── routes/            # API endpoints
│   │   ├── auth.js
│   │   ├── users.js
│   │   ├── posts.js
│   │   ├── comments.js
│   │   └── interactions.js
│   └── middleware/        # Express middleware
│       └── auth.js
└── frontend/
    ├── index.html         # Login/Register page
    ├── feed.html          # Feed page
    ├── profile.html       # User profile page
    ├── css/
    │   └── style.css
    └── js/
        ├── api.js         # API client functions
        ├── app.js         # Main app logic
        └── utils.js       # Utility functions
```

## Setup Instructions

### Prerequisites

- Node.js (v14 or higher)
- npm (comes with Node.js)

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the server:
   ```bash
   npm start
   ```

   The server will run on `http://localhost:5000`

### Frontend Setup

1. Open `frontend/index.html` in your browser

2. Or serve the frontend using a simple HTTP server:
   ```bash
   # Using Python
   python -m http.server 8000

   # Using Node.js (with http-server)
   npx http-server frontend
   ```

   Then navigate to `http://localhost:8000`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user

### Users
- `GET /api/users/:id` - Get user profile
- `PUT /api/users/:id` - Update user profile (auth required)
- `GET /api/users/:id/posts` - Get user's posts
- `GET /api/users/:id/followers` - Get user's followers
- `GET /api/users/:id/following` - Get users that user follows

### Posts
- `GET /api/posts` - Get feed posts (paginated)
- `GET /api/posts/:id` - Get single post with comments
- `POST /api/posts` - Create new post (auth required)
- `PUT /api/posts/:id` - Update post (auth required)
- `DELETE /api/posts/:id` - Delete post (auth required)

### Comments
- `POST /api/posts/:postId/comments` - Add comment (auth required)
- `DELETE /api/posts/comment/:id` - Delete comment (auth required)

### Likes & Follows
- `POST /api/likes/posts/:postId/like` - Like/unlike post (auth required)
- `POST /api/likes/comments/:commentId/like` - Like/unlike comment (auth required)
- `POST /api/follows/users/:userId/follow` - Follow/unfollow user (auth required)

## Usage

1. **Register**: Create a new account on the login page
2. **Login**: Log in with your credentials
3. **Create Post**: Write and publish posts from the feed
4. **Comment**: Add comments to posts
5. **Like**: Like posts and comments
6. **Follow**: Discover and follow other users
7. **Profile**: View and edit your profile

## Default Credentials

After setup, you can create your own user accounts through the registration page.

## Notes

- Tokens are stored in localStorage and are valid for 7 days
- The database file (`app.db`) is created automatically in the backend directory
- Change the JWT secret in `backend/middleware/auth.js` in production
- The app uses CORS to allow cross-origin requests

## Future Enhancements

- Real-time notifications using WebSockets
- Direct messaging between users
- Post images as file uploads
- Hashtags and mentions
- Search functionality
- User verification/badges
- Dark mode toggle

## Known Issues

- Images must be valid URLs (file uploads not implemented)
- No rate limiting on API endpoints
- No email verification for registration

## License

ISC

## Author

Created as a mini social media project.
