import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

function AppBar() {
  const { user, logout } = useAuth();
  const [avatarError, setAvatarError] = useState(false);

  const initials = user?.name
    .split(' ')
    .map(part => part[0])
    .join('')
    .toUpperCase();

  const handleLogout = () => {
    logout();
  };

  return (
    <header className="glass-strong sticky top-0 z-40 px-6 py-3 shadow-sm animate-fade-in">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-700 text-sm font-bold text-white shadow-md animate-float">
            FN
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-emerald-700 font-semibold">FINORA</p>
            <p className="text-sm font-medium text-[var(--text)]">Finance + Supplier Management</p>
          </div>
        </div>

        {/* User area */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3 rounded-2xl bg-white/60 backdrop-blur-sm border border-[var(--border)] px-4 py-2 shadow-sm">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-600 text-xs font-bold text-white shadow-inner">
              {avatarError ? '?' : initials}
            </div>
            <div className="text-sm leading-tight">
              <p className="font-semibold text-[var(--text)]">{user?.name || 'Guest'}</p>
              <p className="text-xs text-[var(--muted)]">@{user?.username}</p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="group relative overflow-hidden rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 px-4 py-2.5 text-sm font-semibold text-white shadow-md transition-all duration-200 hover:shadow-lg hover:from-emerald-700 hover:to-emerald-600 active:scale-95"
          >
            <span className="relative z-10">Log out</span>
            <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-500 group-hover:translate-x-full" />
          </button>
        </div>
      </div>
    </header>
  );
}

export default AppBar;