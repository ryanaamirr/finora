import { Link, useLocation } from 'react-router-dom';
import { useAuth, UserState } from '../context/AuthContext';

const moduleConfig: Record<string, { label: string; icon: string }> = {
  admin:    { label: 'Admin',    icon: '⚙' },
  suppliers:{ label: 'Suppliers', icon: '🏭' },
  invoices: { label: 'Invoice Processing', icon: '📄' },
  create:   { label: 'Create Invoice', icon: '➕' },
  seed:     { label: 'Seed Data', icon: '🌱' },
};

export function getDefaultModulePath(user: UserState | null) {
  const modules = getAvailableModules(user);
  if (!modules.length) return '/dashboard';
  const first = modules[0];
  return first === 'admin' ? '/admin' : `/${first}`;
}

export function getAvailableModules(user: UserState | null) {
  if (!user) return [];
  if (user.username === 'admin') return ['admin', 'suppliers', 'invoices', 'create', 'seed'];
  const rights = user.rights;
  const modules: string[] = [];
  if (rights.enterSuppliers) modules.push('suppliers');
  if (rights.generate || rights.validate || rights.approve || rights.journalize) modules.push('invoices');
  if (rights.createInvoice) modules.push('create');
  return modules;
}

function NavTabs() {
  const { user } = useAuth();
  const location = useLocation();
  const modules = getAvailableModules(user);

  return (
    <nav className="glass-strong border-b border-[var(--border)] px-6 py-2.5 shadow-sm animate-fade-in">
      <div className="mx-auto flex max-w-7xl gap-2 overflow-x-auto">
        {modules.map(module => {
          const cfg = moduleConfig[module];
          const path = module === 'admin' ? '/admin' : `/${module}`;
          const active = location.pathname.startsWith(path);
          return (
            <Link
              key={module}
              to={path}
              className={`group relative flex items-center gap-2 whitespace-nowrap rounded-2xl px-4 py-2 text-sm font-semibold transition-all duration-200 ${
                active
                  ? 'bg-gradient-to-r from-emerald-700 to-emerald-600 text-white shadow-md'
                  : 'text-[var(--muted)] hover:bg-white/60 hover:text-[var(--text)]'
              }`}
            >
              <span className="text-base">{cfg.icon}</span>
              <span>{cfg.label}</span>
              {!active && (
                <span className="absolute inset-0 rounded-2xl bg-gradient-to-r from-emerald-500/0 via-emerald-500/0 to-emerald-500/0 transition-all duration-300 group-hover:from-emerald-500/5 group-hover:via-emerald-500/5 group-hover:to-emerald-500/5" />
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

export default NavTabs;