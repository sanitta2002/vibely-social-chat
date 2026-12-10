import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  Camera,
  Check,
  Lock,
  MapPin,
  ShieldCheck,
  Trash2,
  User as UserIcon,
} from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Avatar } from '../components/ui/Avatar';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import {
  GENDER_LABELS,
  LOOKING_FOR_LABELS,
  SUGGESTED_INTERESTS,
} from '../constants/user.constants';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import * as authService from '../services/auth.service';
import * as userService from '../services/user.service';
import type { GenderOption, LookingForOption } from '../types/user.types';

type ProfileTab = 'profile' | 'security';

export function ProfilePage() {
  const { user, setUser } = useAuth();
  const toast = useToast();

  const [activeTab, setActiveTab] = useState<ProfileTab>('profile');

  const [displayName, setDisplayName] = useState(user?.displayName ?? '');
  const [username, setUsername] = useState(user?.username ?? '');
  const [avatar, setAvatar] = useState(user?.avatar ?? '');
  const [bio, setBio] = useState(user?.bio ?? '');
  const [age, setAge] = useState(user?.age ? String(user.age) : '');
  const [gender, setGender] = useState<GenderOption>(
    user?.gender ?? 'prefer-not-to-say'
  );
  const [lookingFor, setLookingFor] = useState<LookingForOption>(
    user?.lookingFor ?? 'all'
  );
  const [location, setLocation] = useState(user?.location ?? '');
  const [interests, setInterests] = useState<string[]>(user?.interests ?? []);
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  function handleAvatarFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please select a valid image file.');
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      toast.error('Image must be smaller than 2MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setAvatar(reader.result);
        toast.info('Photo selected. Click Save Changes to apply.');
      }
    };
    reader.readAsDataURL(file);
  }

  function toggleInterest(tag: string) {
    setInterests((prev) => {
      if (prev.includes(tag)) return prev.filter((item) => item !== tag);
      if (prev.length >= 10) {
        toast.info('You can select up to 10 interests.');
        return prev;
      }
      return [...prev, tag];
    });
  }

  async function handleSaveProfile(e: FormEvent) {
    e.preventDefault();
    setSavingProfile(true);

    try {
      const updated = await userService.updateMyProfile({
        displayName,
        username,
        avatar,
        bio,
        gender,
        lookingFor,
        location,
        interests,
        ...(age ? { age: Number(age) } : {}),
      });
      setUser(updated);
      toast.success('Profile updated.');
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : 'Failed to update profile.'
      );
    } finally {
      setSavingProfile(false);
    }
  }

  async function handlePasswordChange(e: FormEvent) {
    e.preventDefault();
    setSavingPassword(true);

    try {
      const message = await authService.changePassword({
        currentPassword,
        newPassword,
      });
      toast.success(message);
      setCurrentPassword('');
      setNewPassword('');
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : 'Failed to update password.'
      );
    } finally {
      setSavingPassword(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <Navbar />

      <main className="mx-auto max-w-2xl px-4 py-10">
        <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="group relative">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                title="Change profile photo"
                className="relative block rounded-2xl focus:outline-none focus:ring-2 focus:ring-violet-500"
              >
                <Avatar
                  src={avatar}
                  alt={displayName || 'Profile'}
                  size="lg"
                  isOnline={user?.isOnline}
                />
                <span className="absolute inset-0 flex items-center justify-center rounded-2xl bg-slate-950/60 opacity-0 transition group-hover:opacity-100">
                  <Camera className="h-5 w-5 text-white" />
                </span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleAvatarFileChange}
                className="hidden"
              />
            </div>

            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="text-xl font-semibold tracking-tight text-white">
                  {user?.displayName}
                </h1>
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                    user?.profileCompleted
                      ? 'bg-emerald-500/10 text-emerald-400'
                      : 'bg-amber-500/10 text-amber-300'
                  }`}
                >
                  {user?.profileCompleted ? 'Verified' : 'Incomplete'}
                </span>
              </div>
              <p className="mt-0.5 text-sm text-slate-400">
                @{user?.username} · {user?.email}
              </p>
              <div className="mt-1.5 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1 text-xs font-medium text-violet-400 transition hover:text-violet-300"
                >
                  <Camera className="h-3 w-3" />
                  Change photo
                </button>
                {avatar && (
                  <button
                    type="button"
                    onClick={() => {
                      setAvatar('');
                      toast.info('Photo removed. Click Save Changes to apply.');
                    }}
                    className="inline-flex items-center gap-1 text-xs font-medium text-slate-400 transition hover:text-rose-300"
                  >
                    <Trash2 className="h-3 w-3" />
                    Remove
                  </button>
                )}
                {location && (
                  <span className="flex items-center gap-1 text-xs text-slate-500">
                    <MapPin className="h-3 w-3" />
                    {location}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="inline-flex w-fit rounded-xl border border-slate-800/80 bg-slate-900/60 p-1">
            <button
              type="button"
              onClick={() => setActiveTab('profile')}
              className={`flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-medium transition ${
                activeTab === 'profile'
                  ? 'bg-slate-800 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <UserIcon className="h-3.5 w-3.5" />
              Profile
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('security')}
              className={`flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-medium transition ${
                activeTab === 'security'
                  ? 'bg-slate-800 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Security
            </button>
          </div>
        </div>

        {activeTab === 'profile' ? (
          <form
            onSubmit={handleSaveProfile}
            className="space-y-6 rounded-2xl border border-slate-800/80 bg-slate-900/40 p-6 sm:p-8"
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Display Name"
                type="text"
                required
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
              />
              <Input
                label="Username"
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label className="text-sm font-medium text-slate-300">
                  Bio
                </label>
                <span className="text-xs text-slate-500">{bio.length}/300</span>
              </div>
              <textarea
                rows={3}
                maxLength={300}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Write a short bio..."
                className="w-full resize-none rounded-xl border border-slate-700/80 bg-slate-950/70 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none transition focus:border-violet-500"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <Input
                label="Age"
                type="number"
                min={18}
                max={100}
                value={age}
                onChange={(e) => setAge(e.target.value)}
                placeholder="18+"
              />

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-300">
                  Gender
                </label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value as GenderOption)}
                  className="w-full rounded-xl border border-slate-700/80 bg-slate-950/70 px-3.5 py-2.5 text-sm text-white outline-none transition focus:border-violet-500"
                >
                  {GENDER_LABELS.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-300">
                  Looking For
                </label>
                <select
                  value={lookingFor}
                  onChange={(e) =>
                    setLookingFor(e.target.value as LookingForOption)
                  }
                  className="w-full rounded-xl border border-slate-700/80 bg-slate-950/70 px-3.5 py-2.5 text-sm text-white outline-none transition focus:border-violet-500"
                >
                  {LOOKING_FOR_LABELS.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <Input
              label="Location"
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="City, Country"
            />

            <div>
              <div className="mb-2 flex items-center justify-between">
                <label className="text-sm font-medium text-slate-300">
                  Interests
                </label>
                <span className="text-xs text-slate-500">
                  {interests.length}/10
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {SUGGESTED_INTERESTS.map((tag) => {
                  const selected = interests.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => toggleInterest(tag)}
                      className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-medium transition ${
                        selected
                          ? 'border-violet-500/50 bg-violet-500/15 text-violet-300'
                          : 'border-slate-800 bg-slate-950/50 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                      }`}
                    >
                      {selected && <Check className="h-3 w-3" />}
                      {tag}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex justify-end border-t border-slate-800/80 pt-5">
              <Button type="submit" loading={savingProfile}>
                Save Changes
              </Button>
            </div>
          </form>
        ) : (
          <form
            onSubmit={handlePasswordChange}
            className="space-y-5 rounded-2xl border border-slate-800/80 bg-slate-900/40 p-6 sm:p-8"
          >
            <div className="flex items-center gap-2 text-slate-200">
              <Lock className="h-4 w-4 text-violet-400" />
              <h2 className="text-base font-semibold">Change Password</h2>
            </div>

            <Input
              label="Current Password"
              type="password"
              required
              enablePasswordToggle
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Enter current password"
            />

            <Input
              label="New Password"
              type="password"
              required
              minLength={6}
              enablePasswordToggle
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="At least 6 characters"
            />

            <div className="flex justify-end border-t border-slate-800/80 pt-5">
              <Button type="submit" variant="secondary" loading={savingPassword}>
                Update Password
              </Button>
            </div>
          </form>
        )}
      </main>
    </div>
  );
}
export default ProfilePage;
