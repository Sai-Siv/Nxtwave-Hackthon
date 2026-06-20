# Vercel Deployment Guide for PathFlow Frontend

## Step-by-Step Vercel Deployment

### 1. Go to Vercel
- Visit [vercel.com](https://vercel.com)
- Sign up/Login with GitHub

### 2. Import Your Project
- Click "New Project" or "Add New..."
- Select "Import Git Repository"
- Choose your "pathflow" repository (or "PathFlow")

### 3. Configure Project Settings
- **Framework Preset**: React
- **Root Directory**: `client` (IMPORTANT!)
- **Build Command**: `npm run build`
- **Output Directory**: `build`
- **Install Command**: `npm install`

### 4. Environment Variables
Add this environment variable in Vercel:
- **Name**: `REACT_APP_API_URL`
- **Value**: `https://your-backend.onrender.com` (replace with your actual Render URL)

### 5. Deploy
- Click "Deploy"
- Vercel will build and deploy your React app
- You'll get a URL like: `https://pathflow-[random].vercel.app`

### 6. Update Render Backend
After getting your Vercel URL, update Render:
- Go to Render → Your Web Service → Environment
- Update `CLIENT_URL` to your Vercel URL
- Example: `https://pathflow-abc123.vercel.app`

## Expected Results

✅ **Frontend URL**: `https://your-app.vercel.app`
✅ **Backend URL**: `https://your-backend.onrender.com`
✅ **Full app working**: Frontend can call backend APIs

## Troubleshooting

### Common Issues:
1. **Build fails**: Make sure Root Directory is set to `client`
2. **API calls fail**: Check REACT_APP_API_URL matches Render URL exactly
3. **CORS errors**: Update CLIENT_URL in Render with Vercel URL

### Check These:
- ✅ Root Directory = `client`
- ✅ REACT_APP_API_URL includes `https://`
- ✅ Render CLIENT_URL updated with Vercel URL
- ✅ No trailing slashes in URLs

## Final Architecture
```
User → Vercel (Frontend) → Render (Backend) → Firebase Firestore + Gemini AI
```
