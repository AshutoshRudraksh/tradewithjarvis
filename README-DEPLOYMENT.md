# Vercel Deployment Guide

## 🚀 Quick Deployment Steps

Your AI Trading Dashboard is now ready for Vercel deployment! Here's how to deploy:

### 1. Connect to Vercel

1. Go to [vercel.com](https://vercel.com) and sign in
2. Click "Import Project"
3. Connect your GitHub repository: `AshutoshRudraksh/tradewithjarvis`
4. Vercel will auto-detect the configuration from `vercel.json`

### 2. Environment Variables

Set these in your Vercel project settings:

```bash
DATABASE_URL=your_neon_postgresql_url
SESSION_SECRET=your_secure_random_string
ALPHA_VANTAGE_API_KEY=your_alpha_vantage_key
POLYGON_API_KEY=your_polygon_key (optional)
REPL_ID=your_repl_id_for_auth
REPLIT_DOMAINS=your-vercel-app.vercel.app
NODE_ENV=production
```

### 3. Deploy

Once connected and environment variables are set:
- Vercel will automatically deploy on every push to `main`
- Frontend will be served from `/client/dist`
- Backend API will be available at `/api/*`

## 🏗️ What's Been Configured

### Fixed Issues:
✅ **Database Schema Fixed** - Resolved numeric overflow errors by updating precision
✅ **Vercel Configuration** - Complete `vercel.json` setup for full-stack deployment
✅ **Client Package** - Separate frontend build configuration
✅ **API Serverless Function** - Backend API converted to Vercel function
✅ **Environment Detection** - API URLs auto-detect development vs production

### Project Structure:
```
├── api/                    # Vercel serverless functions
│   └── index.ts           # Main API handler
├── client/                # Frontend React app
│   ├── dist/             # Build output (auto-generated)
│   ├── src/              # Source code
│   ├── package.json      # Frontend dependencies
│   └── vite.config.ts    # Build configuration
├── server/               # Original Express server (used by API)
├── shared/               # Shared TypeScript types
├── vercel.json          # Vercel deployment config
└── README-DEPLOYMENT.md # This file
```

## 🔧 Local Development

The project still works locally:
```bash
npm run dev  # Starts Express server on localhost:5000
```

## 🌐 Production URLs

After deployment:
- **Frontend**: `https://your-app-name.vercel.app`
- **API**: `https://your-app-name.vercel.app/api/*`
- **WebSocket**: Will fallback to HTTP polling in serverless environment

## ⚠️ Important Notes

1. **Database**: Uses the same PostgreSQL database (Neon)
2. **Authentication**: Update `REPLIT_DOMAINS` to your Vercel domain
3. **WebSocket**: May need to disable WebSocket for serverless (API will still work)
4. **Performance**: Serverless functions have cold start delays

## 🎯 Ready to Deploy!

Your project is now fully configured for Vercel. Just:
1. Push to GitHub: `git push origin main`
2. Import to Vercel
3. Set environment variables
4. Deploy! 🚀