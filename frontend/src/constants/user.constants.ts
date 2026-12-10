import type { GenderOption, LookingForOption } from '../types/user.types';

export const GENDER_LABELS: { value: GenderOption; label: string }[] = [
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
  { value: 'non-binary', label: 'Non-binary' },
  { value: 'prefer-not-to-say', label: 'Prefer not to say' },
];

export const LOOKING_FOR_LABELS: { value: LookingForOption; label: string }[] = [
  { value: 'all', label: 'Everything' },
  { value: 'dating', label: 'Dating' },
  { value: 'friends', label: 'Friends' },
  { value: 'networking', label: 'Networking' },
];

export const SUGGESTED_INTERESTS = [
  'Music',
  'Travel',
  'Coffee',
  'Movies',
  'Gaming',
  'Fitness',
  'Photography',
  'Tech',
  'Foodie',
  'Art',
] as const;
