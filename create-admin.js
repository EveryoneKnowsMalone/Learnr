/**
 * create-admin.js
 * 
 * Script to create an admin user or update existing user to admin
 * 
 * Usage:
 *   node create-admin.js your@email.com
 * 
 * Or run interactively:
 *   node create-admin.js
 */

require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const readline = require('readline');

// Create readline interface for user input
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function question(query) {
  return new Promise(resolve => rl.question(query, resolve));
}

async function createAdmin() {
  try {
    console.log('🔄 Connecting to MongoDB...');
    
    // Connect to MongoDB
    const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/forex_elearning';
    await mongoose.connect(mongoURI);
    console.log('✅ Connected to MongoDB\n');

    // Get email from command line or ask user
    let email = process.argv[2];
    
    if (!email) {
      email = await question('Enter the email address of the user to make admin: ');
    }

    if (!email) {
      console.error('❌ Email is required!');
      process.exit(1);
    }

    // Find the user
    const user = await User.findOne({ email });

    if (!user) {
      console.error(`❌ User with email "${email}" not found!`);
      console.log('\n💡 Make sure the user has registered first.');
      console.log('   Go to http://localhost:5000/register.html to create an account.');
      process.exit(1);
    }

    // Check if already admin
    if (user.role === 'admin') {
      console.log(`✅ User "${email}" is already an admin!`);
      process.exit(0);
    }

    // Update to admin
    user.role = 'admin';
    await user.save();

    console.log(`\n✅ Success! User "${email}" is now an admin.`);
    console.log('\n📝 Next steps:');
    console.log('   1. Logout from the application (if logged in)');
    console.log('   2. Login again with your credentials');
    console.log('   3. You should see the "Admin" link in the navigation bar');
    console.log('   4. Go to http://localhost:5000/admin.html to access admin dashboard\n');

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Error:', error.message);
    console.error('\n💡 Troubleshooting:');
    console.error('   1. Make sure MongoDB is running and accessible');
    console.error('   2. Check your MONGODB_URI in .env file');
    console.error('   3. Make sure the user has registered first\n');
    process.exit(1);
  }
}

// Run the script
createAdmin().finally(() => {
  rl.close();
});

