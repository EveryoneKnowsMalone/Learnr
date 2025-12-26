# Quick Fix for "Failed to Fetch" Error

## Most Common Issue: MongoDB Connection

The "failed to fetch" error usually means your backend server isn't running, and the most common reason is a MongoDB connection problem.

## Quick Steps to Fix:

### 1. Check if Server is Running

Open terminal in your project folder and run:
```bash
npm start
```

**If the server crashes immediately**, it's a MongoDB issue. Continue to step 2.

**If the server starts but you still get "failed to fetch"**, check:
- Are you accessing `http://localhost:5000` (not a different port)?
- Is there a firewall blocking the connection?

### 2. Test MongoDB Connection

Run this command to test your MongoDB connection:
```bash
npm run test-db
```

This will tell you exactly what's wrong with your MongoDB setup.

### 3. Set Up MongoDB Atlas (Recommended)

If you don't have MongoDB set up yet:

1. **Go to https://cloud.mongodb.com** and sign up (free tier available)

2. **Create a cluster** (choose free tier)

3. **Create a database user:**
   - Go to "Database Access"
   - Click "Add New Database User"
   - Choose "Password" authentication
   - Create username and password (save these!)

4. **Whitelist your IP:**
   - Go to "Network Access"
   - Click "Add IP Address"
   - Click "Allow Access from Anywhere" (for development)
   - Or add your specific IP address

5. **Get connection string:**
   - Go to "Database" → Click "Connect" on your cluster
   - Choose "Connect your application"
   - Copy the connection string
   - It looks like: `mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority`

6. **Update your `.env` file:**
   ```env
   MONGODB_URI=mongodb+srv://yourusername:yourpassword@cluster0.xxxxx.mongodb.net/forex_elearning?retryWrites=true&w=majority
   ```
   - Replace `yourusername` with your database username
   - Replace `yourpassword` with your database password
   - Replace `cluster0.xxxxx` with your actual cluster name
   - Add `/forex_elearning` before the `?` to specify database name

### 4. Create `.env` File

If you don't have a `.env` file, create one in the root directory:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://yourusername:yourpassword@cluster0.xxxxx.mongodb.net/forex_elearning?retryWrites=true&w=majority
JWT_SECRET=make_this_a_long_random_string_for_security
PAYSTACK_SECRET_KEY=sk_test_your_key_here
FRONTEND_URL=http://localhost:5000
```

**Important:**
- No spaces around `=`
- No quotes (unless value has spaces)
- File must be named exactly `.env` (not `.env.txt`)

### 5. Restart Server

After updating `.env`:
```bash
npm start
```

You should see:
```
Server is running on port 5000
MongoDB Connected: cluster0.xxxxx.mongodb.net
Database: forex_elearning
```

### 6. Test Registration Again

Now try registering again at `http://localhost:5000/register.html`

## Still Not Working?

1. **Check browser console** (F12 → Console tab) for specific error
2. **Check server terminal** for error messages
3. **Verify `.env` file exists** in the same folder as `server.js`
4. **Run test command:** `npm run test-db` to see MongoDB connection status

## Common MongoDB Atlas Errors:

- **"IP not whitelisted"** → Add your IP in Network Access
- **"Authentication failed"** → Check username/password in connection string
- **"Connection timeout"** → Check if cluster is running (not paused)

## Need Local MongoDB Instead?

If you prefer local MongoDB:

1. Install MongoDB: https://www.mongodb.com/try/download/community
2. Start MongoDB service
3. Use in `.env`:
   ```env
   MONGODB_URI=mongodb://localhost:27017/forex_elearning
   ```

