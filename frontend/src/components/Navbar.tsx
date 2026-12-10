import {
  Compass,
  LogOut,
  MessageCircle,
  Sparkles,
  User as UserIcon,
} from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ROUTES } from '../constants/routes.constants';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Avatar } from './ui/Avatar';
import { Button } from './ui/Button';

const NAV_ITEMS = [
  { to: ROUTES.DISCOVER, label: 'Discover', icon: Compass },
  { to: ROUTES.CHAT, label: 'Chat', icon: MessageCircle },
  { to: ROUTES.PROFILE, label: 'Profile', icon: UserIcon },
] as const;

export function Navbar() {
  const { user, logout } = useAuth();
  const toast = useToast();
  const location = useLocation();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    toast.info('Logged out successfully.');
    navigate(ROUTES.LOGIN);
  }

  return (
    <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-slate-950/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link to={ROUTES.DISCOVER} className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-pink-500 text-white shadow-lg shadow-violet-500/25">
            <Sparkles className="h-5 w-5" />
          </span>
          <span className="text-xl font-bold tracking-tight text-white">
            Vibely
          </span>
        </Link>

        <nav className="flex items-center gap-2">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => {
            const active = location.pathname === to;
            return (
              <Link
                key={to}
                to={to}
                className={`flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium transition ${
                  active
                    ? 'bg-violet-500/20 text-violet-300'
                    : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span className="hidden sm:inline">{label}</span>
              </Link>
            );
          })}

          <div className="mx-1 h-5 w-px bg-slate-800" />

          {user && (
            <div className="hidden items-center gap-2 text-sm text-slate-300 md:flex">
              <Avatar
                src={user.avatar}
                alt={user.displayName}
                size="sm"
                isOnline={user.isOnline}
              />
              <span>{user.displayName}</span>
            </div>
          )}

          <Button
            type="button"
            variant="danger"
            onClick={handleLogout}
            className="!px-3 !py-2"
          >
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline">Logout</span>
          </Button>
        </nav>
      </div>
    </header>
  );
}

export function AuthBrandHeader() {
  return (
    <div className="mb-8 flex flex-col items-center text-center">
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-pink-500 text-white shadow-xl shadow-violet-500/30">
        <MessageCircle className="h-6 w-6" />
      </div>
      <h1 className="text-2xl font-bold tracking-tight text-white">Vibely</h1>
      <p className="mt-1 text-sm text-slate-400">
        Real-time social chat, audio & video connections
      </p>
    </div>
  );
}
