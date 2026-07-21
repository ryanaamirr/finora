import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getAvailableModules } from '../components/NavTabs';
import Card from '../components/Card';

function Dashboard() {
  const { user } = useAuth();
  const availableModules = getAvailableModules(user);
  const modules = availableModules.map(module => {
    if (module === 'suppliers') return { key: 'suppliers', label: 'Suppliers', path: '/suppliers' };
    if (module === 'invoices') return { key: 'invoices', label: 'Invoice Processing', path: '/invoices' };
    if (module === 'create') return { key: 'create', label: 'Create Invoice', path: '/create' };
    if (module === 'admin') return { key: 'admin', label: 'Admin', path: '/admin' };
    return null;
  }).filter(Boolean) as { key: string; label: string; path: string }[];

  return (
    <div className="space-y-6">
      <header className="rounded-3xl bg-[var(--surface)] p-6 shadow-sm border border-[var(--border)]">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.22em] text-[var(--muted)]">Welcome</p>
            <h1 className="mt-2 text-3xl font-semibold text-[var(--text)]">{user?.name || 'FINORA User'}</h1>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {modules.map(module => (
              <Link key={module.key} to={module.path} className="rounded-2xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-700">
                {module.label}
              </Link>
            ))}
          </div>
        </div>
      </header>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <p className="text-sm uppercase tracking-[0.18em] text-[var(--muted)]">Your rights</p>
          <div className="mt-4 space-y-2 text-sm text-[var(--text)]">
            <div>Create Invoice: {user?.rights.createInvoice ? 'Yes' : 'No'}</div>
            <div>Generate: {user?.rights.generate ? 'Yes' : 'No'}</div>
            <div>Validate: {user?.rights.validate ? 'Yes' : 'No'}</div>
            <div>Approve: {user?.rights.approve ? 'Yes' : 'No'}</div>
            <div>Journalize: {user?.rights.journalize ? 'Yes' : 'No'}</div>
            <div>Suppliers: {user?.rights.enterSuppliers ? 'Yes' : 'No'}</div>
          </div>
        </Card>
        <Card>
          <p className="text-sm uppercase tracking-[0.18em] text-[var(--muted)]">Quick status</p>
          <p className="mt-4 text-[var(--text)]">Choose a module from the top navigation to continue. Your permissions determine which tabs are visible.</p>
        </Card>
        <Card>
          <p className="text-sm uppercase tracking-[0.18em] text-[var(--muted)]">Admin access</p>
          <p className="mt-4 text-[var(--text)]">Admin can manage users, view invoices, and configure permissions.</p>
        </Card>
      </div>
    </div>
  );
}

export default Dashboard;
