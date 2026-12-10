import bcrypt from 'bcryptjs';
import mongoose, { type Model, Schema } from 'mongoose';
import {
  GENDER_OPTIONS,
  LOOKING_FOR_OPTIONS,
  USER_LIMITS,
  USER_PATTERNS,
} from '../constants/user.constants';
import type { IUserDocument, IUserPublic } from '../interfaces/user.interface';

const userSchema = new Schema<IUserDocument>(
  {
    username: {
      type: String,
      required: [true, 'Username is required'],
      unique: true,
      trim: true,
      lowercase: true,
      minlength: [USER_LIMITS.USERNAME_MIN, 'Username is too short'],
      maxlength: [USER_LIMITS.USERNAME_MAX, 'Username is too long'],
      match: [USER_PATTERNS.USERNAME, 'Username format is invalid'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      trim: true,
      lowercase: true,
      match: [USER_PATTERNS.EMAIL, 'Email format is invalid'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [USER_LIMITS.PASSWORD_MIN, 'Password is too short'],
      select: false,
    },
    displayName: {
      type: String,
      required: [true, 'Display name is required'],
      trim: true,
      minlength: [USER_LIMITS.DISPLAY_NAME_MIN, 'Display name is too short'],
      maxlength: [USER_LIMITS.DISPLAY_NAME_MAX, 'Display name is too long'],
    },
    avatar: {
      type: String,
      default: '',
      trim: true,
    },
    bio: {
      type: String,
      default: '',
      maxlength: [USER_LIMITS.BIO_MAX, 'Bio is too long'],
      trim: true,
    },
    gender: {
      type: String,
      enum: GENDER_OPTIONS,
      default: 'prefer-not-to-say',
    },
    lookingFor: {
      type: String,
      enum: LOOKING_FOR_OPTIONS,
      default: 'all',
    },
    age: {
      type: Number,
      min: [USER_LIMITS.AGE_MIN, 'Minimum age is 18'],
      max: [USER_LIMITS.AGE_MAX, 'Maximum age is 100'],
    },
    location: {
      type: String,
      default: '',
      maxlength: [USER_LIMITS.LOCATION_MAX, 'Location is too long'],
      trim: true,
    },
    interests: {
      type: [String],
      default: [],
      validate: {
        validator: (items: string[]) => items.length <= USER_LIMITS.INTERESTS_MAX,
        message: 'Maximum 10 interests allowed',
      },
    },
    isOnline: {
      type: Boolean,
      default: false,
    },
    lastSeen: {
      type: Date,
      default: Date.now,
    },
    profileCompleted: {
      type: Boolean,
      default: false,
    },
    refreshToken: {
      type: String,
      default: '',
      select: false,
    },
  },
  {
    timestamps: true,
  }
);

userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

userSchema.methods.comparePassword = async function (
  candidatePassword: string
): Promise<boolean> {
  return bcrypt.compare(candidatePassword, this.password);
};

userSchema.methods.toPublicJSON = function (): IUserPublic {
  return {
    id: String(this._id),
    username: this.username,
    email: this.email,
    displayName: this.displayName,
    avatar: this.avatar,
    bio: this.bio,
    gender: this.gender,
    lookingFor: this.lookingFor,
    age: this.age,
    location: this.location,
    interests: this.interests,
    isOnline: this.isOnline,
    lastSeen: this.lastSeen,
    profileCompleted: this.profileCompleted,
    createdAt: this.createdAt,
    updatedAt: this.updatedAt,
  };
};

export const User: Model<IUserDocument> =
  (mongoose.models.User as Model<IUserDocument>) ||
  mongoose.model<IUserDocument>('User', userSchema);
