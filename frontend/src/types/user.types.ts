export type GenderOption =
  | 'male'
  | 'female'
  | 'non-binary'
  | 'prefer-not-to-say';

export type LookingForOption = 'friends' | 'dating' | 'networking' | 'all';

export interface UserProfile {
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
  lastSeen: string;
  profileCompleted: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface UpdateProfilePayload {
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
