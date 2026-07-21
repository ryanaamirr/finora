import { useMemo, useState } from 'react';
import Overview from './Overview';
import AllInvoices from './AllInvoices';
import UserManagement from './UserManagement';
import Card from '../../components/Card';

const sections = [
  { key: 'overview', label: 'Overview' },
  { key: 'users', label: 'User Management' },
  { key: 'invoices', label: 'All Invoices' },
];

function AdminConsole() {
  const [active, setActive] = useState('overview');
  const section = useMemo(() => {
    switch (active) {
      case 'users':
        return <UserManagement />;
      case 'invoices':
        return <AllInvoices />;
      default:
        return <Overview />;
    }
  }, [active]);

  return (
    <div className="space-y-6">
      <Card>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.22em] text-[var(--muted)]">Admin console</p>
            <h1 className="mt-2 text-3xl font-semibold text-[var(--text)]">Administration</h1>
          </div>
          <div className="flex flex-wrap gap-2">
            {sections.map(sectionItem => (
              <button
                key={sectionItem.key}
                type="button"
                onClick={() => setActive(sectionItem.key)}
                className={`rounded-2xl px-4 py-2 text-sm font-semibold ${active === sectionItem.key ? 'bg-emerald-900 text-white' : 'bg-[var(--surface-soft)] text-[var(--text)] hover:bg-[var(--surface)]'}`}
              >
                {sectionItem.label}
              </button>
            ))}
          </div>
        </div>
      </Card>
      {section}
    </div>
  );
}

export default AdminConsole;
