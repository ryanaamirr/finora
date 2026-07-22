import { FormEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getDefaultModulePath } from '../components/NavTabs';

function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('00000');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setLoading(true);
    try {
      const user = await login(username, password);
      setError(null);
      const landing = getDefaultModulePath(user);
      navigate(landing);
    } catch (err) {
      setError('Incorrect password');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 relative overflow-hidden">
      {/* Decorative blobs */}
      <div className="absolute -top-32 -left-32 h-96 w-96 rounded-full bg-emerald-400/10 blur-3xl animate-float" />
      <div className="absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-emerald-600/10 blur-3xl animate-float" style={{ animationDelay: '1.5s' }} />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[500px] w-[500px] rounded-full bg-emerald-300/5 blur-3xl" />

      <div className="w-full max-w-md animate-scale-in">
        <div className="glass-strong rounded-3xl p-8 shadow-xl border border-[var(--border)]">
          {/* Brand */}
          <div className="flex items-center gap-3 mb-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-700 text-lg font-bold text-white shadow-md">
              FN
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.24em] text-emerald-700 font-semibold">FINORA</p>
              <p className="text-sm font-medium text-[var(--muted)]">Finance + Supplier Management</p>
            </div>
          </div>

          <h1 className="text-2xl font-bold text-[var(--text)]">Welcome back</h1>
          <p className="mt-1 text-sm text-[var(--muted)]">Select your role and sign in with the demo password.</p>

          <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-[var(--text)]">Username</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]">👤</span>
                <input
                  className="w-full rounded-xl border border-[var(--border)] bg-white/60 backdrop-blur-sm px-10 py-3 text-[var(--text)] placeholder:text-[var(--muted)] focus:outline-none focus:ring-2 focus:ring-emerald-400/50 focus:border-emerald-400 transition-all"
                  placeholder="Enter username"
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-semibold text-[var(--text)]">Password</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]">🔒</span>
                <input
                  type="password"
                  className="w-full rounded-xl border border-[var(--border)] bg-white/60 backdrop-blur-sm px-10 py-3 text-[var(--text)] placeholder:text-[var(--muted)] focus:outline-none focus:ring-2 focus:ring-emerald-400/50 focus:border-emerald-400 transition-all"
                  placeholder="Enter password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                />
              </div>
            </div>

            {error ? (
              <div className="flex items-center gap-2 rounded-xl bg-red-50 border border-red-200/60 px-4 py-3 text-sm text-red-700 animate-slide-in-left">
                <span>⚠️</span>
                <span>{error}</span>
              </div>
            ) : null}

            <button
              type="submit"
              disabled={loading}
              className="group relative w-full overflow-hidden rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 px-4 py-3.5 text-sm font-semibold text-white shadow-md transition-all duration-200 hover:shadow-lg hover:from-emerald-700 hover:to-emerald-600 active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <span className="relative z-10 flex items-center justify-center gap-2">
                {loading ? (
                  <>
                    <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Signing in...
                  </>
                ) : (
                  'Sign In'
                )}
              </span>
              <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-500 group-hover:translate-x-full" />
            </button>
          </form>

          {/* Demo hint */}
          <div className="mt-6 rounded-2xl bg-emerald-50/80 border border-emerald-100/60 p-4 text-xs text-emerald-800">
            <p className="font-semibold mb-1">🔑 Demo credentials</p>
            <p>admin / 00000 · user1–5 / 11111–55555</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;