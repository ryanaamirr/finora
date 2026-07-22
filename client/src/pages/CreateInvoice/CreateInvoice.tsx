import { useMemo, useState } from 'react';
import Card from '../../components/Card';
import { initialSuppliers } from '../../data/suppliers';

interface InvoiceForm {
  supplierId: string;
  siteIndex: number;
  date: string;
  amount: string;
  remarks: string;
}

const initialForm: InvoiceForm = {
  supplierId: initialSuppliers[0]?.supplyId || '',
  siteIndex: 0,
  date: '',
  amount: '',
  remarks: '',
};

function CreateInvoice() {
  const [form, setForm] = useState<InvoiceForm>(initialForm);
  const [invoices, setInvoices] = useState([{
    id: '2607-002', supplierId: '100000001', siteIndex: 0, date: '2026-07-21', amount: '$2,400', remarks: 'Draft order', status: 'Draft',
  }]);

  const suppliers = useMemo(() => initialSuppliers, []);
  const selectedSupplier = suppliers.find(s => s.supplyId === form.supplierId) || suppliers[0];
  const selectedSite = selectedSupplier?.sites[form.siteIndex] || selectedSupplier?.sites[0] || null;

  const updateForm = <K extends keyof InvoiceForm>(field: K, value: InvoiceForm[K]) => setForm(prev => ({ ...prev, [field]: value }));

  const saveDraft = () => {
    const id = `2607-${String(invoices.length + 2).padStart(3, '0')}`;
    setInvoices(prev => [...prev, { id, supplierId: form.supplierId, siteIndex: form.siteIndex, date: form.date, amount: `$${form.amount}`, remarks: form.remarks, status: 'Draft' as const }]);
    setForm(initialForm);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr] stagger">
      <Card>
        <div className="flex items-center gap-2 mb-6">
          <span className="text-xl">📝</span>
          <h2 className="text-lg font-semibold text-[var(--text)]">Create Invoice</h2>
        </div>
        <form className="space-y-5" onSubmit={e => { e.preventDefault(); saveDraft(); }}>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-semibold text-[var(--text)]">
              Supplier
              <select className="mt-2 w-full rounded-xl border border-[var(--border)] bg-white/60 backdrop-blur-sm px-4 py-3 text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-emerald-400/50 focus:border-emerald-400 transition-all"
                value={form.supplierId} onChange={e => updateForm('supplierId', e.target.value)}>
                {suppliers.map(s => <option key={s.supplyId} value={s.supplyId}>{s.name}</option>)}
              </select>
            </label>
            <label className="block text-sm font-semibold text-[var(--text)]">
              Site
              <select className="mt-2 w-full rounded-xl border border-[var(--border)] bg-white/60 backdrop-blur-sm px-4 py-3 text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-emerald-400/50 focus:border-emerald-400 transition-all"
                value={form.siteIndex} onChange={e => updateForm('siteIndex', Number(e.target.value))}>
                {selectedSupplier?.sites.map((site, idx) => <option key={idx} value={idx}>{`${site.city} – ${site.street}`}</option>)}
              </select>
            </label>
          </div>

          {selectedSite && (
            <div className="rounded-2xl bg-gradient-to-br from-emerald-50 to-white border border-emerald-100/60 p-4">
              <h3 className="text-sm font-semibold text-emerald-800 mb-3">📍 {selectedSite.city} – Site Details</h3>
              <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
                <div className="text-[var(--muted)]">Contact: <span className="text-[var(--text)]">{selectedSite.contact}</span></div>
                <div className="text-[var(--muted)]">Email: <span className="text-[var(--text)]">{selectedSite.email}</span></div>
                <div className="text-[var(--muted)]">Phone: <span className="text-[var(--text)]">{selectedSite.phone}</span></div>
                <div className="text-[var(--muted)]">Bank: <span className="text-[var(--text)]">{selectedSite.bankName}</span></div>
                <div className="text-[var(--muted)]">Account: <span className="text-[var(--text)]">{selectedSite.bankAccount}</span></div>
                <div className="text-[var(--muted)]">IBAN: <span className="text-[var(--text)]">{selectedSite.bankIban}</span></div>
              </div>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-semibold text-[var(--text)]">
              Invoice Date
              <input className="mt-2 w-full rounded-xl border border-[var(--border)] bg-white/60 backdrop-blur-sm px-4 py-3 text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-emerald-400/50 focus:border-emerald-400 transition-all" type="date" value={form.date} onChange={e => updateForm('date', e.target.value)} />
            </label>
            <label className="block text-sm font-semibold text-[var(--text)]">
              Amount
              <input className="mt-2 w-full rounded-xl border border-[var(--border)] bg-white/60 backdrop-blur-sm px-4 py-3 text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-emerald-400/50 focus:border-emerald-400 transition-all" type="number" placeholder="0.00" value={form.amount} onChange={e => updateForm('amount', e.target.value)} />
            </label>
          </div>

          <label className="block text-sm font-semibold text-[var(--text)]">
            Remarks
            <textarea className="mt-2 w-full rounded-xl border border-[var(--border)] bg-white/60 backdrop-blur-sm px-4 py-3 text-[var(--text)] placeholder:text-[var(--muted)] focus:outline-none focus:ring-2 focus:ring-emerald-400/50 focus:border-emerald-400 transition-all resize-none" rows={3} placeholder="Optional notes..." value={form.remarks} onChange={e => updateForm('remarks', e.target.value)} />
          </label>

          <button type="submit" className="group relative overflow-hidden rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 px-6 py-3 text-sm font-semibold text-white shadow-md hover:shadow-lg hover:from-emerald-700 hover:to-emerald-600 transition-all active:scale-[0.98]">
            <span className="relative z-10 flex items-center gap-2">
              <span>💾</span>
              <span>Save Draft</span>
            </span>
            <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-500 group-hover:translate-x-full" />
          </button>
        </form>
      </Card>

      <Card>
        <div className="flex items-center gap-2 mb-4">
          <span className="text-xl">📋</span>
          <h2 className="text-lg font-semibold text-[var(--text)]">Your invoices</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm text-[var(--muted)]">
            <thead>
              <tr className="border-b border-[var(--border)] text-xs uppercase tracking-[0.18em] text-[var(--muted)]">
                <th className="py-3 font-semibold">Sr No</th>
                <th className="py-3 font-semibold">Supplier</th>
                <th className="py-3 font-semibold">Date</th>
                <th className="py-3 font-semibold">Amount</th>
                <th className="py-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody>
              {invoices.map(invoice => {
                const supplier = suppliers.find(s => s.supplyId === invoice.supplierId);
                return (
                  <tr key={invoice.id} className="border-b border-[var(--border)] table-row-pulse animate-fade-in">
                    <td className="py-3 font-mono text-xs">{invoice.id}</td>
                    <td className="py-3 font-medium text-[var(--text)]">{supplier?.name || '-'}</td>
                    <td className="py-3">{invoice.date}</td>
                    <td className="py-3 font-semibold text-[var(--text)]">{invoice.amount}</td>
                    <td className="py-3">{invoice.status}</td>
                  </tr>
                );
              })}
              {invoices.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-sm text-[var(--muted)]">No invoices yet. Create your first one!</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

export default CreateInvoice;