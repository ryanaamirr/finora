import { useAuth } from '../context/AuthContext';

function AppBar() {
  const { user, logout } = useAuth();
  const initials = user?.name
    .split(' ')
    .map(part => part[0])
    .join('')
    .toUpperCase();

  return (
    <header className="bg-gradient-to-r from-[#DFF7E5] via-[#B8EBC0] to-[#71B782] px-6 py-4 text-[var(--text)] shadow-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--surface)] text-lg font-bold">FN</div>
          <div>
            <p className="text-xs uppercase tracking-[0.22em] text-[var(--muted)]">FINORA</p>
            <p className="text-lg font-semibold">Finance + Supplier Management</p>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)]/90 px-4 py-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--surface-soft)] text-[var(--text)] font-semibold">{initials}</div>
          <div className="text-sm">
            <p className="font-semibold">{user?.name || 'Guest'}</p>
            <p className="text-[var(--muted)]">{user?.username}</p>
          </div>
          <button onClick={logout} className="rounded-xl bg-[var(--primary-dark)] px-3 py-2 text-sm text-white hover:bg-emerald-800">
            Log out
          </button>
        </div>
      </div>
    </header>
  );
}

export default AppBar;
