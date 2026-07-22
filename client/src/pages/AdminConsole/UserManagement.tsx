import { useMemo } from 'react';
import Card from '../../components/Card';
import { useAuth } from '../../context/AuthContext';

const rightsMeta = [
  { key: 'enterSuppliers', label: 'Suppliers', icon: '🏭' },
  { key: 'createInvoice', label: 'Create', icon: '📝' },
  { key: 'generate', label: 'Generate', icon: '⚡' },
  { key: 'validate', label: 'Validate', icon: '✅' },
  { key: 'approve', label: 'Approve', icon: '👍' },
  { key: 'journalize', label: 'Journalize', icon: '📓' },
] as const;

type RightKey = (typeof rightsMeta)[number]['key'];

function UserManagement() {
  const { users, updateUserRights, user } = useAuth();
  const rows = useMemo(() => Object.entries(users).map(([username, info]) => ({ username, ...info })), [users]);

  const toggleRight = (username: string, right: RightKey) => {
    const current = users[username]?.rights;
    if (!current) return;
    updateUserRights(username, { ...current, [right]: !current[right] });
  };

  return (
    <div className="space-y-6">
      <Card>
        <div className="flex items-center gap-2 mb-4"><span className="text-xl">👥</span><h2 className="text-lg font-semibold text-[var(--text)]">User management</h2></div>
        <p className="text-sm text-[var(--muted)] mb-4">Toggle invoice workflow and supplier access rights for each user.</p>
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm text-[var(--text)]">
            <thead>
              <tr className="border-b border-[var(--border)] text-xs uppercase tracking-[0.18em] text-[var(--muted)]">
                <th className="py-3 font-semibold">User</th>
                {rightsMeta.map(right => <th key={right.key} className="py-3 text-center font-semibold"><span title={right.label}>{right.icon}</span></th>)}
              </tr>
            </thead>
            <tbody>
              {rows.map(row => (
                <tr key={row.username} className="border-b border-[var(--border)] table-row-pulse animate-fade-in">
                  <td className="py-3"><div className="font-semibold text-[var(--text)]">{row.name}</div><div className="text-xs text-[var(--muted)]">@{row.username}</div></td>
                  {rightsMeta.map(right => {
                    const isAdminLocked = row.username === 'admin';
                    return (
                      <td key={`${row.username}-${right.key}`} className="py-3 text-center">
                        <label className="relative inline-flex h-5 w-9 cursor-pointer items-center">
                          <input type="checkbox" checked={row.rights[right.key]} onChange={() => toggleRight(row.username, right.key)} disabled={isAdminLocked} className="peer sr-only" />
                          <span className={`absolute inset-0 rounded-full transition-colors duration-200 ${row.rights[right.key] ? 'bg-emerald-500' : 'bg-gray-200'} ${isAdminLocked ? 'opacity-50 cursor-not-allowed' : ''}`} />
                          <span className={`absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-white shadow-sm transition-transform duration-200 ${row.rights[right.key] ? 'translate-x-4' : ''}`} />
                        </label>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-4 flex items-center gap-2 rounded-xl bg-emerald-50/80 border border-emerald-100/60 px-4 py-2.5 text-xs text-emerald-700">
          <span>💡</span>
          <span>Changes are saved immediately. If the current user's rights change, their session updates in real-time.</span>
        </div>
      </Card>
    </div>
  );
}

export default UserManagement;