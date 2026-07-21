import { useMemo, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import Card from '../../components/Card';
import Pill from '../../components/Pill';
import { journalConstraints, JournalEntry } from '../../data/financial';

type InvoiceStatus = 'Draft' | 'Generated' | 'Validated' | 'Approved' | 'Journalized';

interface Invoice {
  id: string;
  date: string;
  amount: string;
  remarks: string;
  createdBy: string;
  status: InvoiceStatus;
  journalEntry?: JournalEntry;
}

const initialInvoices: Invoice[] = [
  {
    id: '2607-001',
    date: '2026-07-21',
    amount: '$4,200',
    remarks: 'Monthly materials',
    createdBy: 'User 1',
    status: 'Draft',
  },
  {
    id: '2607-002',
    date: '2026-07-20',
    amount: '$1,800',
    remarks: 'Warehouse supplies',
    createdBy: 'User 2',
    status: 'Generated',
  },
  {
    id: '2607-003',
    date: '2026-07-19',
    amount: '$2,100',
    remarks: 'IT expense',
    createdBy: 'User 3',
    status: 'Validated',
  },
  {
    id: '2607-004',
    date: '2026-07-18',
    amount: '$3,500',
    remarks: 'Office furniture',
    createdBy: 'User 4',
    status: 'Approved',
  },
];

const statusFlow: Record<InvoiceStatus, { label: string; next?: InvoiceStatus; right?: keyof ReturnType<typeof useAuth>['user'] extends infer U ? U extends { rights: infer R } ? keyof R : never : never }> = {
  Draft: { label: 'Generate', next: 'Generated', right: 'generate' },
  Generated: { label: 'Validate', next: 'Validated', right: 'validate' },
  Validated: { label: 'Approve', next: 'Approved', right: 'approve' },
  Approved: { label: 'Journalize', right: 'journalize' },
  Journalized: { label: 'Journalized' },
};

const parseAmount = (amount: string) => Number(amount.replace(/[^0-9.-]+/g, ''));

const initialJournalForm: JournalEntry = {
  glAccount: journalConstraints.find(c => c.key === 'glAccount')?.options?.[0] || '',
  costCenter: journalConstraints.find(c => c.key === 'costCenter')?.options?.[0] || '',
  postDate: '',
  reference: '',
  memo: '',
  debit: 0,
  credit: 0,
};

function InvoiceProcessing() {
  const { user } = useAuth();
  const [invoices, setInvoices] = useState<Invoice[]>(initialInvoices);
  const [journalizingInvoice, setJournalizingInvoice] = useState<string | null>(null);
  const [journalForm, setJournalForm] = useState<JournalEntry>(initialJournalForm);
  const [journalErrors, setJournalErrors] = useState<Record<string, string>>({});

  const openJournalize = (invoiceId: string) => {
    const invoice = invoices.find(item => item.id === invoiceId);
    setJournalizingInvoice(invoiceId);
    setJournalErrors({});
    setJournalForm({
      glAccount: journalConstraints.find(c => c.key === 'glAccount')?.options?.[0] || '',
      costCenter: journalConstraints.find(c => c.key === 'costCenter')?.options?.[0] || '',
      postDate: invoice?.date || '',
      reference: '',
      memo: '',
      debit: parseAmount(invoice?.amount || '0'),
      credit: parseAmount(invoice?.amount || '0'),
    });
  };

  const closeJournalize = () => {
    setJournalizingInvoice(null);
    setJournalErrors({});
  };

  const updateInvoiceStatus = (id: string, nextStatus: InvoiceStatus) => {
    setInvoices(prev => prev.map(invoice => (invoice.id === id ? { ...invoice, status: nextStatus } : invoice)));
  };

  const saveJournalEntry = () => {
    if (!journalizingInvoice) return;
    const invoice = invoices.find(item => item.id === journalizingInvoice);
    if (!invoice) return;

    const errors: Record<string, string> = {};
    if (!journalForm.glAccount) errors.glAccount = 'GL Account is required.';
    if (!journalForm.costCenter) errors.costCenter = 'Cost Center is required.';
    if (!journalForm.postDate) errors.postDate = 'Posting Date is required.';
    if (!journalForm.reference) errors.reference = 'Reference is required.';
    if (journalForm.debit <= 0) errors.debit = 'Debit must be greater than zero.';
    if (journalForm.credit <= 0) errors.credit = 'Credit must be greater than zero.';
    if (journalForm.debit !== journalForm.credit) {
      errors.debit = 'Debit and credit totals must match.';
      errors.credit = 'Debit and credit totals must match.';
    }

    const invoiceAmount = parseAmount(invoice.amount);
    if (journalForm.debit !== invoiceAmount || journalForm.credit !== invoiceAmount) {
      errors.debit = 'Debit value must equal the invoice amount.';
      errors.credit = 'Credit value must equal the invoice amount.';
    }

    if (Object.keys(errors).length > 0) {
      setJournalErrors(errors);
      return;
    }

    setInvoices(prev =>
      prev.map(item =>
        item.id === journalizingInvoice
          ? { ...item, status: 'Journalized', journalEntry: { ...journalForm } }
          : item
      )
    );
    closeJournalize();
  };

  const selectedInvoice = useMemo(
    () => invoices.find(item => item.id === journalizingInvoice) || null,
    [invoices, journalizingInvoice]
  );

  return (
    <div className="space-y-6">
      <Card>
        <h2 className="text-lg font-semibold">Invoice Processing</h2>
        <p className="mt-3 text-sm text-[var(--text)]">Manage invoice workflow stages and perform authorized transitions.</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 md:grid-cols-5">
          <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4">
            <p className="text-xs uppercase tracking-[0.18em] text-[var(--muted)]">Draft</p>
            <p className="mt-2 text-2xl font-semibold">{invoices.filter(i => i.status === 'Draft').length}</p>
          </div>
          <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4">
            <p className="text-xs uppercase tracking-[0.18em] text-[var(--muted)]">Generated</p>
            <p className="mt-2 text-2xl font-semibold">{invoices.filter(i => i.status === 'Generated').length}</p>
          </div>
          <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4">
            <p className="text-xs uppercase tracking-[0.18em] text-[var(--muted)]">Validated</p>
            <p className="mt-2 text-2xl font-semibold">{invoices.filter(i => i.status === 'Validated').length}</p>
          </div>
          <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4">
            <p className="text-xs uppercase tracking-[0.18em] text-[var(--muted)]">Approved</p>
            <p className="mt-2 text-2xl font-semibold">{invoices.filter(i => i.status === 'Approved').length}</p>
          </div>
          <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4">
            <p className="text-xs uppercase tracking-[0.18em] text-[var(--muted)]">Journalized</p>
            <p className="mt-2 text-2xl font-semibold">{invoices.filter(i => i.status === 'Journalized').length}</p>
          </div>
        </div>
      </Card>

      {selectedInvoice ? (
        <Card>
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold">Journalize invoice {selectedInvoice.id}</h3>
              <p className="mt-2 text-sm text-[var(--muted)]">Complete the journal entry details and validate the posting constraints.</p>
            </div>
            <div className="grid gap-4 lg:grid-cols-2">
              {journalConstraints.map(constraint => (
                <div key={constraint.key} className="space-y-2">
                  <label className="block text-sm font-medium text-[var(--text)]">{constraint.label}</label>
                  {constraint.type === 'select' ? (
                    <select
                      className="w-full rounded-xl border border-[var(--border)] bg-white px-4 py-3"
                      value={journalForm[constraint.key as keyof JournalEntry] as string}
                      onChange={e =>
                        setJournalForm(prev => ({ ...prev, [constraint.key]: e.target.value }))
                      }
                    >
                      {(constraint.options || []).map(option => (
                        <option key={option} value={option}>{option}</option>
                      ))}
                    </select>
                  ) : (
                    <input
                      className="w-full rounded-xl border border-[var(--border)] bg-white px-4 py-3"
                      type={constraint.type}
                      value={journalForm[constraint.key as keyof JournalEntry] as string | number}
                      onChange={e =>
                        setJournalForm(prev => ({
                          ...prev,
                          [constraint.key]: constraint.type === 'number' ? Number(e.target.value) : e.target.value,
                        }))
                      }
                    />
                  )}
                  <p className="text-xs text-[var(--muted)]">{constraint.help}</p>
                  {journalErrors[constraint.key] && (
                    <p className="text-xs text-red-600">{journalErrors[constraint.key]}</p>
                  )}
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={saveJournalEntry}
                className="rounded-xl bg-emerald-700 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-800"
              >
                Post Journal Entry
              </button>
              <button
                type="button"
                onClick={closeJournalize}
                className="rounded-xl border border-[var(--border)] px-4 py-3 text-sm font-semibold text-[var(--text)] hover:bg-[var(--surface-soft)]"
              >
                Cancel
              </button>
            </div>
          </div>
        </Card>
      ) : null}

      <Card>
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm text-[var(--text)]">
            <thead className="border-b border-[var(--border)] text-xs uppercase tracking-[0.18em] text-[var(--muted)]">
              <tr>
                <th className="py-3">Sr No</th>
                <th className="py-3">Date</th>
                <th className="py-3">Amount</th>
                <th className="py-3">Remarks</th>
                <th className="py-3">Created By</th>
                <th className="py-3">Status</th>
                <th className="py-3">Action</th>
              </tr>
            </thead>
            <tbody>
              {invoices.map(invoice => {
                const flow = statusFlow[invoice.status];
                const canPerform =
                  invoice.status === 'Approved'
                    ? user?.rights.journalize
                    : flow.next
                    ? user?.rights[flow.right as keyof typeof user['rights']]
                    : false;
                return (
                  <tr key={invoice.id} className="border-b border-[var(--border)] hover:bg-[var(--surface-soft)]">
                    <td className="py-3">{invoice.id}</td>
                    <td className="py-3">{invoice.date}</td>
                    <td className="py-3">{invoice.amount}</td>
                    <td className="py-3">{invoice.remarks}</td>
                    <td className="py-3">{invoice.createdBy}</td>
                    <td className="py-3"><Pill label={invoice.status} variant={invoice.status.toLowerCase()} /></td>
                    <td className="py-3">
                      {invoice.status === 'Approved' ? (
                        <button
                          type="button"
                          onClick={() => openJournalize(invoice.id)}
                          disabled={!canPerform}
                          className={`rounded-xl px-3 py-2 text-sm font-semibold transition ${canPerform ? 'bg-emerald-600 text-white hover:bg-emerald-700' : 'cursor-not-allowed bg-[var(--surface)] text-[var(--muted)]'}`}
                        >
                          {flow.label}
                        </button>
                      ) : flow.next ? (
                        <button
                          type="button"
                          onClick={() => updateInvoiceStatus(invoice.id, flow.next!)}
                          disabled={!canPerform}
                          className={`rounded-xl px-3 py-2 text-sm font-semibold transition ${canPerform ? 'bg-emerald-600 text-white hover:bg-emerald-700' : 'cursor-not-allowed bg-[var(--surface)] text-[var(--muted)]'}`}
                        >
                          {flow.label}
                        </button>
                      ) : (
                        <span className="text-[var(--muted)]">No action</span>
                      )}
                    </td>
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

export default InvoiceProcessing;
