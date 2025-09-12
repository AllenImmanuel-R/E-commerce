import dotenv from 'dotenv';

dotenv.config();

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT || 3001),
  mongoUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/pixel_shelf',
  jwtSecret: process.env.JWT_SECRET || 'dev-secret-change-me',
  // Email configuration
  emailHost: process.env.EMAIL_HOST || 'smtp.ethereal.email',
  emailPort: Number(process.env.EMAIL_PORT || 587),
  emailSecure: process.env.EMAIL_SECURE === 'true',
  emailUser: process.env.EMAIL_USER || '',
  emailPassword: process.env.EMAIL_PASSWORD || '',
  // For development, we can use a test account
  useTestEmail: process.env.USE_TEST_EMAIL === 'true' || process.env.NODE_ENV === 'development',
};


