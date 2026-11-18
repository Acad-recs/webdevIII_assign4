const mongoose = require('mongoose');

const connectDB = async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/secureconnect';
  try {
    const conn = await mongoose.connect(uri);
    console.log(`[database] MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
    return conn;
  } catch (err) {
    console.error(`[database] MongoDB connection error: ${err.message}`);
    process.exit(1);
  }
};

const disconnectDB = async () => {
  try {
    await mongoose.connection.close();
  } catch (err) {
    console.error(`[database] Error closing MongoDB connection: ${err.message}`);
  }
};

module.exports = { connectDB, disconnectDB };
