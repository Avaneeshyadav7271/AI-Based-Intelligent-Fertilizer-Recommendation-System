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

const maskMongoUri = (uri) => {
  if (!uri) return '(empty)';
  return uri.replace(/^(mongodb(?:\+srv)?:\/\/)([^/@]+@)/i, '$1***:***@');
};

const encodeReservedUriComponent = (str) =>
  str.replace(/[@:/?#[\]\s]/g, (ch) => encodeURIComponent(ch));

const sanitizeAndValidateMongoUri = (rawInput, isProduction) => {
  if (process.env.MONGO_URI && !rawInput) {
    throw new Error(
      'Conflicting environment variable MONGO_URI detected while MONGODB_URI is missing. Rename MONGO_URI to MONGODB_URI.'
    );
  }

  let uri = (rawInput || '').trim().replace(/^['"]|['"]$/g, '');

  if (isProduction) {
    if (!uri) {
      throw new Error('MONGODB_URI environment variable is required in production.');
    }
    if (isLocalMongoUri(uri)) {
      throw new Error(
        'Localhost MONGODB_URI cannot be used in production. Configure a MongoDB Atlas connection string.'
      );
    }
  }

  if (!uri) {
    uri = 'mongodb://127.0.0.1:27017/agrofert_ai';
  }

  if (!/^mongodb(\+srv)?:\/\//i.test(uri)) {
    throw new Error('MONGODB_URI must start with mongodb:// or mongodb+srv://');
  }

  if (/<[^>]+>|USERNAME:PASSWORD|your[-_ ]?(username|password|cluster)/i.test(uri)) {
    throw new Error(
      'MONGODB_URI contains placeholder values (such as <username>, <password>, or <cluster-host>). Replace them with real MongoDB Atlas credentials.'
    );
  }

  const schemeMatch = uri.match(/^(mongodb(?:\+srv)?:\/\/)(.+)$/i);
  const scheme = schemeMatch[1];
  const remainder = schemeMatch[2];
  const slashIndex = remainder.indexOf('/');
  const authority = slashIndex === -1 ? remainder : remainder.slice(0, slashIndex);
  const pathAndQuery = slashIndex === -1 ? '' : remainder.slice(slashIndex);

  let hostPart = authority;
  const lastAt = authority.lastIndexOf('@');
  if (lastAt !== -1) {
    const userinfo = authority.slice(0, lastAt);
    hostPart = authority.slice(lastAt + 1);
    const firstColon = userinfo.indexOf(':');
    if (firstColon === -1) {
      throw new Error('MONGODB_URI credentials must follow username:password format.');
    }
    const rawUser = userinfo.slice(0, firstColon);
    const rawPass = userinfo.slice(firstColon + 1);
    if (!rawUser || !rawPass) {
      throw new Error('MONGODB_URI username and password cannot be empty.');
    }
    const sanitizedUser = /[@:/?#[\]\s]/.test(rawUser) ? encodeReservedUriComponent(rawUser) : rawUser;
    const sanitizedPass = /[@:/?#[\]\s]/.test(rawPass) ? encodeReservedUriComponent(rawPass) : rawPass;
    if (sanitizedUser !== rawUser || sanitizedPass !== rawPass) {
      console.warn('⚠️ Detected unencoded special characters in MONGODB_URI credentials; normalized safely for URI parsing.');
    }
    uri = `${scheme}${sanitizedUser}:${sanitizedPass}@${hostPart}${pathAndQuery}`;
  }

  if (!hostPart || /\s|<|>/.test(hostPart)) {
    throw new Error('MONGODB_URI cluster hostname is invalid.');
  }

  const pathOnly = pathAndQuery.split('?')[0].replace(/^\/+/, '');
  const needsDefaultDbName = pathOnly.length === 0;

  return { uri, needsDefaultDbName };
};

const formatMongoError = (err) => {
  const msg = err?.message || 'Unknown database error';
  if (/bad auth|authentication failed/i.test(msg)) {
    return `${msg} — Verify the MongoDB Atlas Database User username and password (under Database Access), ensure authSource=admin is used, and URL-encode special characters in the password.`;
  }
  if (/querySrv|EBADNAME|ENOTFOUND/i.test(msg)) {
    return `${msg} — DNS lookup failed for the MongoDB cluster host. Verify the Atlas cluster hostname (e.g. agrofertcluster.i7cnszs.mongodb.net) and ensure special characters such as '@' in the password are URL-encoded as '%40'.`;
  }
  if (/ServerSelection|timed out|ECONNREFUSED/i.test(msg)) {
    return `${msg} — Could not reach MongoDB. Ensure MongoDB Atlas Network Access allows 0.0.0.0/0 (or your current IP) and the cluster is active.`;
  }
  return msg;
};

const connectDB = async () => {
  const isProduction = process.env.NODE_ENV === 'production';

  if (process.env.MONGO_URI && process.env.MONGODB_URI) {
    console.warn('⚠️ Both MONGO_URI and MONGODB_URI are set; using MONGODB_URI.');
  }

  const { uri, needsDefaultDbName } = sanitizeAndValidateMongoUri(
    process.env.MONGODB_URI,
    isProduction
  );

  const connectOptions = {
    serverSelectionTimeoutMS: isProduction ? 15000 : 8000,
    connectTimeoutMS: 15000,
    socketTimeoutMS: 45000,
    maxPoolSize: 10,
    minPoolSize: 0,
    ...(needsDefaultDbName ? { dbName: process.env.MONGODB_DB_NAME || 'agrofert_ai' } : {}),
  };

  try {
    const conn = await mongoose.connect(uri, connectOptions);
    isConnected = true;
    console.log(`✅ MongoDB Connected successfully: ${conn.connection.host}/${conn.connection.name}`);
    return conn;
  } catch (err) {
    if (isProduction) {
      const detailed = formatMongoError(err);
      console.error(`❌ Production MongoDB connection failed: ${detailed}`);
      throw new Error(detailed);
    }

    console.warn(`⚠️ Direct MongoDB connection failed (${formatMongoError(err)}).`);

    if (process.platform === 'win32' && isLocalMongoUri(uri)) {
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
          console.log(`✅ Successfully connected to spawned local MongoDB: ${conn.connection.host}/${conn.connection.name}`);
          return conn;
        } catch (spawnErr) {
          console.error(`❌ Failed to start/connect to spawned MongoDB: ${spawnErr.message}`);
        }
      }
    }

    throw new Error(formatMongoError(err));
  }
};

module.exports = {
  connectDB,
  isConnected: () => isConnected && mongoose.connection.readyState === 1,
  maskMongoUri,
  sanitizeAndValidateMongoUri,
  formatMongoError,
};
