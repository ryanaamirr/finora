import { Link, useLocation } from 'react-router-dom';
import { useAuth, UserState } from '../context/AuthContext';

const moduleLabels: Record<string, string> = {
  admin: 'Admin',
  suppliers: 'Suppliers',
  invoices: 'Invoice Processing',
  create: 'Create Invoice',
};

export function getDefaultModulePath(user: UserState | null) {
  const modules = getAvailableModules(user);
  if (!modules.length) return '/dashboard';
  const first = modules[0];
  return first === 'admin' ? '/admin' : `/${first}`;
}

export function getAvailableModules(user: UserState | null) {
  if (!user) return [];
  if (user.username === 'admin') return ['admin', 'suppliers', 'invoices', 'create'];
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
    <nav className="bg-[var(--surface)] border-b border-[var(--border)] px-6 py-3 shadow-sm">
      <div className="mx-auto flex max-w-7xl gap-3">
        {modules.map(module => {
          const path = module === 'admin' ? '/admin' : `/${module}`;
          const active = location.pathname.startsWith(path);
          return (
            <Link
              key={module}
              to={path}
              className={`rounded-2xl px-4 py-2 text-sm font-semibold ${active ? 'bg-emerald-900 text-white' : 'text-[var(--muted)] hover:bg-[var(--surface-soft)]'}`}
            >
              {moduleLabels[module]}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

export default NavTabs;
