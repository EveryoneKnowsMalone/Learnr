# How to Create an Admin User

There are two ways to create an admin user. Choose the method that's easiest for you.

## Method 1: Register First, Then Update in MongoDB (Easiest)

### Step 1: Register a Regular User
1. Go to `http://localhost:5000/register.html`
2. Register with your email and password
3. Remember your email address

### Step 2: Update User Role in MongoDB

#### Option A: Using MongoDB Compass (Visual Tool - Recommended)

1. **Download MongoDB Compass** (if you don't have it):
   - Go to https://www.mongodb.com/try/download/compass
   - Install it

2. **Connect to MongoDB:**
   - Open MongoDB Compass
   - Paste your connection string from `.env` file
   - Click "Connect"

3. **Find your user:**
   - Click on `forex_elearning` database
   - Click on `users` collection
   - Find your user by email

4. **Update the role:**
   - Click on your user document
   - Find the `role` field
   - Change `"user"` to `"admin"`
   - Click "Update"

#### Option B: Using MongoDB Shell

1. **Open terminal/command prompt**

2. **Connect to MongoDB:**
   ```bash
   # For local MongoDB:
   mongosh
   
   # For MongoDB Atlas:
   mongosh "your_connection_string_here"
   ```

3. **Switch to your database:**
   ```javascript
   use forex_elearning
   ```

4. **Update your user:**
   ```javascript
   db.users.updateOne(
     { email: "your@email.com" },
     { $set: { role: "admin" } }
   )
   ```
   Replace `"your@email.com"` with the email you used to register.

5. **Verify it worked:**
   ```javascript
   db.users.findOne({ email: "your@email.com" })
   ```
   You should see `"role": "admin"` in the result.

#### Option C: Using Node.js Script (Easiest for Beginners) ⭐ RECOMMENDED

1. **Make sure you've registered a user first:**
   - Go to `http://localhost:5000/register.html`
   - Register with your email and password

2. **Run the admin creation script:**
   ```bash
   npm run create-admin
   ```
   
   Or with email as argument:
   ```bash
   npm run create-admin your@email.com
   ```

3. **Follow the prompts:**
   - Enter the email address of the user you want to make admin
   - The script will update the user to admin automatically

4. **Done!** Logout and login again to see the Admin link.

### Step 3: Logout and Login Again
1. Logout from the application
2. Login again with your credentials
3. You should now see the "Admin" link in the navigation bar!

---

## Method 2: Create Admin Directly in MongoDB (Advanced)

If you want to create an admin user directly in MongoDB, you'll need to hash the password first. This is more complex, so Method 1 is recommended.

---

## Quick Verification

After updating your user to admin:

1. **Logout** (if you're logged in)
2. **Login** again
3. You should see:
   - "Admin" link in the navigation bar
   - Access to `/admin.html` page
   - Ability to create/edit/delete courses

## Troubleshooting

**"I don't see Admin link after updating":**
- Make sure you logged out and logged back in
- Check browser console (F12) for errors
- Verify the role was actually updated in MongoDB

**"I can't find my user in MongoDB":**
- Make sure you're looking in the `forex_elearning` database
- Check the `users` collection
- Verify you registered with that email

**"MongoDB Compass won't connect":**
- Check your connection string in `.env`
- For Atlas: Make sure your IP is whitelisted
- Try the Node.js script method instead

