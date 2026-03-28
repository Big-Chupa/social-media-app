# Deployment Guide - Render.com

## Steps to Deploy to Render

### 1. **Create Render Account**
   - Go to [render.com](https://render.com)
   - Sign up with GitHub (easiest method)

### 2. **Push Code to GitHub**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/yourusername/social-media-app.git
   git branch -M main
   git push -u origin main
   ```

### 3. **Create New Web Service on Render**
   - Click "New +" → "Web Service"
   - Connect your GitHub repository
   - Fill in the following details:

   | Setting | Value |
   |---------|-------|
   | Name | social-media-app |
   | Environment | Node |
   | Region | Oregon (free tier available) |
   | Branch | main |
   | Build Command | `npm install --prefix backend` |
   | Start Command | `npm start --prefix backend` |
   | Plan | Free |

### 4. **Set Environment Variables**
   In Render dashboard, go to Environment:
   ```
   NODE_ENV=production
   ```

### 5. **Deploy**
   - Click "Create Web Service"
   - Render will automatically deploy
   - You'll get a URL like: `https://social-media-app-xxxx.onrender.com`

## Important Notes

⚠️ **Database Persistence:**
- SQLite database resets when the free tier server restarts
- For production, consider migrating to PostgreSQL (Render offers free tier)

⚠️ **Free Tier Limits:**
- Server spins down after 15 minutes of inactivity
- First request after spin-down takes ~30 seconds

## Sharing Your App
Once deployed:
- Your live link: `https://your-service-name.onrender.com`
- Share this link with anyone!

## Troubleshooting
- Check Render dashboard logs if deployment fails
- Make sure `package.json` has all dependencies listed
- Verify `npm start` command works locally first
