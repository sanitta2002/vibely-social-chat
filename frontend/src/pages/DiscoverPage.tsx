import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, MessageCircle, Phone, Search, Video } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Avatar } from '../components/ui/Avatar';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { ROUTES } from '../constants/routes.constants';
import { useToast } from '../context/ToastContext';
import { useDebounce } from '../hooks/useDebounce';
import * as userService from '../services/user.service';
import type { UserProfile } from '../types/user.types';

export function DiscoverPage() {
  const toast = useToast();
  const navigate = useNavigate();
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [search, setSearch] = useState('');
  const [onlineOnly, setOnlineOnly] = useState(false);
  const [loading, setLoading] = useState(true);

  const debouncedSearch = useDebounce(search, 350);

  useEffect(() => {
    let active = true;
    setLoading(true);

    userService
      .discoverUsers({ search: debouncedSearch, onlineOnly })
      .then((list) => {
        if (active) setUsers(list);
      })
      .catch((err) => {
        if (active) {
          toast.error(
            err instanceof Error ? err.message : 'Failed to load users.'
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [debouncedSearch, onlineOnly, toast]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <Navbar />

      <main className="mx-auto max-w-6xl px-4 py-8">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">Discover People</h1>
            <p className="text-sm text-slate-400">
              Connect for 1-to-1 chat, voice, or video calls
            </p>
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-800 bg-slate-900 px-3.5 py-2 text-sm text-slate-300">
            <input
              type="checkbox"
              checked={onlineOnly}
              onChange={(e) => setOnlineOnly(e.target.checked)}
              className="accent-violet-500"
            />
            Online only
          </label>
        </div>

        <div className="mb-8">
          <Input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            leftIcon={<Search className="h-4 w-4" />}
            placeholder="Search by name, username, city, or interest..."
          />
        </div>

        {loading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-56 animate-pulse rounded-3xl border border-slate-800 bg-slate-900/50"
              />
            ))}
          </div>
        ) : users.length === 0 ? (
          <Card className="p-12 text-center text-slate-400">
            No users found matching your filters yet.
          </Card>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {users.map((person) => (
              <Card
                key={person.id}
                className="flex flex-col justify-between p-5 transition hover:border-violet-500/40"
              >
                <div>
                  <div className="mb-3 flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <Avatar
                        src={person.avatar}
                        alt={person.displayName}
                        isOnline={person.isOnline}
                      />
                      <div>
                        <h3 className="font-semibold text-white">
                          {person.displayName}
                          {person.age ? `, ${person.age}` : ''}
                        </h3>
                        <p className="text-xs text-slate-400">
                          @{person.username}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        person.isOnline
                          ? 'bg-emerald-500/15 text-emerald-300'
                          : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {person.isOnline ? 'Online' : 'Offline'}
                    </span>
                  </div>

                  {person.location && (
                    <p className="mb-2 flex items-center gap-1 text-xs text-slate-400">
                      <MapPin className="h-3.5 w-3.5" />
                      {person.location}
                    </p>
                  )}

                  <p className="mb-3 line-clamp-2 text-sm text-slate-300">
                    {person.bio || 'Hey there! Let us connect on Vibely.'}
                  </p>

                  {person.interests.length > 0 && (
                    <div className="mb-4 flex flex-wrap gap-1.5">
                      {person.interests.slice(0, 4).map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full bg-slate-800 px-2.5 py-0.5 text-xs text-slate-300"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-3 gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() =>
                      navigate(`${ROUTES.CHAT}?to=${person.username}`)
                    }
                    className="flex items-center justify-center gap-1.5 rounded-xl bg-violet-600/20 py-2 text-xs font-medium text-violet-300 transition hover:bg-violet-600/30"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    Chat
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      navigate(`${ROUTES.CHAT}?to=${person.username}`)
                    }
                    className="flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600/20 py-2 text-xs font-medium text-emerald-300 transition hover:bg-emerald-600/30"
                  >
                    <Phone className="h-3.5 w-3.5" />
                    Audio
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      navigate(`${ROUTES.CHAT}?to=${person.username}`)
                    }
                    className="flex items-center justify-center gap-1.5 rounded-xl bg-pink-600/20 py-2 text-xs font-medium text-pink-300 transition hover:bg-pink-600/30"
                  >
                    <Video className="h-3.5 w-3.5" />
                    Video
                  </button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
export default DiscoverPage;
