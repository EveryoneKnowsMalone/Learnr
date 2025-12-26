/**
 * test-connection.js
 * 
 * Quick script to test MongoDB connection
 * Run with: node test-connection.js
 */

require('dotenv').config();
const mongoose = require('mongoose');

async function testConnection() {
  try {
    console.log('🔄 Testing MongoDB connection...');
    console.log('Connection string:', process.env.MONGODB_URI ? '✅ Found' : '❌ Missing');
    
    if (!process.env.MONGODB_URI) {
      console.error('\n❌ MONGODB_URI not found in .env file!');
      console.error('Please create a .env file with:');
      console.error('MONGODB_URI=mongodb://localhost:27017/forex_elearning');
      console.error('Or for Atlas: MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/dbname');
      process.exit(1);
    }

    const conn = await mongoose.connect(process.env.MONGODB_URI);
    
    console.log('✅ MongoDB Connected Successfully!');
    console.log(`   Host: ${conn.connection.host}`);
    console.log(`   Database: ${conn.connection.name}`);
    console.log('\n🎉 Your MongoDB connection is working!');
    
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('\n❌ MongoDB Connection Failed!');
    console.error('Error:', error.message);
    console.error('\n💡 Common issues:');
    console.error('1. Wrong connection string in .env');
    console.error('2. MongoDB Atlas: IP not whitelisted');
    console.error('3. MongoDB Atlas: Wrong username/password');
    console.error('4. Local MongoDB: Service not running');
    console.error('5. Network/firewall blocking connection');
    process.exit(1);
  }
}

testConnection();

