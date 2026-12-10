import type { Response } from 'express';
import type { ApiResponse, HttpStatusCode } from '../types/api.types';

export function sendSuccess<T>(
  res: Response,
  statusCode: HttpStatusCode,
  message: string,
  data?: T
): void {
  const payload: ApiResponse<T> = {
    success: true,
    statusCode,
    message,
    ...(data !== undefined ? { data } : {}),
  };

  res.status(statusCode).json(payload);
}

export function sendError(
  res: Response,
  statusCode: HttpStatusCode,
  message: string
): void {
  const payload: ApiResponse = {
    success: false,
    statusCode,
    message,
  };

  res.status(statusCode).json(payload);
}
