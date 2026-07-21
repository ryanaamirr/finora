import Card from '../../components/Card';

function AllInvoices() {
  return (
    <Card>
      <h2 className="text-lg font-semibold">All invoices</h2>
      <div className="mt-4 overflow-x-auto">
        <table className="min-w-full text-left text-sm text-[var(--text)]">
          <thead className="border-b border-[var(--border)] text-xs uppercase tracking-[0.18em] text-[var(--muted)]">
            <tr>
              <th className="py-3">Sr No</th>
              <th className="py-3">Date</th>
              <th className="py-3">Amount</th>
              <th className="py-3">Remarks</th>
              <th className="py-3">Created By</th>
              <th className="py-3">Status</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-[var(--border)] hover:bg-[var(--surface-soft)]">
              <td className="py-3">2607-001</td>
              <td className="py-3">2026-07-21</td>
              <td className="py-3">$4,200</td>
              <td className="py-3">Monthly materials</td>
              <td className="py-3">User 1</td>
              <td className="py-3">Draft</td>
            </tr>
          </tbody>
        </table>
      </div>
    </Card>
  );
}

export default AllInvoices;
