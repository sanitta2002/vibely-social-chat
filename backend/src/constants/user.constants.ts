export const GENDER_OPTIONS = [
  'male',
  'female',
  'non-binary',
  'prefer-not-to-say',
] as const;

export const LOOKING_FOR_OPTIONS = [
  'friends',
  'dating',
  'networking',
  'all',
] as const;

export const USER_LIMITS = {
  USERNAME_MIN: 3,
  USERNAME_MAX: 30,
  DISPLAY_NAME_MIN: 2,
  DISPLAY_NAME_MAX: 50,
  PASSWORD_MIN: 6,
  BIO_MAX: 300,
  LOCATION_MAX: 80,
  AGE_MIN: 18,
  AGE_MAX: 100,
  INTERESTS_MAX: 10,
  DISCOVER_RESULTS_LIMIT: 50,
} as const;

export const USER_PATTERNS = {
  USERNAME: /^[a-z0-9_]+$/,
  EMAIL: /^\S+@\S+\.\S+$/,
} as const;
