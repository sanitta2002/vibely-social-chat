import { HTTP_STATUS } from '../constants/httpStatus';
import { AUTH_MESSAGES, USER_MESSAGES } from '../constants/messages';
import { USER_LIMITS } from '../constants/user.constants';
import type {
  IAuthResponse,
  IAuthTokens,
  IChangePasswordInput,
  ILoginInput,
  IRegisterInput,
} from '../interfaces/auth.interface';
import type { IUserPublic } from '../interfaces/user.interface';
import { AppError } from '../middleware/error.middleware';
import { User } from '../models/User';
import { createTokens, verifyRefreshToken } from '../utils/jwt';

export async function registerUser(
  input: IRegisterInput
): Promise<IAuthResponse> {
  const username = input.username?.trim().toLowerCase();
  const email = input.email?.trim().toLowerCase();
  const password = input.password;
  const displayName = (input.displayName || input.username)?.trim();

  if (!username || !email || !password) {
    throw new AppError(
      AUTH_MESSAGES.MISSING_AUTH_FIELDS,
      HTTP_STATUS.BAD_REQUEST
    );
  }

  if (password.length < USER_LIMITS.PASSWORD_MIN) {
    throw new AppError(
      AUTH_MESSAGES.PASSWORD_TOO_SHORT,
      HTTP_STATUS.BAD_REQUEST
    );
  }

  const existingUser = await User.findOne({ $or: [{ email }, { username }] });
  if (existingUser) {
    const message =
      existingUser.email === email
        ? AUTH_MESSAGES.EMAIL_ALREADY_EXISTS
        : AUTH_MESSAGES.USERNAME_ALREADY_EXISTS;
    throw new AppError(message, HTTP_STATUS.CONFLICT);
  }

  const user = await User.create({
    username,
    email,
    password,
    displayName,
    isOnline: true,
    lastSeen: new Date(),
  });

  const { accessToken, refreshToken } = createTokens(String(user._id));
  user.refreshToken = refreshToken;
  await user.save();

  return {
    user: user.toPublicJSON(),
    accessToken,
    refreshToken,
  };
}

export async function loginUser(input: ILoginInput): Promise<IAuthResponse> {
  const identifier = input.identifier?.trim().toLowerCase();
  const password = input.password;

  if (!identifier || !password) {
    throw new AppError(
      AUTH_MESSAGES.MISSING_LOGIN_FIELDS,
      HTTP_STATUS.BAD_REQUEST
    );
  }

  const user = await User.findOne({
    $or: [{ email: identifier }, { username: identifier }],
  }).select('+password');

  if (!user) {
    throw new AppError(
      AUTH_MESSAGES.INVALID_CREDENTIALS,
      HTTP_STATUS.UNAUTHORIZED
    );
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new AppError(
      AUTH_MESSAGES.INVALID_CREDENTIALS,
      HTTP_STATUS.UNAUTHORIZED
    );
  }

  const { accessToken, refreshToken } = createTokens(String(user._id));
  user.isOnline = true;
  user.lastSeen = new Date();
  user.refreshToken = refreshToken;
  await user.save();

  return {
    user: user.toPublicJSON(),
    accessToken,
    refreshToken,
  };
}

export async function refreshAuthTokens(
  token: string
): Promise<IAuthTokens> {
  if (!token || !token.trim()) {
    throw new AppError(
      AUTH_MESSAGES.REFRESH_TOKEN_REQUIRED,
      HTTP_STATUS.BAD_REQUEST
    );
  }

  let decoded;
  try {
    decoded = verifyRefreshToken(token.trim());
  } catch {
    throw new AppError(
      AUTH_MESSAGES.REFRESH_TOKEN_INVALID,
      HTTP_STATUS.UNAUTHORIZED
    );
  }

  const user = await User.findById(decoded.userId).select('+refreshToken');
  if (!user || user.refreshToken !== token.trim()) {
    throw new AppError(
      AUTH_MESSAGES.REFRESH_TOKEN_INVALID,
      HTTP_STATUS.UNAUTHORIZED
    );
  }

  const newTokens = createTokens(String(user._id));
  user.refreshToken = newTokens.refreshToken;
  await user.save();

  return newTokens;
}

export async function logoutUser(userId: string): Promise<void> {
  await User.findByIdAndUpdate(userId, {
    isOnline: false,
    lastSeen: new Date(),
    refreshToken: '',
  });
}

export async function getCurrentUser(userId: string): Promise<IUserPublic> {
  const user = await User.findById(userId);
  if (!user) {
    throw new AppError(USER_MESSAGES.USER_NOT_FOUND, HTTP_STATUS.NOT_FOUND);
  }
  return user.toPublicJSON();
}

export async function changePassword(
  userId: string,
  input: IChangePasswordInput
): Promise<void> {
  const { currentPassword, newPassword } = input;

  if (!currentPassword || !newPassword) {
    throw new AppError(
      AUTH_MESSAGES.MISSING_PASSWORD_FIELDS,
      HTTP_STATUS.BAD_REQUEST
    );
  }

  if (newPassword.length < USER_LIMITS.PASSWORD_MIN) {
    throw new AppError(
      AUTH_MESSAGES.PASSWORD_TOO_SHORT,
      HTTP_STATUS.BAD_REQUEST
    );
  }

  const user = await User.findById(userId).select('+password');
  if (!user) {
    throw new AppError(USER_MESSAGES.USER_NOT_FOUND, HTTP_STATUS.NOT_FOUND);
  }

  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) {
    throw new AppError(
      AUTH_MESSAGES.CURRENT_PASSWORD_INCORRECT,
      HTTP_STATUS.UNAUTHORIZED
    );
  }

  user.password = newPassword;
  await user.save();
}
