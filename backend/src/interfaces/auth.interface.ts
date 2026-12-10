import type { Request } from 'express';
import type { IUserPublic } from './user.interface';

export interface IRegisterInput {
  username: string;
  email: string;
  password: string;
  displayName?: string;
}

export interface ILoginInput {
  identifier: string;
  password: string;
}

export interface IChangePasswordInput {
  currentPassword: string;
  newPassword: string;
}

export interface IAuthTokenPayload {
  userId: string;
}

export interface IAuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface IAuthResponse {
  user: IUserPublic;
  accessToken: string;
  refreshToken: string;
}

export interface AuthRequest extends Request {
  userId?: string;
}
