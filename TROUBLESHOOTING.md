# Troubleshooting Guide

## "Failed to Fetch" Error

This error means the frontend cannot connect to the backend API. Here's how to fix it:

### Step 1: Check if Backend Server is Running

1. Open a terminal in your project folder
2. Run: `npm start`
3. You should see:
   ```
   Server is running on port 5000
   Environment: development
   MongoDB Connected: ...
   ```

**If the server doesn't start or crashes immediately**, it's likely a MongoDB connection issue.

### Step 2: Check MongoDB Connection

#### For MongoDB Atlas (Cloud):

1. **Get your connection string:**
   - Go to https://cloud.mongodb.com
   - Click "Connect" on your cluster
   - Choose "Connect your application"
   - Copy the connection string
   - It looks like: `mongodb+srv://username:password@cluster.mongodb.net/dbname`

2. **Replace username and password:**
   - Replace `<username>` with your MongoDB username
   - Replace `<password>` with your MongoDB password
   - Replace `<dbname>` with `forex_elearning` (or any name you want)

3. **Add your IP to whitelist:**
   - In MongoDB Atlas, go to "Network Access"
   - Click "Add IP Address"
   - Click "Allow Access from Anywhere" (for development) or add your specific IP
   - Save

4. **Update your `.env` file:**
   ```env
   MONGODB_URI=mongodb+srv://yourusername:yourpassword@cluster.mongodb.net/forex_elearning
   ```

#### For Local MongoDB:

1. **Make sure MongoDB is installed and running:**
   ```bash
   # Windows: Check if MongoDB service is running
   # Or start it manually:
   mongod
   ```

2. **Update your `.env` file:**
   ```env
   MONGODB_URI=mongodb://localhost:27017/forex_elearning
   ```

### Step 3: Create/Check `.env` File

Create a `.env` file in the root directory (same folder as `server.js`):

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/forex_elearning
JWT_SECRET=your_super_secret_jwt_key_here_make_it_long_and_random
PAYSTACK_SECRET_KEY=sk_test_your_paystack_key_here
FRONTEND_URL=http://localhost:5000
```

**Important:**
- No spaces around the `=` sign
- No quotes around values (unless the value itself contains spaces)
- Make sure the file is named exactly `.env` (not `.env.txt`)

### Step 4: Test MongoDB Connection

Run this in your terminal to test if MongoDB connection works:

```bash
node -e "require('dotenv').config(); const mongoose = require('mongoose'); mongoose.connect(process.env.MONGODB_URI).then(() => { console.log('✅ MongoDB Connected!'); process.exit(0); }).catch(err => { console.error('❌ MongoDB Error:', err.message); process.exit(1); });"
```

### Step 5: Check Browser Console

1. Open your browser's Developer Tools (F12)
2. Go to the "Console" tab
3. Try registering again
4. Look for the exact error message
5. Check the "Network" tab to see if the request is being made

### Step 6: Verify Server is Accessible

Test if the API is working:

1. Open browser and go to: `http://localhost:5000`
2. You should see: `{"message":"Forex E-Learning API is running!"}`

3. Test the API directly:
   ```bash
   curl http://localhost:5000/api/auth/register -X POST -H "Content-Type: application/json" -d '{"name":"Test","email":"test@test.com","password":"test123"}'
   ```

## Common Error Messages

### "Error connecting to MongoDB"
- **Solution:** Check your `MONGODB_URI` in `.env`
- For Atlas: Make sure IP is whitelisted
- For Local: Make sure MongoDB service is running

### "Cannot find module 'dotenv'"
- **Solution:** Run `npm install`

### "Port 5000 already in use"
- **Solution:** Change `PORT=5001` in `.env` or stop the other process

### "ECONNREFUSED"
- **Solution:** Backend server is not running. Start it with `npm start`

### "Network Error" or "CORS Error"
- **Solution:** Since we're serving from same origin, this shouldn't happen. Check if server is running.

## Quick Checklist

- [ ] Backend server is running (`npm start`)
- [ ] `.env` file exists in root directory
- [ ] `MONGODB_URI` is correct in `.env`
- [ ] MongoDB is accessible (Atlas IP whitelisted or local MongoDB running)
- [ ] No errors in server console
- [ ] Browser console shows no CORS errors
- [ ] Can access `http://localhost:5000` in browser

## Still Not Working?

1. **Check server logs** - Look at the terminal where you ran `npm start`
2. **Check browser console** - Press F12 and look at errors
3. **Verify all dependencies installed:** `npm install`
4. **Try restarting everything:**
   - Stop server (Ctrl+C)
   - Restart server
   - Refresh browser (Ctrl+F5)

## Getting Help

If you're still stuck, check:
- Server terminal output (copy the error message)
- Browser console errors (F12 → Console tab)
- Network tab (F12 → Network tab) to see the failed request

