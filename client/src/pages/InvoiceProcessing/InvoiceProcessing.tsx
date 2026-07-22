import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import Card from '../../components/Card';
import Pill from '../../components/Pill';
import Toast from '../../components/Toast';
import { journalConstraints, JournalEntry } from '../../data/financial';
import { invoicesApi } from '../../api/invoices';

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

const statusIcons: Record<string, string> = {
  Draft: '📝', Generated: '⚡', Validated: '✅', Approved: '👍', Journalized: '📓',
};

const statusColors: Record<string, string> = {
  Draft: 'from-amber-500 to-amber-400',
  Generated: 'from-blue-500 to-blue-400',
  Validated: 'from-violet-500 to-violet-400',
  Approved: 'from-emerald-500 to-emerald-400',
  Journalized: 'from-cyan-500 to-cyan-400',
};

function InvoiceProcessing() {
  const { user } = useAuth();
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [journalizingInvoice, setJournalizingInvoice] = useState<string | null>(null);
  const [journalForm, setJournalForm] = useState<JournalEntry>(initialJournalForm);
  const [journalErrors, setJournalErrors] = useState<Record<string, string>>({});

  // Fetch invoices from API
  const fetchInvoices = async () => {
    try {
      const res = await invoicesApi.list();
      if (res?.ok) {
        const mapped = (res.invoices || []).map((inv: Record<string, unknown>) => ({
          id: inv.invoice_id as string,
          date: inv.date as string,
          amount: `$${(inv.amount as number).toLocaleString()}`,
          remarks: inv.remarks as string,
          createdBy: inv.created_by as string,
          status: inv.status as InvoiceStatus,
          journalEntry: inv.journal_entry as JournalEntry | undefined,
        }));
        setInvoices(mapped);
      }
    } catch (err) {
      console.error('Failed to load invoices', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchInvoices(); }, []);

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

  const updateInvoiceStatus = async (id: string, nextStatus: InvoiceStatus) => {
    try {
      const res = await invoicesApi.updateStatus(id, nextStatus);
      if (res?.ok) {
        setInvoices(prev => prev.map(invoice => (invoice.id === id ? { ...invoice, status: nextStatus } : invoice)));
        setToast({ message: `Invoice ${id} → ${nextStatus}`, type: 'success' });
      } else {
        setToast({ message: res?.message || 'Failed to update status', type: 'error' });
      }
    } catch {
      setToast({ message: 'Network error updating status', type: 'error' });
    }
  };

  const saveJournalEntry = async () => {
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

    try {
      const res = await invoicesApi.updateStatus(journalizingInvoice, 'Journalized', journalForm as unknown as Record<string, unknown>);
      if (res?.ok) {
        setInvoices(prev =>
          prev.map(item =>
            item.id === journalizingInvoice
              ? { ...item, status: 'Journalized', journalEntry: { ...journalForm } }
              : item
          )
        );
        setToast({ message: `Invoice ${journalizingInvoice} → Journalized`, type: 'success' });
        closeJournalize();
      } else {
        setToast({ message: res?.message || 'Failed to journalize', type: 'error' });
      }
    } catch {
      setToast({ message: 'Network error journalizing', type: 'error' });
    }
  };

  const selectedInvoice = useMemo(
    () => invoices.find(item => item.id === journalizingInvoice) || null,
    [invoices, journalizingInvoice]
  );

  return (
    <div className="space-y-6 stagger">
      {toast && <Toast message={toast.message} type={toast.type} />}

      <div className="glass rounded-3xl p-6 shadow-sm border border-[var(--border)]">
        <div className="flex flex-col gap-1">
          <p className="text-xs uppercase tracking-[0.24em] text-[var(--muted)] font-semibold">Invoice workflow</p>
          <h2 className="text-2xl font-bold text-[var(--text)]">Invoice Processing</h2>
          <p className="text-sm text-[var(--muted)]">Manage invoice workflow stages and perform authorized transitions.</p>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-5">
        {(Object.keys(statusIcons) as InvoiceStatus[]).map(status => (
          <div key={status} className="glass rounded-2xl p-4 border border-[var(--border)] hover-lift">
            <div className="flex items-center gap-2">
              <span className="text-lg">{statusIcons[status]}</span>
              <p className="text-xs uppercase tracking-[0.18em] text-[var(--muted)] font-semibold">{status}</p>
            </div>
            <p className="mt-2 text-3xl font-bold text-[var(--text)]">{invoices.filter(i => i.status === status).length}</p>
            <div className={`mt-2 h-1.5 w-full rounded-full bg-gradient-to-r ${statusColors[status]} opacity-50`} />
          </div>
        ))}
      </div>

      {selectedInvoice ? (
        <Card>
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-[var(--text)]">📓 Journalize invoice <span className="font-mono">{selectedInvoice.id}</span></h3>
                <p className="mt-1 text-sm text-[var(--muted)]">Complete the journal entry details and validate the posting constraints.</p>
              </div>
              <button onClick={closeJournalize} className="text-sm text-[var(--muted)] hover:text-red-600 transition-colors">✕ Cancel</button>
            </div>
            <div className="grid gap-4 lg:grid-cols-2">
              {journalConstraints.map(constraint => (
                <div key={constraint.key} className="space-y-2">
                  <label className="block text-sm font-semibold text-[var(--text)]">
                    {constraint.label}
                    {constraint.required && <span className="text-red-500 ml-1">*</span>}
                  </label>
                  {constraint.type === 'select' ? (
                    <select
                      className="w-full rounded-xl border border-[var(--border)] bg-white/60 backdrop-blur-sm px-4 py-3 text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-emerald-400/50 focus:border-emerald-400 transition-all"
                      value={journalForm[constraint.key as keyof JournalEntry] as string}
                      onChange={e => setJournalForm(prev => ({ ...prev, [constraint.key]: e.target.value }))}
                    >
                      {(constraint.options || []).map(option => (
                        <option key={option} value={option}>{option}</option>
                      ))}
                    </select>
                  ) : (
                    <input
                      className="w-full rounded-xl border border-[var(--border)] bg-white/60 backdrop-blur-sm px-4 py-3 text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-emerald-400/50 focus:border-emerald-400 transition-all"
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
                    <p className="flex items-center gap-1 text-xs text-red-600">⚠ {journalErrors[constraint.key]}</p>
                  )}
                </div>
              ))}
            </div>
            <div className="flex flex-wrap gap-3 pt-2">
              <button type="button" onClick={saveJournalEntry} className="rounded-xl bg-gradient-to-r from-emerald-700 to-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow-md hover:shadow-lg hover:from-emerald-800 hover:to-emerald-700 transition-all active:scale-95">
                Post Journal Entry
              </button>
              <button type="button" onClick={closeJournalize} className="rounded-xl border border-[var(--border)] bg-white/60 backdrop-blur-sm px-5 py-3 text-sm font-semibold text-[var(--text)] hover:bg-white/80 transition-all">
                Cancel
              </button>
            </div>
          </div>
        </Card>
      ) : null}

      <Card>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-[var(--text)]">📋 All Invoices</h3>
          <button
            type="button"
            onClick={fetchInvoices}
            className="rounded-xl bg-white/60 border border-[var(--border)] px-3 py-1.5 text-xs font-semibold text-[var(--muted)] hover:bg-white transition-all"
          >
            🔄 Refresh
          </button>
        </div>
        <div className="overflow-x-auto">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="flex items-center gap-3 text-[var(--muted)]">
                <svg className="h-5 w-5 animate-spin" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                <span className="text-sm">Loading invoices...</span>
              </div>
            </div>
          ) : invoices.length === 0 ? (
            <div className="py-12 text-center text-sm text-[var(--muted)]">
              <p className="text-2xl mb-2">📄</p>
              <p>No invoices found. Go to Admin → Seed Data to populate.</p>
            </div>
          ) : (
            <table className="min-w-full text-left text-sm text-[var(--text)]">
              <thead>
                <tr className="border-b border-[var(--border)] text-xs uppercase tracking-[0.18em] text-[var(--muted)]">
                  <th className="py-3 font-semibold">Sr No</th>
                  <th className="py-3 font-semibold">Date</th>
                  <th className="py-3 font-semibold">Amount</th>
                  <th className="py-3 font-semibold">Remarks</th>
                  <th className="py-3 font-semibold">Created By</th>
                  <th className="py-3 font-semibold">Status</th>
                  <th className="py-3 font-semibold">Action</th>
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
                    <tr key={invoice.id} className="border-b border-[var(--border)] table-row-pulse animate-fade-in">
                      <td className="py-3 font-mono text-xs">{invoice.id}</td>
                      <td className="py-3">{invoice.date}</td>
                      <td className="py-3 font-semibold">{invoice.amount}</td>
                      <td className="py-3 text-[var(--muted)]">{invoice.remarks}</td>
                      <td className="py-3">{invoice.createdBy}</td>
                      <td className="py-3"><Pill label={invoice.status} variant={invoice.status.toLowerCase()} /></td>
                      <td className="py-3">
                        {invoice.status === 'Journalized' ? (
                          <span className="text-[var(--muted)] text-xs">—</span>
                        ) : invoice.status === 'Approved' ? (
                          <button type="button" onClick={() => openJournalize(invoice.id)} disabled={!canPerform}
                            className={`rounded-xl px-3 py-2 text-xs font-semibold transition-all active:scale-95 ${canPerform ? 'bg-gradient-to-r from-cyan-600 to-cyan-500 text-white shadow-sm hover:shadow-md' : 'cursor-not-allowed bg-gray-100 text-[var(--muted)]'}`}>
                            {flow.label}
                          </button>
                        ) : flow.next ? (
                          <button type="button" onClick={() => updateInvoiceStatus(invoice.id, flow.next!)} disabled={!canPerform}
                            className={`rounded-xl px-3 py-2 text-xs font-semibold transition-all active:scale-95 ${canPerform ? 'bg-gradient-to-r from-emerald-600 to-emerald-500 text-white shadow-sm hover:shadow-md' : 'cursor-not-allowed bg-gray-100 text-[var(--muted)]'}`}>
                            {flow.label}
                          </button>
                        ) : (
                          <span className="text-[var(--muted)] text-xs">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </Card>
    </div>
  );
}

export default InvoiceProcessing;