import type { NextFunction, Response } from 'express';
import { HTTP_STATUS } from '../constants/httpStatus';
import { AUTH_MESSAGES, USER_MESSAGES } from '../constants/messages';
import {
  GENDER_OPTIONS,
  LOOKING_FOR_OPTIONS,
  USER_LIMITS,
} from '../constants/user.constants';
import type { AuthRequest } from '../interfaces/auth.interface';
import type { IUserUpdateInput } from '../interfaces/user.interface';
import { AppError } from '../middleware/error.middleware';
import * as userService from '../services/user.service';
import type { GenderOption, LookingForOption } from '../types/user.types';
import { sendSuccess } from '../utils/apiResponse';

const ALLOWED_GENDERS = new Set<string>(GENDER_OPTIONS);
const ALLOWED_LOOKING_FOR = new Set<string>(LOOKING_FOR_OPTIONS);

function requireUserId(req: AuthRequest): string {
  if (!req.userId) {
    throw new AppError(AUTH_MESSAGES.TOKEN_REQUIRED, HTTP_STATUS.UNAUTHORIZED);
  }
  return req.userId;
}

export async function getMyProfile(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = requireUserId(req);
    const user = await userService.getUserById(userId);

    sendSuccess(res, HTTP_STATUS.OK, USER_MESSAGES.PROFILE_FETCHED, { user });
  } catch (error) {
    next(error);
  }
}

export async function updateMyProfile(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = requireUserId(req);
    const body = req.body ?? {};
    const updates: IUserUpdateInput = {};

    if (typeof body.username === 'string') updates.username = body.username;
    if (typeof body.displayName === 'string') updates.displayName = body.displayName;
    if (typeof body.avatar === 'string') updates.avatar = body.avatar;
    if (typeof body.bio === 'string') updates.bio = body.bio;
    if (typeof body.location === 'string') updates.location = body.location;

    if (body.gender !== undefined) {
      if (typeof body.gender !== 'string' || !ALLOWED_GENDERS.has(body.gender)) {
        throw new AppError(USER_MESSAGES.INVALID_GENDER, HTTP_STATUS.BAD_REQUEST);
      }
      updates.gender = body.gender as GenderOption;
    }

    if (body.lookingFor !== undefined) {
      if (
        typeof body.lookingFor !== 'string' ||
        !ALLOWED_LOOKING_FOR.has(body.lookingFor)
      ) {
        throw new AppError(
          USER_MESSAGES.INVALID_LOOKING_FOR,
          HTTP_STATUS.BAD_REQUEST
        );
      }
      updates.lookingFor = body.lookingFor as LookingForOption;
    }

    if (body.age !== undefined && body.age !== null && body.age !== '') {
      const parsedAge = Number(body.age);
      if (
        !Number.isFinite(parsedAge) ||
        parsedAge < USER_LIMITS.AGE_MIN ||
        parsedAge > USER_LIMITS.AGE_MAX
      ) {
        throw new AppError(USER_MESSAGES.INVALID_AGE, HTTP_STATUS.BAD_REQUEST);
      }
      updates.age = parsedAge;
    }

    if (body.interests !== undefined) {
      if (!Array.isArray(body.interests)) {
        throw new AppError(
          USER_MESSAGES.INVALID_INTERESTS,
          HTTP_STATUS.BAD_REQUEST
        );
      }
      updates.interests = body.interests.filter(
        (item: unknown): item is string => typeof item === 'string'
      );
    }

    const user = await userService.updateUserProfile(userId, updates);
    sendSuccess(res, HTTP_STATUS.OK, USER_MESSAGES.PROFILE_UPDATED, { user });
  } catch (error) {
    next(error);
  }
}

export async function listUsers(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = requireUserId(req);

    const search =
      typeof req.query.search === 'string' ? req.query.search : undefined;
    const lookingForRaw =
      typeof req.query.lookingFor === 'string'
        ? req.query.lookingFor
        : undefined;
    const onlineOnly = req.query.onlineOnly === 'true';

    const lookingFor =
      lookingForRaw && ALLOWED_LOOKING_FOR.has(lookingForRaw)
        ? (lookingForRaw as LookingForOption)
        : undefined;

    const users = await userService.discoverUsers(userId, {
      search,
      lookingFor,
      onlineOnly,
    });

    sendSuccess(res, HTTP_STATUS.OK, USER_MESSAGES.USERS_FETCHED, { users });
  } catch (error) {
    next(error);
  }
}

export async function getProfileById(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const id = typeof req.params.id === 'string' ? req.params.id : '';
    if (!id) {
      throw new AppError(
        USER_MESSAGES.USER_ID_REQUIRED,
        HTTP_STATUS.BAD_REQUEST
      );
    }

    const user = await userService.getUserById(id);
    sendSuccess(res, HTTP_STATUS.OK, USER_MESSAGES.PROFILE_FETCHED, { user });
  } catch (error) {
    next(error);
  }
}
