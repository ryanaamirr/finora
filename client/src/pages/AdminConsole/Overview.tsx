import Card from '../../components/Card';

function Overview() {
  return (
    <div className="space-y-6 stagger">
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { label: 'Total invoices', value: '0', icon: '📊', color: 'from-emerald-500 to-emerald-400' },
          { label: 'Draft', value: '0', icon: '📝', color: 'from-amber-500 to-amber-400' },
          { label: 'Generated', value: '0', icon: '⚡', color: 'from-blue-500 to-blue-400' },
          { label: 'Validated', value: '0', icon: '✅', color: 'from-violet-500 to-violet-400' },
          { label: 'Approved', value: '0', icon: '👍', color: 'from-emerald-500 to-emerald-400' },
        ].map(stat => (
          <div key={stat.label} className="glass rounded-2xl p-5 border border-[var(--border)] hover-lift">
            <div className="flex items-center justify-between">
              <p className="text-xs uppercase tracking-[0.18em] text-[var(--muted)] font-semibold">{stat.label}</p>
              <span className="text-lg">{stat.icon}</span>
            </div>
            <p className="mt-2 text-3xl font-bold text-[var(--text)]">{stat.value}</p>
            <div className={`mt-3 h-1.5 w-full rounded-full bg-gradient-to-r ${stat.color} opacity-40`} />
          </div>
        ))}
      </div>

      <Card>
        <div className="flex items-center gap-2 mb-4"><span className="text-lg">📋</span><h2 className="text-lg font-semibold text-[var(--text)]">Recent activity</h2></div>
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm text-[var(--text)]">
            <thead>
              <tr className="border-b border-[var(--border)] text-xs uppercase tracking-[0.18em] text-[var(--muted)]">
                <th className="py-3 font-semibold">Sr No</th>
                <th className="py-3 font-semibold">Date</th>
                <th className="py-3 font-semibold">Amount</th>
                <th className="py-3 font-semibold">Created By</th>
                <th className="py-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-[var(--border)] table-row-pulse animate-fade-in">
                <td className="py-3 font-mono text-xs">2607-001</td>
                <td className="py-3">2026-07-21</td>
                <td className="py-3 font-semibold">$4,200</td>
                <td className="py-3">User 1</td>
                <td className="py-3">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100/80 text-amber-700 border border-amber-200/60 px-3 py-1 text-xs font-semibold">
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />Draft
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

export default Overview;