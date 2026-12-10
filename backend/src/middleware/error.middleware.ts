import type { NextFunction, Request, Response } from 'express';
import { HTTP_STATUS } from '../constants/httpStatus';
import { COMMON_MESSAGES } from '../constants/messages';
import type { HttpStatusCode } from '../types/api.types';
import { sendError } from '../utils/apiResponse';

export class AppError extends Error {
  public readonly statusCode: HttpStatusCode;

  constructor(
    message: string,
    statusCode: HttpStatusCode = HTTP_STATUS.INTERNAL_SERVER_ERROR
  ) {
    super(message);
    this.statusCode = statusCode;
    this.name = 'AppError';
  }
}

export function notFoundHandler(_req: Request, res: Response): void {
  sendError(res, HTTP_STATUS.NOT_FOUND, COMMON_MESSAGES.ROUTE_NOT_FOUND);
}

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof AppError) {
    sendError(res, err.statusCode, err.message);
    return;
  }

  if (
    typeof err === 'object' &&
    err !== null &&
    'code' in err &&
    (err as { code?: unknown }).code === 11000
  ) {
    const keyValue = (err as { keyValue?: Record<string, unknown> }).keyValue;
    const field = keyValue ? Object.keys(keyValue)[0] : 'Field';
    sendError(res, HTTP_STATUS.CONFLICT, `${field} is already taken.`);
    return;
  }

  if (err.name === 'ValidationError') {
    sendError(res, HTTP_STATUS.BAD_REQUEST, err.message);
    return;
  }

  if (err.name === 'CastError') {
    sendError(res, HTTP_STATUS.BAD_REQUEST, COMMON_MESSAGES.INVALID_RESOURCE_ID);
    return;
  }

  console.error('Unhandled error:', err);
  sendError(
    res,
    HTTP_STATUS.INTERNAL_SERVER_ERROR,
    COMMON_MESSAGES.INTERNAL_ERROR
  );
}
