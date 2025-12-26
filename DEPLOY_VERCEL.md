# Deploying to Vercel

This guide will help you deploy your Forex E-Learning Platform to Vercel.

## ⚠️ Important Notes

**Vercel Considerations:**
- Vercel uses serverless functions, which means your app runs in a serverless environment
- MongoDB connections are optimized for serverless (connection pooling)
- Static files (HTML, CSS, JS) are served from the `public` folder
- Environment variables must be set in Vercel dashboard

**Recommended:** For production, consider using:
- **Railway** (easier for full-stack apps)
- **Render** (free tier available)
- **Heroku** (traditional hosting)

But Vercel works great too! Let's deploy it.

## Prerequisites

1. **MongoDB Atlas account** (free tier works)
   - Your MongoDB must be accessible from the internet (Atlas)
   - Local MongoDB won't work on Vercel

2. **Vercel account** (free)
   - Sign up at https://vercel.com

3. **Git repository** (GitHub, GitLab, or Bitbucket)
   - Your code should be in a Git repository

## Step 1: Prepare Your Code

### 1.1 Update API Base URL for Production

The frontend needs to know the API URL. We'll make it dynamic:

Update `public/js/api.js`:

```javascript
// Base URL for the API
// In production (Vercel), use the same origin
// In development, use localhost
const API_BASE_URL = window.location.origin + '/api';
```

Or keep it as is and it will work since we're serving from the same domain.

### 1.2 Update CORS Settings

The current CORS setup should work, but verify in `server.js`:

```javascript
app.use(cors({
  origin: process.env.FRONTEND_URL || true,
  credentials: true
}));
```

## Step 2: Deploy to Vercel

### Option A: Deploy via Vercel Dashboard (Easiest)

1. **Push your code to GitHub:**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin your-github-repo-url
   git push -u origin main
   ```

2. **Go to Vercel Dashboard:**
   - Visit https://vercel.com/dashboard
   - Click "Add New Project"
   - Import your GitHub repository

3. **Configure Project:**
   - Framework Preset: **Other**
   - Root Directory: `./` (root)
   - Build Command: Leave empty (no build needed)
   - Output Directory: Leave empty
   - Install Command: `npm install`

4. **Add Environment Variables:**
   Click "Environment Variables" and add:
   ```
   MONGODB_URI = mongodb+srv://username:password@cluster.mongodb.net/forex_elearning
   JWT_SECRET = your_super_secret_jwt_key_here
   PAYSTACK_SECRET_KEY = sk_test_your_paystack_key
   FRONTEND_URL = https://your-app.vercel.app
   NODE_ENV = production
   ```

5. **Deploy:**
   - Click "Deploy"
   - Wait for deployment to complete
   - Your app will be live at `https://your-app.vercel.app`

### Option B: Deploy via Vercel CLI

1. **Install Vercel CLI:**
   ```bash
   npm install -g vercel
   ```

2. **Login to Vercel:**
   ```bash
   vercel login
   ```

3. **Deploy:**
   ```bash
   vercel
   ```

4. **Add Environment Variables:**
   ```bash
   vercel env add MONGODB_URI
   vercel env add JWT_SECRET
   vercel env add PAYSTACK_SECRET_KEY
   vercel env add FRONTEND_URL
   vercel env add NODE_ENV
   ```

5. **Deploy to Production:**
   ```bash
   vercel --prod
   ```

## Step 3: Configure MongoDB Atlas

Since Vercel uses serverless functions, you need to:

1. **Whitelist Vercel IPs:**
   - Go to MongoDB Atlas → Network Access
   - Click "Add IP Address"
   - Click "Allow Access from Anywhere" (0.0.0.0/0)
   - This allows Vercel's serverless functions to connect

2. **Verify Connection String:**
   - Make sure your connection string includes the database name
   - Format: `mongodb+srv://user:pass@cluster.mongodb.net/forex_elearning`

## Step 4: Update Frontend API URL (If Needed)

If your frontend is on a different domain, update `public/js/api.js`:

```javascript
const API_BASE_URL = process.env.API_URL || window.location.origin + '/api';
```

But since we're serving everything from Vercel, the default should work.

## Step 5: Test Your Deployment

1. **Visit your Vercel URL:**
   - Should see the home page

2. **Test Registration:**
   - Go to `/register.html`
   - Create an account
   - Should work!

3. **Test API:**
   - Visit `https://your-app.vercel.app/api/auth/me`
   - Should return JSON (after login)

## Troubleshooting

### "Function Timeout" Error

Vercel has a 10-second timeout on free tier. If your MongoDB connection is slow:
- Use MongoDB Atlas (faster than local)
- Optimize your connection string
- Consider upgrading Vercel plan

### "MongoDB Connection Failed"

1. Check environment variables in Vercel dashboard
2. Verify MongoDB Atlas IP whitelist includes 0.0.0.0/0
3. Check connection string format
4. View Vercel function logs for detailed errors

### "CORS Error"

- Make sure `FRONTEND_URL` in Vercel matches your actual domain
- Check CORS settings in `server.js`

### Static Files Not Loading

- Verify `vercel.json` is correct
- Check that `public` folder is in the root
- Ensure routes in `vercel.json` are correct

## Environment Variables Checklist

Make sure these are set in Vercel:

- ✅ `MONGODB_URI` - Your MongoDB Atlas connection string
- ✅ `JWT_SECRET` - A long random string for JWT tokens
- ✅ `PAYSTACK_SECRET_KEY` - Your Paystack secret key
- ✅ `FRONTEND_URL` - Your Vercel app URL (https://your-app.vercel.app)
- ✅ `NODE_ENV` - Set to `production`

## Post-Deployment

1. **Create Admin User:**
   - Register a user
   - Use the `create-admin.js` script locally (pointing to your Atlas DB)
   - Or update directly in MongoDB Atlas

2. **Test All Features:**
   - Registration/Login
   - Course creation (admin)
   - Course viewing
   - Payment flow (if using Paystack)

3. **Monitor Logs:**
   - Check Vercel dashboard → Functions → Logs
   - Monitor for any errors

## Custom Domain (Optional)

1. Go to Vercel Dashboard → Your Project → Settings → Domains
2. Add your custom domain
3. Update DNS records as instructed
4. Update `FRONTEND_URL` environment variable

## Alternative: Deploy Backend and Frontend Separately

If you prefer:

1. **Deploy Backend to Vercel:**
   - Only API routes
   - Update `vercel.json` to only handle `/api/*` routes

2. **Deploy Frontend to Netlify/Vercel:**
   - Deploy `public` folder separately
   - Update `API_BASE_URL` in `api.js` to point to backend URL

## Need Help?

- Vercel Docs: https://vercel.com/docs
- Vercel Community: https://github.com/vercel/vercel/discussions
- Check function logs in Vercel dashboard

## Quick Deploy Checklist

- [ ] Code pushed to GitHub
- [ ] MongoDB Atlas set up with IP whitelist (0.0.0.0/0)
- [ ] Environment variables added to Vercel
- [ ] `vercel.json` file created
- [ ] `api/index.js` file created
- [ ] Server exports app (not just starts it)
- [ ] Deployed and tested

Good luck! 🚀

