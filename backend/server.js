const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const path = require('path');

// Load environment variables from backend/.env without overriding platform variables
dotenv.config({ path: path.join(__dirname, '.env') });

const { connectDB, isConnected, sanitizeAndValidateMongoUri } = require('./config/db');
const seedDatabase = require('./utils/seedData');
const errorHandler = require('./middleware/errorHandler');
const { getJwtSecret } = require('./utils/jwtSecret');
const { warmUpMlService, getMlServiceUrl, isLocalMlUrl } = require('./utils/mlService');

// Route files
const authRoutes = require('./routes/authRoutes');
const cropRoutes = require('./routes/cropRoutes');
const recommendationRoutes = require('./routes/recommendationRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const adminRoutes = require('./routes/adminRoutes');
const fertilizerRoutes = require('./routes/fertilizerRoutes');

const app = express();
const isProduction = process.env.NODE_ENV === 'production';

// Trust Render reverse proxy headers
app.set('trust proxy', 1);

// Body parser
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

// Enable CORS
const normalizeOrigin = (origin) => origin.trim().replace(/\/+$/, '');
const envCorsOrigins = (process.env.CORS_ORIGIN || '')
  .split(',')
  .map(normalizeOrigin)
  .filter(Boolean);
const devOrigins = isProduction
  ? []
  : ['http://localhost:5173', 'http://127.0.0.1:5173', 'http://localhost:3000'];
const selfOrigins = process.env.RENDER_EXTERNAL_URL
  ? [normalizeOrigin(process.env.RENDER_EXTERNAL_URL)]
  : [];
const allowedOrigins = Array.from(new Set([...devOrigins, ...envCorsOrigins, ...selfOrigins]));

if (isProduction && envCorsOrigins.length === 0) {
  console.warn('⚠️ CORS_ORIGIN is not configured in production. Browser requests from separate frontend origins will be blocked.');
}

const corsOptions = {
  origin: function (origin, callback) {
    if (!origin) {
      return callback(null, true);
    }
    const normalized = normalizeOrigin(origin);
    if (allowedOrigins.includes(normalized) || !isProduction) {
      return callback(null, true);
    }
    console.warn(`⚠️ Blocked CORS request from origin: ${origin}`);
    return callback(null, false);
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};

app.use(cors(corsOptions));
app.options('*', cors(corsOptions));

// HTTP request logging
app.use(morgan(isProduction ? 'short' : 'dev'));

// Root API status
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    service: 'AgroFert AI Backend API',
    environment: process.env.NODE_ENV || 'development',
    health: '/health',
  });
});

// Health Check Handler (reports accurate HTTP status based on DB readiness)
const healthHandler = (req, res) => {
  const dbReady = mongoose.connection.readyState === 1 && isConnected();
  const statusCode = dbReady ? 200 : 503;

  res.status(statusCode).json({
    status: dbReady ? 'healthy' : 'unhealthy',
    timestamp: new Date().toISOString(),
    service: 'AgroFert AI Backend API',
    database: dbReady ? 'connected' : 'disconnected',
    uptime: process.uptime(),
  });
};

app.get('/health', healthHandler);
app.get('/api/health', healthHandler);

// Mount routers
app.use('/api/auth', authRoutes);
app.use('/api/crops', cropRoutes);
app.use('/api/recommendations', recommendationRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/fertilizers', fertilizerRoutes);

// Error handling middleware
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

const validateStartupConfig = () => {
  if (isProduction) {
    getJwtSecret();
    sanitizeAndValidateMongoUri(process.env.MONGODB_URI, true);

    const mlUrl = getMlServiceUrl();
    if (!process.env.ML_SERVICE_URL || isLocalMlUrl(mlUrl)) {
      console.warn(
        '⚠️ ML_SERVICE_URL is not set to a deployed HTTPS service URL. Predictions will fall back to the Agronomic Expert Engine.'
      );
    }
  }
};

// Connect to Database and start server
const startServer = async () => {
  try {
    validateStartupConfig();
    await connectDB();

    if (isConnected()) {
      await seedDatabase();
    }

    const server = app.listen(PORT, '0.0.0.0', () => {
      console.log(`🌾 AgroFert AI Backend Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
      if (isProduction && process.env.ML_SERVICE_URL) {
        warmUpMlService();
      }
    });

    const shutdown = async (signal) => {
      console.log(`Received ${signal}. Shutting down gracefully...`);
      server.close(async () => {
        await mongoose.connection.close().catch(() => {});
        process.exit(0);
      });
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));

    // Handle unhandled promise rejections
    process.on('unhandledRejection', (err) => {
      console.error(`Unhandled Rejection Error: ${err.message}`);
    });
  } catch (error) {
    console.error(`❌ Failed to launch server: ${error.message}`);
    process.exit(1);
  }
};

if (require.main === module) {
  startServer();
}

module.exports = app;
