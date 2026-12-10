import type { NextFunction, Response } from 'express';
import { HTTP_STATUS } from '../constants/httpStatus';
import {
  AUTH_MESSAGES,
  MESSAGE_MESSAGES,
  USER_MESSAGES,
} from '../constants/messages';
import type { AuthRequest } from '../interfaces/auth.interface';
import * as messageService from '../services/message.service';
import { sendError, sendSuccess } from '../utils/apiResponse';

export async function getMessages(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.userId) {
      sendError(res, HTTP_STATUS.UNAUTHORIZED, AUTH_MESSAGES.TOKEN_REQUIRED);
      return;
    }

    const otherUserId =
      typeof req.params.userId === 'string' ? req.params.userId : '';
    if (!otherUserId) {
      sendError(res, HTTP_STATUS.BAD_REQUEST, USER_MESSAGES.USER_ID_REQUIRED);
      return;
    }

    const messages = await messageService.getMessageHistory(
      req.userId,
      otherUserId
    );
    sendSuccess(res, HTTP_STATUS.OK, MESSAGE_MESSAGES.FETCHED, {
      messages,
    });
  } catch (error) {
    next(error);
  }
}

export async function sendMessage(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.userId) {
      sendError(res, HTTP_STATUS.UNAUTHORIZED, AUTH_MESSAGES.TOKEN_REQUIRED);
      return;
    }

    const receiverId =
      typeof req.params.userId === 'string' ? req.params.userId : '';
    if (!receiverId) {
      sendError(res, HTTP_STATUS.BAD_REQUEST, USER_MESSAGES.USER_ID_REQUIRED);
      return;
    }

    const { content } = req.body ?? {};
    const message = await messageService.createMessage(
      req.userId,
      receiverId,
      content
    );
    sendSuccess(res, HTTP_STATUS.CREATED, MESSAGE_MESSAGES.SENT, { message });
  } catch (error) {
    next(error);
  }
}
