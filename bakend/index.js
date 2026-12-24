const dns = require('dns');
dns.setServers(['8.8.8.8', '8.8.4.4']);

const express = require('express');
const cookieParser = require('cookie-parser');
require('dotenv').config();
const { connectDB } = require('./src/config/database');
const apiRoutes = require('./src/routes/index');
const errorHandler = require('./src/middleware/errorHandler');
const LeaderAuthModel = require('./src/models/leaderAuth.model');
const SupportTicketModel = require('./src/models/supportTicket.model');
const { getDB } = require('./src/config/database');

const app = express();
const PORT = process.env.PORT || 5000;

app.set('trust proxy', 1);

const allowedOrigins = (
  process.env.ALLOWED_ORIGINS ||
  'http://localhost:4444,http://localhost:5173,http://localhost:5174,http://127.0.0.1:4444'
)
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// CORS with credentialed HttpOnly cookie support
app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin && allowedOrigins.includes(origin)) {
    res.header('Access-Control-Allow-Origin', origin);
    res.header('Access-Control-Allow-Credentials', 'true');
    res.header('Vary', 'Origin');
  } else if (!origin) {
    res.header('Access-Control-Allow-Origin', '*');
  }
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  return next();
});

// Routes
app.get('/', (req, res) => {
  res.json({ 
    message: 'Codebug Hackathon API', 
    version: '1.0.0',
    endpoints: {
      health: '/api/health',
      websiteData: '/api/website-data'
    }
  });
});

// API Routes
app.use('/api', apiRoutes);

// Error handler (must be last)
app.use(errorHandler);

// Start server
const startServer = async () => {
  try {
    // Connect to database
    await connectDB();

    // Ensure auth indexes (unique leader email & TTL on revoked_tokens)
    await LeaderAuthModel.ensureIndexes();
    await SupportTicketModel.ensureIndexes();
    await getDB().collection('support_member_otps').createIndex({ expires_at: 1 }, { expireAfterSeconds: 0 });
    await getDB().collection('support_agent_password_otps').createIndex({ expires_at: 1 }, { expireAfterSeconds: 0 });
    await getDB().collection('support_member_otps').createIndex({ email: 1 }, { unique: true });
    
    // Start listening
    app.listen(PORT, (err) => {
      if (err) {
        if (err.code === 'EADDRINUSE') {
          console.error(`❌ Port ${PORT} is already in use. Another backend is probably still running — stop it (Ctrl+C in its terminal) and try again.`);
        } else {
          console.error('❌ Failed to start server:', err);
        }
        process.exit(1);
      }
      console.log(`🚀 Server is running on http://localhost:${PORT}`);
      console.log(`📝 API documentation available at http://localhost:${PORT}/api/health`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();