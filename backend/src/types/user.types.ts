import {
  GENDER_OPTIONS,
  LOOKING_FOR_OPTIONS,
} from '../constants/user.constants';

export type GenderOption = (typeof GENDER_OPTIONS)[number];
export type LookingForOption = (typeof LOOKING_FOR_OPTIONS)[number];
