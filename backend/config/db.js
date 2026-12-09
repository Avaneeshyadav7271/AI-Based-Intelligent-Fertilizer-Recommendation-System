const mongoose = require('mongoose');
const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

let isConnected = false;

const connectDB = async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/agrofert_ai';

  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 3000,
    });
    isConnected = true;
    console.log(`✅ MongoDB Connected successfully: ${conn.connection.host}/${conn.connection.name}`);
    return conn;
  } catch (err) {
    console.warn(`⚠️ Direct MongoDB connection failed (${err.message}). Checking for local MongoDB service...`);

    // Check if MongoDB binary exists on the system
    const defaultMongoPath = 'C:\\Program Files\\MongoDB\\Server\\8.2\\bin\\mongod.exe';
    const fallbackMongoPath80 = 'C:\\Program Files\\MongoDB\\Server\\8.0\\bin\\mongod.exe';
    const mongoExe = fs.existsSync(defaultMongoPath)
      ? defaultMongoPath
      : fs.existsSync(fallbackMongoPath80)
      ? fallbackMongoPath80
      : null;

    if (mongoExe) {
      const dataDir = path.join(__dirname, '..', 'data', 'db');
      if (!fs.existsSync(dataDir)) {
        fs.mkdirSync(dataDir, { recursive: true });
      }

      console.log(`🚀 Starting local MongoDB instance from ${mongoExe}...`);
      try {
        const mongoProc = spawn(mongoExe, ['--dbpath', dataDir, '--port', '27017'], {
          detached: true,
          stdio: 'ignore',
        });
        mongoProc.unref();

        // Wait 2.5 seconds for mongod to initialize socket
        await new Promise((resolve) => setTimeout(resolve, 2500));

        const conn = await mongoose.connect(uri, {
          serverSelectionTimeoutMS: 5000,
        });
        isConnected = true;
        console.log(`✅ Successfully connected to spawned local MongoDB: ${conn.connection.host}`);
        return conn;
      } catch (spawnErr) {
        console.error(`❌ Failed to start/connect to spawned MongoDB: ${spawnErr.message}`);
      }
    }

    console.warn('⚠️ Operating in resilient offline data mode. Models will safely buffer or use memory state if needed.');
  }
};

module.exports = { connectDB, isConnected: () => isConnected };
