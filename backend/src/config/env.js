require('dotenv').config();

const config = {
  // Server Configuration
  env: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT || '3000', 10),
  
  // Database Configuration
  mongodb: {
    uri: process.env.MONGODB_URI || 'mongodb://localhost:27017/health_settings',
    options: {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    },
  },
  
  // JWT Configuration
  jwt: {
    secret: process.env.JWT_SECRET || 'your-secret-key-change-this-in-production',
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    algorithm: 'HS256',
  },
  
  // CORS Configuration
  cors: {
    origin: process.env.ALLOWED_ORIGINS 
      ? process.env.ALLOWED_ORIGINS.split(',')
      : ['http://localhost:19000', 'http://localhost:19001', 'http://localhost:19002'],
    credentials: true,
  },
  
  // Rate Limiting Configuration
  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000', 10), // 15 minutes
    maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100', 10),
    authWindowMs: 900000, // 15 minutes for auth endpoints
    authMaxRequests: 5, // 5 attempts per window
  },
  
  // Bcrypt Configuration
  bcrypt: {
    saltRounds: 12,
  },
  
  // Logging Configuration
  logging: {
    level: process.env.LOG_LEVEL || 'info',
    directory: process.env.LOG_DIRECTORY || 'logs',
  },
  
  // Cache Configuration
  cache: {
    ttl: 600, // 10 minutes in seconds
    checkPeriod: 120, // Check for expired keys every 2 minutes
  },
  
  // Pagination Configuration
  pagination: {
    defaultLimit: 20,
    maxLimit: 100,
  },
  
  // File Upload Configuration (if needed in future)
  upload: {
    maxFileSize: 5 * 1024 * 1024, // 5MB
    allowedMimeTypes: ['image/jpeg', 'image/png', 'image/jpg'],
  },
  
  // Email Configuration (if needed in future)
  email: {
    from: process.env.EMAIL_FROM || 'noreply@healthapp.com',
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.EMAIL_PORT || '587', 10),
    secure: process.env.EMAIL_SECURE === 'true',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  },
  
  // Security Configuration
  security: {
    passwordMinLength: 8,
    passwordMaxLength: 128,
    sessionTimeout: 7 * 24 * 60 * 60 * 1000, // 7 days in milliseconds
    maxLoginAttempts: 5,
    lockoutDuration: 15 * 60 * 1000, // 15 minutes
  },
  
  // Feature Flags
  features: {
    enableEmailNotifications: process.env.ENABLE_EMAIL_NOTIFICATIONS === 'true',
    enableSMSNotifications: process.env.ENABLE_SMS_NOTIFICATIONS === 'true',
    enableAuditLogs: process.env.ENABLE_AUDIT_LOGS !== 'false', // Default true
    enableCaching: process.env.ENABLE_CACHING !== 'false', // Default true
  },
  
  // API Configuration
  api: {
    prefix: '/api',
    version: 'v1',
    timeout: 30000, // 30 seconds
  },
};

// Validation function
function validateConfig() {
  const required = [
    'JWT_SECRET',
    'MONGODB_URI',
  ];
  
  const missing = required.filter(key => !process.env[key]);
  
  if (missing.length > 0 && config.env === 'production') {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  }
  
  if (config.jwt.secret === 'your-secret-key-change-this-in-production' && config.env === 'production') {
    throw new Error('JWT_SECRET must be changed in production!');
  }
}

// Validate on import
if (config.env !== 'test') {
  validateConfig();
}

module.exports = config;