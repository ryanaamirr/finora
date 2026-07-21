import { useMemo, useState } from 'react';
import Card from '../../components/Card';
import { Supplier, initialSuppliers } from '../../data/suppliers';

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
    id: '2607-002',
    supplierId: '100000001',
    siteIndex: 0,
    date: '2026-07-21',
    amount: '$2,400',
    remarks: 'Draft order',
    status: 'Draft',
  }]);

  const suppliers = useMemo(() => initialSuppliers, []);
  const selectedSupplier = suppliers.find(s => s.supplyId === form.supplierId) || suppliers[0];
  const selectedSite = selectedSupplier?.sites[form.siteIndex] || selectedSupplier?.sites[0] || null;

  const updateForm = <K extends keyof InvoiceForm>(field: K, value: InvoiceForm[K]) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const saveDraft = () => {
    const id = `2607-${String(invoices.length + 2).padStart(3, '0')}`;
    setInvoices(prev => [
      ...prev,
      {
        id,
        supplierId: form.supplierId,
        siteIndex: form.siteIndex,
        date: form.date,
        amount: `$${form.amount}`,
        remarks: form.remarks,
        status: 'Draft',
      },
    ]);
    setForm(initialForm);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
      <Card>
        <h2 className="text-lg font-semibold">Create Invoice</h2>
        <form className="mt-6 space-y-4" onSubmit={e => { e.preventDefault(); saveDraft(); }}>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-medium">
              Supplier
              <select
                className="mt-2 w-full rounded-xl border border-[var(--border)] bg-white px-4 py-3"
                value={form.supplierId}
                onChange={e => updateForm('supplierId', e.target.value)}
              >
                {suppliers.map(supplier => (
                  <option key={supplier.supplyId} value={supplier.supplyId}>
                    {supplier.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-sm font-medium">
              Site
              <select
                className="mt-2 w-full rounded-xl border border-[var(--border)] bg-white px-4 py-3"
                value={form.siteIndex}
                onChange={e => updateForm('siteIndex', Number(e.target.value))}
              >
                {selectedSupplier?.sites.map((site, index) => (
                  <option key={index} value={index}>
                    {`${site.city} – ${site.street}`}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {selectedSite ? (
            <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface-soft)] p-4">
              <h3 className="text-sm font-semibold text-[var(--text)]">Supplier site details</h3>
              <div className="mt-3 grid gap-3">
                <div className="text-sm text-[var(--muted)]">Contact: {selectedSite.contact}</div>
                <div className="text-sm text-[var(--text)]">Email: {selectedSite.email}</div>
                <div className="text-sm text-[var(--text)]">Phone: {selectedSite.phone}</div>
                <div className="text-sm text-[var(--text)]">Bank: {selectedSite.bankName}</div>
                <div className="text-sm text-[var(--text)]">Account: {selectedSite.bankAccount}</div>
                <div className="text-sm text-[var(--text)]">IBAN: {selectedSite.bankIban}</div>
                <div className="text-sm text-[var(--muted)]">Branch: {selectedSite.bankBranch}</div>
              </div>
            </div>
          ) : null}

          <label className="block text-sm font-medium">Invoice Date</label>
          <input
            className="w-full rounded-xl border border-[var(--border)] bg-white px-4 py-3"
            type="date"
            value={form.date}
            onChange={e => updateForm('date', e.target.value)}
          />

          <label className="block text-sm font-medium">Amount</label>
          <input
            className="w-full rounded-xl border border-[var(--border)] bg-white px-4 py-3"
            type="number"
            value={form.amount}
            onChange={e => updateForm('amount', e.target.value)}
          />

          <label className="block text-sm font-medium">Remarks</label>
          <textarea
            className="w-full rounded-xl border border-[var(--border)] px-4 py-3"
            rows={4}
            value={form.remarks}
            onChange={e => updateForm('remarks', e.target.value)}
          />

          <button className="rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-700">
            Save Draft
          </button>
        </form>
      </Card>
      <Card>
        <h2 className="text-lg font-semibold">Your invoices</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="min-w-full text-left text-sm text-[var(--muted)]">
            <thead className="border-b border-[var(--border)] text-xs uppercase tracking-[0.18em] text-[var(--muted)]">
              <tr>
                <th className="py-3">Sr No</th>
                <th className="py-3">Supplier</th>
                <th className="py-3">Site</th>
                <th className="py-3">Date</th>
                <th className="py-3">Amount</th>
                <th className="py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {invoices.map(invoice => {
                const supplier = suppliers.find(s => s.supplyId === invoice.supplierId);
                const site = supplier?.sites[invoice.siteIndex];
                return (
                  <tr key={invoice.id} className="border-b border-[var(--border)] hover:bg-[var(--surface-soft)]">
                    <td className="py-3">{invoice.id}</td>
                    <td className="py-3">{supplier?.name || '-'}</td>
                    <td className="py-3">{site ? `${site.city} / ${site.street}` : '-'}</td>
                    <td className="py-3">{invoice.date}</td>
                    <td className="py-3">{invoice.amount}</td>
                    <td className="py-3">{invoice.status}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

export default CreateInvoice;
