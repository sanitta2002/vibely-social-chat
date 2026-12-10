import type { Document } from 'mongoose';
import type { GenderOption, LookingForOption } from '../types/user.types';

export interface IUserPublic {
  id: string;
  username: string;
  email: string;
  displayName: string;
  avatar: string;
  bio: string;
  gender: GenderOption;
  lookingFor: LookingForOption;
  age?: number;
  location: string;
  interests: string[];
  isOnline: boolean;
  lastSeen: Date;
  profileCompleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface IUserDocument extends Document {
  username: string;
  email: string;
  password: string;
  displayName: string;
  avatar: string;
  bio: string;
  gender: GenderOption;
  lookingFor: LookingForOption;
  age?: number;
  location: string;
  interests: string[];
  isOnline: boolean;
  lastSeen: Date;
  profileCompleted: boolean;
  refreshToken?: string;
  createdAt: Date;
  updatedAt: Date;
  comparePassword(candidatePassword: string): Promise<boolean>;
  toPublicJSON(): IUserPublic;
}

export interface IUserUpdateInput {
  username?: string;
  displayName?: string;
  avatar?: string;
  bio?: string;
  gender?: GenderOption;
  lookingFor?: LookingForOption;
  age?: number;
  location?: string;
  interests?: string[];
}

export interface IDiscoverUsersFilters {
  search?: string;
  lookingFor?: LookingForOption;
  onlineOnly?: boolean;
}
