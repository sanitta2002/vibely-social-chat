import type { NextFunction, Response } from 'express';
import { HTTP_STATUS } from '../constants/httpStatus';
import { AUTH_MESSAGES } from '../constants/messages';
import type { AuthRequest } from '../interfaces/auth.interface';
import * as authService from '../services/auth.service';
import { sendError, sendSuccess } from '../utils/apiResponse';

export async function register(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { username, email, password, displayName } = req.body ?? {};
    const result = await authService.registerUser({
      username,
      email,
      password,
      displayName,
    });

    sendSuccess(
      res,
      HTTP_STATUS.CREATED,
      AUTH_MESSAGES.REGISTER_SUCCESS,
      result
    );
  } catch (error) {
    next(error);
  }
}

export async function login(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { identifier, email, username, password } = req.body ?? {};
    const result = await authService.loginUser({
      identifier: identifier || email || username,
      password,
    });

    sendSuccess(res, HTTP_STATUS.OK, AUTH_MESSAGES.LOGIN_SUCCESS, result);
  } catch (error) {
    next(error);
  }
}

export async function refreshToken(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { refreshToken: token } = req.body ?? {};
    const tokens = await authService.refreshAuthTokens(token);

    sendSuccess(res, HTTP_STATUS.OK, AUTH_MESSAGES.TOKEN_REFRESHED, tokens);
  } catch (error) {
    next(error);
  }
}

export async function logout(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.userId) {
      sendError(res, HTTP_STATUS.UNAUTHORIZED, AUTH_MESSAGES.TOKEN_REQUIRED);
      return;
    }

    await authService.logoutUser(req.userId);
    sendSuccess(res, HTTP_STATUS.OK, AUTH_MESSAGES.LOGOUT_SUCCESS);
  } catch (error) {
    next(error);
  }
}

export async function getMe(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.userId) {
      sendError(res, HTTP_STATUS.UNAUTHORIZED, AUTH_MESSAGES.TOKEN_REQUIRED);
      return;
    }

    const user = await authService.getCurrentUser(req.userId);
    sendSuccess(res, HTTP_STATUS.OK, AUTH_MESSAGES.PROFILE_FETCHED, { user });
  } catch (error) {
    next(error);
  }
}

export async function updatePassword(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.userId) {
      sendError(res, HTTP_STATUS.UNAUTHORIZED, AUTH_MESSAGES.TOKEN_REQUIRED);
      return;
    }

    const { currentPassword, newPassword } = req.body ?? {};
    await authService.changePassword(req.userId, {
      currentPassword,
      newPassword,
    });

    sendSuccess(res, HTTP_STATUS.OK, AUTH_MESSAGES.PASSWORD_UPDATED);
  } catch (error) {
    next(error);
  }
}
