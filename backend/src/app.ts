import cors from 'cors';
import express, { type Express } from 'express';
import { env } from './config/env';
import { HTTP_STATUS } from './constants/httpStatus';
import { COMMON_MESSAGES } from './constants/messages';
import { errorHandler, notFoundHandler } from './middleware/error.middleware';
import authRoutes from './routes/auth.routes';
import messageRoutes from './routes/message.routes';
import userRoutes from './routes/user.routes';
import { sendSuccess } from './utils/apiResponse';

export function createApp(): Express {
  const app = express();

  app.use(
    cors({
      origin: env.clientUrl,
      credentials: true,
    })
  );
  app.use(express.json({ limit: '5mb' }));
  app.use(express.urlencoded({ extended: true }));

  app.get('/api/health', (_req, res) => {
    sendSuccess(res, HTTP_STATUS.OK, COMMON_MESSAGES.HEALTH_OK, {
      service: 'vibely-social-chat-api',
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/users', userRoutes);
  app.use('/api/messages', messageRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
