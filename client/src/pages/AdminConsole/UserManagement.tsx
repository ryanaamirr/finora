import { useMemo } from 'react';
import Card from '../../components/Card';
import { useAuth } from '../../context/AuthContext';

const rightsMeta = [
  { key: 'enterSuppliers', label: 'Suppliers' },
  { key: 'createInvoice', label: 'Create' },
  { key: 'generate', label: 'Generate' },
  { key: 'validate', label: 'Validate' },
  { key: 'approve', label: 'Approve' },
  { key: 'journalize', label: 'Journalize' },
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
        <h2 className="text-lg font-semibold">User management</h2>
        <p className="mt-2 text-sm text-[var(--muted)]">Admin can assign invoice workflow and supplier access rights to users.</p>
        <div className="mt-4 overflow-x-auto">
          <table className="min-w-full text-left text-sm text-[var(--text)]">
            <thead className="border-b border-[var(--border)] text-xs uppercase tracking-[0.18em] text-[var(--muted)]">
              <tr>
                <th className="py-3">Name</th>
                <th className="py-3">Username</th>
                {rightsMeta.map(right => (
                  <th key={right.key} className="py-3 text-center">{right.label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map(row => (
                <tr key={row.username} className="border-b border-[var(--border)] hover:bg-[var(--surface-soft)]">
                  <td className="py-3">{row.name}</td>
                  <td className="py-3 font-mono text-[var(--text)]">{row.username}</td>
                  {rightsMeta.map(right => (
                    <td key={`${row.username}-${right.key}`} className="py-3 text-center">
                      <input
                        type="checkbox"
                        checked={row.rights[right.key]}
                        onChange={() => toggleRight(row.username, right.key)}
                        disabled={row.username === 'admin' && right.key === 'enterSuppliers' && false}
                        className="h-4 w-4 rounded border-[var(--border)] text-emerald-600 focus:ring-emerald-500"
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-4 text-sm text-[var(--muted)]">Changes are saved immediately, and the current user updates if their rights change.</div>
      </Card>
      {user?.rights.approve && (
        <Card>
          <h3 className="text-lg font-semibold">Admin note</h3>
          <p className="mt-2 text-sm text-[var(--muted)]">The dashboard and invoice workflow pages reflect user rights dynamically.</p>
        </Card>
      )}
    </div>
  );
}

export default UserManagement;
