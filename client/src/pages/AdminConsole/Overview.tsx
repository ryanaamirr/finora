import Card from '../../components/Card';

function Overview() {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        {['Total invoices', 'Draft', 'Generated', 'Validated', 'Approved'].map(label => (
          <Card key={label}>
            <p className="text-sm uppercase tracking-[0.18em] text-[var(--muted)]">{label}</p>
            <p className="mt-4 text-3xl font-semibold">0</p>
          </Card>
        ))}
      </div>
      <Card>
        <h2 className="text-lg font-semibold">Recent activity</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="min-w-full text-left text-sm text-[var(--text)]">
            <thead className="border-b border-[var(--border)] text-xs uppercase tracking-[0.18em] text-[var(--muted)]">
              <tr>
                <th className="py-3">Sr No</th>
                <th className="py-3">Date</th>
                <th className="py-3">Amount</th>
                <th className="py-3">Created By</th>
                <th className="py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-[var(--border)] hover:bg-[var(--surface-soft)]">
                <td className="py-3">2607-001</td>
                <td className="py-3">2026-07-21</td>
                <td className="py-3">$4,200</td>
                <td className="py-3">User 1</td>
                <td className="py-3">Draft</td>
              </tr>
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

export default Overview;
