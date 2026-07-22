import Card from '../../components/Card';

function AllInvoices() {
  return (
    <Card>
      <div className="flex items-center gap-2 mb-4"><span className="text-lg">📋</span><h2 className="text-lg font-semibold text-[var(--text)]">All invoices</h2></div>
      <div className="overflow-x-auto">
        <table className="min-w-full text-left text-sm text-[var(--text)]">
          <thead>
            <tr className="border-b border-[var(--border)] text-xs uppercase tracking-[0.18em] text-[var(--muted)]">
              <th className="py-3 font-semibold">Sr No</th>
              <th className="py-3 font-semibold">Date</th>
              <th className="py-3 font-semibold">Amount</th>
              <th className="py-3 font-semibold">Remarks</th>
              <th className="py-3 font-semibold">Created By</th>
              <th className="py-3 font-semibold">Status</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-[var(--border)] table-row-pulse animate-fade-in">
              <td className="py-3 font-mono text-xs">2607-001</td>
              <td className="py-3">2026-07-21</td>
              <td className="py-3 font-semibold">$4,200</td>
              <td className="py-3 text-[var(--muted)]">Monthly materials</td>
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
  );
}

export default AllInvoices;