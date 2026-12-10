export const AUTH_MESSAGES = {
  REGISTER_SUCCESS: 'Account created successfully.',
  LOGIN_SUCCESS: 'Logged in successfully.',
  LOGOUT_SUCCESS: 'Logged out successfully.',
  TOKEN_REFRESHED: 'Token refreshed successfully.',
  PASSWORD_UPDATED: 'Password updated successfully.',
  PROFILE_FETCHED: 'User profile fetched successfully.',
  INVALID_CREDENTIALS: 'Invalid email/username or password.',
  MISSING_AUTH_FIELDS: 'Username, email, and password are required.',
  MISSING_LOGIN_FIELDS: 'Email/username and password are required.',
  MISSING_PASSWORD_FIELDS: 'Current password and new password are required.',
  PASSWORD_TOO_SHORT: 'Password must be at least 6 characters long.',
  CURRENT_PASSWORD_INCORRECT: 'Current password is incorrect.',
  EMAIL_ALREADY_EXISTS: 'Email is already registered.',
  USERNAME_ALREADY_EXISTS: 'Username is already registered.',
  TOKEN_REQUIRED: 'Authentication required. Please provide a Bearer token.',
  TOKEN_INVALID: 'Invalid or expired access token. Please log in again.',
  REFRESH_TOKEN_REQUIRED: 'Refresh token is required.',
  REFRESH_TOKEN_INVALID: 'Invalid or expired refresh token. Please log in again.',
  ACCOUNT_NOT_FOUND: 'User account not found.',
} as const;

export const USER_MESSAGES = {
  PROFILE_FETCHED: 'User profile fetched successfully.',
  PROFILE_UPDATED: 'Profile updated successfully.',
  USERS_FETCHED: 'Users fetched successfully.',
  USER_NOT_FOUND: 'User not found.',
  USER_ID_REQUIRED: 'User ID is required.',
  USERNAME_TAKEN: 'Username is already taken.',
  INVALID_GENDER: 'Invalid gender option.',
  INVALID_LOOKING_FOR: 'Invalid lookingFor option.',
  INVALID_AGE: 'Age must be a number between 18 and 100.',
  INVALID_INTERESTS: 'Interests must be an array of strings.',
} as const;

export const COMMON_MESSAGES = {
  HEALTH_OK: 'Server is running.',
  ROUTE_NOT_FOUND: 'Route not found.',
  INVALID_RESOURCE_ID: 'Invalid ID format.',
  INTERNAL_ERROR: 'Something went wrong. Please try again.',
} as const;

export const MESSAGE_MESSAGES = {
  FETCHED: 'Messages fetched successfully.',
  SENT: 'Message sent successfully.',
  CONTENT_REQUIRED: 'Message content is required.',
} as const;
