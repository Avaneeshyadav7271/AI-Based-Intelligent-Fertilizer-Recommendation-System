const path = require('path');
const dotenv = require('dotenv');
const mongoose = require('mongoose');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const {
  sanitizeAndValidateMongoUri,
  maskMongoUri,
  formatMongoError,
} = require('../config/db');

async function testConnection() {
  const isProduction = process.env.NODE_ENV === 'production';

  try {
    const { uri, needsDefaultDbName } = sanitizeAndValidateMongoUri(
      process.env.MONGODB_URI,
      isProduction
    );

    console.log(`🔍 Testing MongoDB connection to: ${maskMongoUri(uri)}`);

    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 10000,
      connectTimeoutMS: 10000,
      socketTimeoutMS: 20000,
      ...(needsDefaultDbName ? { dbName: process.env.MONGODB_DB_NAME || 'agrofert_ai' } : {}),
    });

    await conn.connection.db.admin().ping();
    console.log(`✅ Ping succeeded! Connected to ${conn.connection.host}/${conn.connection.name}`);
    await mongoose.connection.close();
    process.exit(0);
  } catch (err) {
    console.error(`❌ Database connection test failed: ${formatMongoError(err)}`);
    await mongoose.connection.close().catch(() => {});
    process.exit(1);
  }
}

testConnection();
