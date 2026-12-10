import dotenv from 'dotenv';
import path from 'path';
import type { EnvConfig } from '../types/env.types';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

export const env: EnvConfig = {
  port: Number(process.env.PORT) || 5000,
  mongoUri:
    process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/vibely_social_chat',
  jwtSecret:
    process.env.JWT_SECRET || 'vibely_dev_access_secret_change_in_production',
  jwtRefreshSecret:
    process.env.JWT_REFRESH_SECRET ||
    'vibely_dev_refresh_secret_change_in_production',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '15m',
  jwtRefreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
};
