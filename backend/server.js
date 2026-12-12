const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const dotenv = require('dotenv');
const mongoose = require('mongoose');

// Load environment variables
dotenv.config();

const { connectDB, isConnected } = require('./config/db');
const seedDatabase = require('./utils/seedData');
const errorHandler = require('./middleware/errorHandler');
const { getJwtSecret } = require('./utils/jwtSecret');
const { warmUpMlService } = require('./utils/mlService');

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

app.use(
  cors({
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
  })
);

// HTTP request logging
app.use(morgan(isProduction ? 'short' : 'dev'));

// Root API status
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    service: 'AgroFert AI Backend API',
    environment: process.env.NODE_ENV || 'development',
    health: '/api/health',
  });
});

// Health Check API
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    service: 'AgroFert AI Backend API',
    database: isConnected() ? 'connected' : 'disconnected',
    uptime: process.uptime(),
  });
});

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

// Connect to Database and start server
const startServer = async () => {
  try {
    if (isProduction) {
      getJwtSecret();
    }

    await connectDB();

    if (isConnected()) {
      await seedDatabase();
    }

    const server = app.listen(PORT, '0.0.0.0', () => {
      console.log(`🌾 AgroFert AI Backend Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
      if (isProduction) {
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
