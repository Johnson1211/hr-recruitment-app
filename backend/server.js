const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');
require('dotenv').config();

const sequelize = require('./config/database');
const errorHandler = require('./middleware/errorHandler');

const authRoutes = require('./routes/auth');
const jobRoutes = require('./routes/jobs');
const applicationRoutes = require('./routes/applications');
const interviewRoutes = require('./routes/interviews');
const adminRoutes = require('./routes/admin');
const notificationRoutes = require('./routes/notifications');

const app = express();

// Auto sync DB once on serverless environment
let dbSynced = false;
app.use(async (req, res, next) => {
  if (!dbSynced) {
    try {
      await sequelize.sync();
      dbSynced = true;
    } catch (err) {
      console.error('Database auto-sync notice:', err?.message || err);
    }
  }
  next();
});

// Security middleware
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));
app.use(cors({
  origin: '*',
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: process.env.NODE_ENV === 'development' ? 10000 : 1000,
  message: 'Too many requests from this IP.'
});
app.use('/api/', limiter);

// Static files for uploads
const fs = require('fs');
const uploadPath = process.env.VERCEL 
  ? '/tmp/uploads' 
  : path.join(__dirname, process.env.UPLOAD_DIR || 'uploads');

try {
  if (!fs.existsSync(uploadPath)) {
    fs.mkdirSync(uploadPath, { recursive: true });
  }
} catch (err) {
  console.warn('Upload directory creation skipped:', err.message);
}
app.use('/uploads', express.static(uploadPath));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/interviews', interviewRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/notifications', notificationRoutes);

// Health check
app.get('/api/health', (req, res) => res.json({ status: 'OK', timestamp: new Date() }));

// Error handler
app.use(errorHandler);

// Sync database and start server
const PORT = process.env.PORT || 5000;
if (require.main === module) {
  sequelize.sync({ alter: sequelize.getDialect() !== 'sqlite' && process.env.NODE_ENV === 'development' })
    .then(() => {
      console.log('Database connected & synced.');
      app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
    })
    .catch(err => {
      console.error('Database connection failed:', err);
      process.exit(1);
    });
}

module.exports = app;
