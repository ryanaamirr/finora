import { useEffect, useMemo, useState } from 'react';
import Card from '../../components/Card';
import Pill from '../../components/Pill';
import { invoicesApi } from '../../api/invoices';
import { suppliersApi } from '../../api/suppliers';

interface InvoiceRow {
  id: string;
  invoice_id: string;
  supplier_id: string;
  date: string;
  amount: number;
  created_by: string;
  status: string;
}

interface SupplierRow {
  supply_id: string;
  name: string;
  status: string;
}

const STATUS_META: { key: string; label: string; icon: string; color: string }[] = [
  { key: 'Draft', label: 'Draft', icon: '📝', color: 'from-amber-500 to-amber-400' },
  { key: 'Generated', label: 'Generated', icon: '⚡', color: 'from-blue-500 to-blue-400' },
  { key: 'Validated', label: 'Validated', icon: '✅', color: 'from-violet-500 to-violet-400' },
  { key: 'Approved', label: 'Approved', icon: '👍', color: 'from-emerald-500 to-emerald-400' },
  { key: 'Journalized', label: 'Journalized', icon: '📓', color: 'from-cyan-500 to-cyan-400' },
];

const money = (n: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n || 0);

function Overview() {
  const [invoices, setInvoices] = useState<InvoiceRow[]>([]);
  const [suppliers, setSuppliers] = useState<SupplierRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [dbReady, setDbReady] = useState(true);

  useEffect(() => {
    let alive = true;
    (async () => {
      const [inv, sup] = await Promise.all([
        invoicesApi.list().catch(() => ({ ok: false })),
        suppliersApi.list().catch(() => ({ ok: false })),
      ]);
      if (!alive) return;
      if (inv?.ok) setInvoices(inv.invoices || []);
      else setDbReady(false);
      if (sup?.ok) setSuppliers(sup.suppliers || []);
      setLoading(false);
    })();
    return () => { alive = false; };
  }, []);

  const supplierName = useMemo(() => {
    const map: Record<string, string> = {};
    suppliers.forEach(s => { map[s.supply_id] = s.name; });
    return map;
  }, [suppliers]);

  const counts = useMemo(() => {
    const c: Record<string, number> = {};
    invoices.forEach(i => { c[i.status] = (c[i.status] || 0) + 1; });
    return c;
  }, [invoices]);

  const totalAmount = useMemo(() => invoices.reduce((s, i) => s + Number(i.amount || 0), 0), [invoices]);
  const recent = invoices.slice(0, 6);

  return (
    <div className="space-y-6 stagger">
      {/* Headline stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Total invoices', value: loading ? '—' : String(invoices.length), icon: '📊', color: 'from-emerald-500 to-emerald-400' },
          { label: 'Total value', value: loading ? '—' : money(totalAmount), icon: '💰', color: 'from-blue-500 to-blue-400' },
          { label: 'Suppliers', value: loading ? '—' : String(suppliers.length), icon: '🏭', color: 'from-violet-500 to-violet-400' },
          { label: 'Active suppliers', value: loading ? '—' : String(suppliers.filter(s => s.status === 'Active').length), icon: '🟢', color: 'from-emerald-500 to-emerald-400' },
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

      {/* DB not ready banner */}
      {!loading && !dbReady && (
        <div className="rounded-2xl border border-amber-200/70 bg-amber-50/80 p-5 animate-fade-in">
          <p className="flex items-center gap-2 font-semibold text-amber-800">
            <span>⚠️</span> Invoices table not initialized
          </p>
          <p className="mt-1 text-sm text-amber-700">
            Create the <code className="rounded bg-amber-100 px-1">invoices</code> table in Supabase, then use
            Seed Data to add sample invoices. Suppliers and the rest of the app work normally.
          </p>
        </div>
      )}

      {/* Status breakdown */}
      <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {STATUS_META.map(s => (
          <div key={s.key} className="glass rounded-2xl p-4 border border-[var(--border)] hover-lift">
            <div className="flex items-center justify-between">
              <span className="text-base">{s.icon}</span>
              <span className={`h-8 w-8 rounded-xl bg-gradient-to-br ${s.color} opacity-80`} />
            </div>
            <p className="mt-3 text-2xl font-bold text-[var(--text)]">{loading ? '—' : counts[s.key] || 0}</p>
            <p className="text-xs font-semibold text-[var(--muted)]">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Recent activity */}
      <Card>
        <div className="flex items-center gap-2 mb-4">
          <span className="text-lg">📋</span>
          <h2 className="text-lg font-semibold text-[var(--text)]">Recent activity</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm text-[var(--text)]">
            <thead>
              <tr className="border-b border-[var(--border)] text-xs uppercase tracking-[0.18em] text-[var(--muted)]">
                <th className="py-3 font-semibold">Invoice</th>
                <th className="py-3 font-semibold">Supplier</th>
                <th className="py-3 font-semibold">Date</th>
                <th className="py-3 font-semibold">Amount</th>
                <th className="py-3 font-semibold">Created By</th>
                <th className="py-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} className="py-8 text-center text-[var(--muted)]">Loading…</td></tr>
              ) : recent.length === 0 ? (
                <tr><td colSpan={6} className="py-8 text-center text-[var(--muted)]">No invoices yet. Seed sample data to get started.</td></tr>
              ) : (
                recent.map(inv => (
                  <tr key={inv.id} className="border-b border-[var(--border)] table-row-pulse animate-fade-in">
                    <td className="py-3 font-mono text-xs">{inv.invoice_id}</td>
                    <td className="py-3">{supplierName[inv.supplier_id] || inv.supplier_id}</td>
                    <td className="py-3">{inv.date}</td>
                    <td className="py-3 font-semibold">{money(Number(inv.amount))}</td>
                    <td className="py-3">{inv.created_by}</td>
                    <td className="py-3"><Pill label={inv.status} variant={inv.status.toLowerCase()} /></td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

export default Overview;
