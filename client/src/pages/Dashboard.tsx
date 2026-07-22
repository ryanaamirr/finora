import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getAvailableModules } from '../components/NavTabs';
import Card from '../components/Card';
import { invoicesApi } from '../api/invoices';
import { suppliersApi } from '../api/suppliers';

const money = (n: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n || 0);

function Dashboard() {
  const { user } = useAuth();
  const [inv, setInv] = useState<{ amount?: number; status?: string }[]>([]);
  const [supCount, setSupCount] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    (async () => {
      const [i, s] = await Promise.all([
        invoicesApi.list().catch(() => ({ ok: false })),
        suppliersApi.list().catch(() => ({ ok: false })),
      ]);
      if (!alive) return;
      if (i?.ok) setInv(i.invoices || []);
      if (s?.ok) setSupCount((s.suppliers || []).length);
      setLoading(false);
    })();
    return () => { alive = false; };
  }, []);

  const stats = useMemo(() => {
    const pending = inv.filter(x => x.status !== 'Approved' && x.status !== 'Journalized').length;
    const value = inv.reduce((sum, x) => sum + Number(x.amount || 0), 0);
    return [
      { label: 'Invoices', value: loading ? '—' : String(inv.length), icon: '📄' },
      { label: 'Pending', value: loading ? '—' : String(pending), icon: '⏳' },
      { label: 'Total value', value: loading ? '—' : money(value), icon: '💰' },
      { label: 'Suppliers', value: loading || supCount === null ? '—' : String(supCount), icon: '🏭' },
    ];
  }, [inv, supCount, loading]);

  const availableModules = getAvailableModules(user);
  const modules = availableModules.map(module => {
    if (module === 'suppliers') return { key: 'suppliers', label: 'Suppliers', path: '/suppliers', icon: '🏭' };
    if (module === 'invoices') return { key: 'invoices', label: 'Invoice Processing', path: '/invoices', icon: '📄' };
    if (module === 'create') return { key: 'create', label: 'Create Invoice', path: '/create', icon: '➕' };
    if (module === 'admin') return { key: 'admin', label: 'Admin', path: '/admin', icon: '⚙' };
    return null;
  }).filter(Boolean) as { key: string; label: string; path: string; icon: string }[];

  return (
    <div className="space-y-6 stagger">
      {/* Welcome header */}
      <div className="glass rounded-3xl p-6 shadow-sm border border-[var(--border)]">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-[var(--muted)] font-semibold">Welcome</p>
            <h1 className="mt-1 text-3xl font-bold text-[var(--text)]">{user?.name || 'FINORA User'}</h1>
            <p className="mt-1 text-sm text-[var(--muted)]">Here's what's available for you today.</p>
          </div>
          {modules.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {modules.map(module => (
                <Link
                  key={module.key}
                  to={module.path}
                  className="group relative overflow-hidden rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 px-5 py-3 text-sm font-semibold text-white shadow-md transition-all duration-200 hover:shadow-lg hover:from-emerald-700 hover:to-emerald-600 active:scale-95"
                >
                  <span className="relative z-10 flex items-center gap-2">
                    <span>{module.icon}</span>
                    <span>{module.label}</span>
                  </span>
                  <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-500 group-hover:translate-x-full" />
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Live stats strip */}
      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
        {stats.map(stat => (
          <div key={stat.label} className="glass rounded-2xl p-5 border border-[var(--border)] hover-lift">
            <div className="flex items-center justify-between">
              <p className="text-xs uppercase tracking-[0.18em] text-[var(--muted)] font-semibold">{stat.label}</p>
              <span className="text-lg">{stat.icon}</span>
            </div>
            <p className="mt-2 text-2xl font-bold text-[var(--text)]">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Rights card */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <div className="flex items-center gap-2 mb-3">
            <span className="text-lg">🛡️</span>
            <p className="text-xs uppercase tracking-[0.18em] text-[var(--muted)] font-semibold">Your rights</p>
          </div>
          <div className="space-y-2.5">
            {([
              ['createInvoice', '📝', 'Create Invoice'],
              ['generate', '⚡', 'Generate'],
              ['validate', '✅', 'Validate'],
              ['approve', '👍', 'Approve'],
              ['journalize', '📓', 'Journalize'],
              ['enterSuppliers', '🏭', 'Suppliers'],
            ] as const).map(([key, icon, label]) => {
              const enabled = user?.rights[key as keyof typeof user.rights];
              return (
                <div key={key} className="flex items-center justify-between rounded-xl bg-white/60 px-3 py-2 text-sm">
                  <span className="flex items-center gap-2 text-[var(--text)]">
                    <span>{icon}</span>
                    <span>{label}</span>
                  </span>
                  <span className={`flex items-center gap-1.5 text-xs font-semibold ${enabled ? 'text-emerald-600' : 'text-[var(--muted)]'}`}>
                    <span className={`h-2 w-2 rounded-full ${enabled ? 'bg-emerald-500' : 'bg-gray-300'}`} />
                    {enabled ? 'Yes' : 'No'}
                  </span>
                </div>
              );
            })}
          </div>
        </Card>

        <Card>
          <div className="flex items-center gap-2 mb-3">
            <span className="text-lg">💡</span>
            <p className="text-xs uppercase tracking-[0.18em] text-[var(--muted)] font-semibold">Quick tip</p>
          </div>
          <p className="text-sm text-[var(--text)] leading-relaxed">
            Choose a module from the top navigation to continue. Your permissions determine which tabs are visible. Admin can manage everything.
          </p>
          <div className="mt-4 flex gap-2">
            <span className="rounded-lg bg-emerald-100 px-2.5 py-1 text-xs font-medium text-emerald-700">🔐 Role-based</span>
            <span className="rounded-lg bg-emerald-100 px-2.5 py-1 text-xs font-medium text-emerald-700">🎯 Dynamic</span>
          </div>
        </Card>

        <Card>
          <div className="flex items-center gap-2 mb-3">
            <span className="text-lg">🚀</span>
            <p className="text-xs uppercase tracking-[0.18em] text-[var(--muted)] font-semibold">Admin access</p>
          </div>
          <p className="text-sm text-[var(--text)] leading-relaxed">
            Admin can manage users, toggle permissions, view all invoices, and configure the system.
          </p>
          {user?.username === 'admin' && (
            <Link
              to="/admin"
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:shadow-md transition-all active:scale-95"
            >
              <span>⚙</span>
              <span>Go to Admin</span>
            </Link>
          )}
        </Card>
      </div>
    </div>
  );
}

export default Dashboard;