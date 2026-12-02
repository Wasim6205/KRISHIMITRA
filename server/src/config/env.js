import dotenv from 'dotenv';

dotenv.config();

const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 5001,
  mongodbUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/krishimitra_dev',
  jwtSecret: process.env.JWT_SECRET || (process.env.NODE_ENV === 'test' ? 'test-only-jwt-secret-key-at-least-32-chars' : ''),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  enableDevSeed: process.env.ENABLE_DEV_SEED === 'true'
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
