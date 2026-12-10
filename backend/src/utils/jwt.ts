import jwt, { type SignOptions } from 'jsonwebtoken';
import { env } from '../config/env';
import type {
  IAuthTokenPayload,
  IAuthTokens,
} from '../interfaces/auth.interface';

export function createAccessToken(userId: string): string {
  const payload: IAuthTokenPayload = { userId };
  const options: SignOptions = {
    expiresIn: env.jwtExpiresIn as SignOptions['expiresIn'],
  };

  return jwt.sign(payload, env.jwtSecret, options);
}

export function createRefreshToken(userId: string): string {
  const payload: IAuthTokenPayload = { userId };
  const options: SignOptions = {
    expiresIn: env.jwtRefreshExpiresIn as SignOptions['expiresIn'],
  };

  return jwt.sign(payload, env.jwtRefreshSecret, options);
}

export function createTokens(userId: string): IAuthTokens {
  return {
    accessToken: createAccessToken(userId),
    refreshToken: createRefreshToken(userId),
  };
}

export function verifyAccessToken(token: string): IAuthTokenPayload {
  return jwt.verify(token, env.jwtSecret) as IAuthTokenPayload;
}

export function verifyRefreshToken(token: string): IAuthTokenPayload {
  return jwt.verify(token, env.jwtRefreshSecret) as IAuthTokenPayload;
}
