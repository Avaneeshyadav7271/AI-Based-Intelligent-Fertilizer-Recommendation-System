const mongoose = require('mongoose');
const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

let isConnected = false;

mongoose.connection.on('disconnected', () => {
  isConnected = false;
});

mongoose.connection.on('reconnected', () => {
  isConnected = true;
});

const isLocalMongoUri = (uri) =>
  /^mongodb(\+srv)?:\/\/([^/@]+@)?(localhost|127\.0\.0\.1|0\.0\.0\.0)(:|\/|$)/i.test(uri);

const connectDB = async () => {
  const isProduction = process.env.NODE_ENV === 'production';
  const rawUri = process.env.MONGODB_URI ? process.env.MONGODB_URI.trim() : '';

  if (isProduction) {
    if (!rawUri) {
      throw new Error('MONGODB_URI environment variable is required in production.');
    }
    if (isLocalMongoUri(rawUri)) {
      throw new Error(
        'Localhost MONGODB_URI cannot be used in production. Configure a MongoDB Atlas connection string.'
      );
    }
  }

  const uri = rawUri || 'mongodb://127.0.0.1:27017/agrofert_ai';
  const connectOptions = {
    serverSelectionTimeoutMS: isProduction ? 15000 : 3000,
    socketTimeoutMS: 45000,
    maxPoolSize: 10,
  };

  try {
    const conn = await mongoose.connect(uri, connectOptions);
    isConnected = true;
    console.log(`✅ MongoDB Connected successfully: ${conn.connection.host}/${conn.connection.name}`);
    return conn;
  } catch (err) {
    if (isProduction) {
      console.error(`❌ Production MongoDB connection failed: ${err.message}`);
      throw err;
    }

    console.warn(`⚠️ Direct MongoDB connection failed (${err.message}). Checking for local MongoDB service...`);

    if (process.platform === 'win32') {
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

          await new Promise((resolve) => setTimeout(resolve, 2500));

          const conn = await mongoose.connect(uri, {
            ...connectOptions,
            serverSelectionTimeoutMS: 5000,
          });
          isConnected = true;
          console.log(`✅ Successfully connected to spawned local MongoDB: ${conn.connection.host}`);
          return conn;
        } catch (spawnErr) {
          console.error(`❌ Failed to start/connect to spawned MongoDB: ${spawnErr.message}`);
        }
      }
    }

    console.warn('⚠️ Operating in resilient offline data mode. Models will safely buffer or use memory state if needed.');
  }
};

module.exports = { connectDB, isConnected: () => isConnected };
