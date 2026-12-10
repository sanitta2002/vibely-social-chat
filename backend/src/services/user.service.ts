import { HTTP_STATUS } from '../constants/httpStatus';
import { USER_MESSAGES } from '../constants/messages';
import { USER_LIMITS } from '../constants/user.constants';
import type {
  IDiscoverUsersFilters,
  IUserPublic,
  IUserUpdateInput,
} from '../interfaces/user.interface';
import { AppError } from '../middleware/error.middleware';
import { User } from '../models/User';

export async function getUserById(userId: string): Promise<IUserPublic> {
  const user = await User.findById(userId);
  if (!user) {
    throw new AppError(USER_MESSAGES.USER_NOT_FOUND, HTTP_STATUS.NOT_FOUND);
  }
  return user.toPublicJSON();
}

export async function updateUserProfile(
  userId: string,
  updates: IUserUpdateInput
): Promise<IUserPublic> {
  const user = await User.findById(userId);
  if (!user) {
    throw new AppError(USER_MESSAGES.USER_NOT_FOUND, HTTP_STATUS.NOT_FOUND);
  }

  if (updates.username !== undefined) {
    const normalized = updates.username.trim().toLowerCase();
    if (normalized !== user.username) {
      const taken = await User.exists({
        username: normalized,
        _id: { $ne: userId },
      });
      if (taken) {
        throw new AppError(USER_MESSAGES.USERNAME_TAKEN, HTTP_STATUS.CONFLICT);
      }
      user.username = normalized;
    }
  }

  if (updates.displayName !== undefined) {
    user.displayName = updates.displayName.trim();
  }
  if (updates.avatar !== undefined) user.avatar = updates.avatar.trim();
  if (updates.bio !== undefined) user.bio = updates.bio.trim();
  if (updates.gender !== undefined) user.gender = updates.gender;
  if (updates.lookingFor !== undefined) user.lookingFor = updates.lookingFor;
  if (updates.age !== undefined) user.age = updates.age;
  if (updates.location !== undefined) user.location = updates.location.trim();

  if (updates.interests !== undefined) {
    user.interests = updates.interests
      .map((item) => item.trim())
      .filter((item) => item.length > 0)
      .slice(0, USER_LIMITS.INTERESTS_MAX);
  }

  user.profileCompleted = Boolean(
    user.displayName && (user.bio || user.interests.length > 0)
  );

  await user.save();
  return user.toPublicJSON();
}

export async function discoverUsers(
  currentUserId: string,
  filters: IDiscoverUsersFilters = {}
): Promise<IUserPublic[]> {
  const query: Record<string, unknown> = {
    _id: { $ne: currentUserId },
  };

  if (filters.lookingFor && filters.lookingFor !== 'all') {
    query.lookingFor = { $in: [filters.lookingFor, 'all'] };
  }

  if (filters.onlineOnly) {
    query.isOnline = true;
  }

  if (filters.search && filters.search.trim()) {
    const escaped = filters.search
      .trim()
      .replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, 'i');
    query.$or = [
      { username: regex },
      { displayName: regex },
      { bio: regex },
      { interests: regex },
      { location: regex },
    ];
  }

  const users = await User.find(query)
    .sort({ isOnline: -1, lastSeen: -1 })
    .limit(USER_LIMITS.DISCOVER_RESULTS_LIMIT);

  return users.map((user) => user.toPublicJSON());
}
