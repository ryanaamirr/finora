import { useMemo, useState } from 'react';
import Overview from './Overview';
import AllInvoices from './AllInvoices';
import UserManagement from './UserManagement';

const sections = [
  { key: 'overview', label: 'Overview', icon: '📊' },
  { key: 'users', label: 'User Management', icon: '👥' },
  { key: 'invoices', label: 'All Invoices', icon: '📋' },
];

function AdminConsole() {
  const [active, setActive] = useState('overview');
  const section = useMemo(() => {
    switch (active) {
      case 'users': return <UserManagement />;
      case 'invoices': return <AllInvoices />;
      default: return <Overview />;
    }
  }, [active]);

  return (
    <div className="space-y-6 stagger">
      <div className="glass rounded-3xl p-6 shadow-sm border border-[var(--border)]">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-[var(--muted)] font-semibold">Admin console</p>
            <h1 className="mt-1 text-2xl font-bold text-[var(--text)]">Administration</h1>
          </div>
          <div className="flex flex-wrap gap-2">
            {sections.map(sectionItem => (
              <button key={sectionItem.key} type="button" onClick={() => setActive(sectionItem.key)}
                className={`flex items-center gap-1.5 rounded-2xl px-4 py-2 text-sm font-semibold transition-all ${active === sectionItem.key ? 'bg-gradient-to-r from-emerald-700 to-emerald-600 text-white shadow-sm' : 'bg-white/60 text-[var(--text)] hover:bg-white border border-[var(--border)]'}`}>
                <span>{sectionItem.icon}</span>
                <span>{sectionItem.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
      {section}
    </div>
  );
}

export default AdminConsole;