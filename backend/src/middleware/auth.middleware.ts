import type { NextFunction, Response } from 'express';
import { HTTP_STATUS } from '../constants/httpStatus';
import { AUTH_MESSAGES } from '../constants/messages';
import type { AuthRequest } from '../interfaces/auth.interface';
import { User } from '../models/User';
import { sendError } from '../utils/apiResponse';
import { verifyAccessToken } from '../utils/jwt';

export async function protect(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      sendError(res, HTTP_STATUS.UNAUTHORIZED, AUTH_MESSAGES.TOKEN_REQUIRED);
      return;
    }

    const token = authHeader.split(' ')[1];
    if (!token) {
      sendError(res, HTTP_STATUS.UNAUTHORIZED, AUTH_MESSAGES.TOKEN_REQUIRED);
      return;
    }

    const decoded = verifyAccessToken(token);

    const userExists = await User.exists({ _id: decoded.userId });
    if (!userExists) {
      sendError(res, HTTP_STATUS.UNAUTHORIZED, AUTH_MESSAGES.ACCOUNT_NOT_FOUND);
      return;
    }

    req.userId = decoded.userId;
    next();
  } catch {
    sendError(res, HTTP_STATUS.UNAUTHORIZED, AUTH_MESSAGES.TOKEN_INVALID);
  }
}
