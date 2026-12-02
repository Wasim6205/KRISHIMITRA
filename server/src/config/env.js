import dotenv from 'dotenv';

dotenv.config();

const isPlaceholder = (val) => !val || val.startsWith('REPLACE_WITH_');

const normalizeOrigin = (value) => String(value || '').trim().replace(/\/+$/, '');

const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 5000,
  mongodbUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/krishimitra_dev',
  jwtSecret:
    process.env.JWT_SECRET ||
    (process.env.NODE_ENV === 'test' ? 'test-only-jwt-secret-key-at-least-32-chars' : ''),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  allowedOrigins: (process.env.CLIENT_ORIGIN || 'http://localhost:5173')
    .split(',')
    .map(normalizeOrigin)
    .filter(Boolean),
  enableDevSeed: process.env.ENABLE_DEV_SEED === 'true',

  geminiApiKey: isPlaceholder(process.env.GEMINI_API_KEY) ? '' : process.env.GEMINI_API_KEY,
  geminiModel: isPlaceholder(process.env.GEMINI_MODEL)
    ? 'gemini-2.5-flash'
    : process.env.GEMINI_MODEL,

  mandiApiUrl: isPlaceholder(process.env.MANDI_API_URL) ? '' : process.env.MANDI_API_URL,
  mandiApiKey: isPlaceholder(process.env.MANDI_API_KEY) ? '' : process.env.MANDI_API_KEY,

  cloudinaryCloudName: isPlaceholder(process.env.CLOUDINARY_CLOUD_NAME)
    ? ''
    : process.env.CLOUDINARY_CLOUD_NAME,
  cloudinaryApiKey: isPlaceholder(process.env.CLOUDINARY_API_KEY)
    ? ''
    : process.env.CLOUDINARY_API_KEY,
  cloudinaryApiSecret: isPlaceholder(process.env.CLOUDINARY_API_SECRET)
    ? ''
    : process.env.CLOUDINARY_API_SECRET,

  dailyApiKey: isPlaceholder(process.env.DAILY_API_KEY) ? '' : process.env.DAILY_API_KEY,

  razorpayKeyId: isPlaceholder(process.env.RAZORPAY_KEY_ID) ? '' : process.env.RAZORPAY_KEY_ID,
  razorpayKeySecret: isPlaceholder(process.env.RAZORPAY_KEY_SECRET)
    ? ''
    : process.env.RAZORPAY_KEY_SECRET,
  razorpayWebhookSecret: isPlaceholder(process.env.RAZORPAY_WEBHOOK_SECRET)
    ? ''
    : process.env.RAZORPAY_WEBHOOK_SECRET
};

export function validateEnv() {
  if (!env.jwtSecret || env.jwtSecret.length < 32) {
    throw new Error('JWT_SECRET must be set and at least 32 characters long.');
  }
  if (!env.mongodbUri) {
    throw new Error('MONGODB_URI must be configured.');
  }
}

export default env;
