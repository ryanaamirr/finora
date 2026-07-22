import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import Card from '../../components/Card';
import Drawer from '../../components/Drawer';
import Pill from '../../components/Pill';
import { Supplier, Site } from '../../data/suppliers';
import { suppliersApi } from '../../api/suppliers';

const supplierStatuses = ['Active', 'Hold', 'Inactive'] as const;
const categories = ['Raw Materials', 'Office & Facilities', 'IT & Software', 'Logistics & Freight', 'Professional Services', 'Packaging', 'Utilities', 'Other'];
const drawerTabs = ['Profile', 'Site Information'] as const;
type DrawerTab = (typeof drawerTabs)[number];

function SupplierList() {
  const { user } = useAuth();
  const isAdmin = user?.username === 'admin';
  const canAddSupplier = isAdmin || !!user?.rights.enterSuppliers;
  const canSeeSupplierTable = isAdmin;

  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<DrawerTab>('Profile');
  const [form, setForm] = useState<Supplier>({
    supplyId: '100000002', category: 'Raw Materials', name: '', status: 'Active', web: '',
    sites: [{ street: '', place: '', city: '', contact: '', email: '', phone: '', bankName: '', bankTitle: '', bankAccount: '', bankIban: '', bankBranch: '' }],
  });

  useEffect(() => {
    const loadSuppliers = async () => {
      try {
        const response = await suppliersApi.list();
        if (response?.ok) setSuppliers(response.suppliers as Supplier[]);
      } catch (error) {
        console.error('Failed to load suppliers', error);
      } finally {
        setLoading(false);
      }
    };
    loadSuppliers();
  }, []);

  const maxId = useMemo(() => suppliers.reduce((acc, s) => Math.max(acc, Number(s.supplyId)), 100000000), [suppliers]);

  const openNewSupplier = () => {
    setForm({
      supplyId: String(maxId + 1), category: 'Raw Materials', name: '', status: 'Active', web: '',
      sites: [{ street: '', place: '', city: '', contact: '', email: '', phone: '', bankName: '', bankTitle: '', bankAccount: '', bankIban: '', bankBranch: '' }],
    });
    setActiveTab('Profile');
    setDrawerOpen(true);
  };

  const updateField = <K extends keyof Supplier>(field: K, value: Supplier[K]) => setForm(prev => ({ ...prev, [field]: value }));
  const updateSite = (index: number, field: keyof Site, value: string) => setForm(prev => {
    const nextSites = [...prev.sites];
    nextSites[index] = { ...nextSites[index], [field]: value };
    return { ...prev, sites: nextSites };
  });

  const addSite = () => setForm(prev => ({
    ...prev,
    sites: [...prev.sites, { street: '', place: '', city: '', contact: '', email: '', phone: '', bankName: '', bankTitle: '', bankAccount: '', bankIban: '', bankBranch: '' }],
  }));

  const removeSite = (index: number) => setForm(prev => {
    const next = prev.sites.filter((_, i) => i !== index);
    return { ...prev, sites: next.length ? next : [{ street: '', place: '', city: '', contact: '', email: '', phone: '', bankName: '', bankTitle: '', bankAccount: '', bankIban: '', bankBranch: '' }] };
  });

  const saveSupplier = async () => {
    try {
      const response = await suppliersApi.create({ supply_id: form.supplyId, category: form.category, name: form.name, status: form.status, web: form.web, sites: form.sites });
      if (response?.ok) {
        setSuppliers(prev => [...prev, response.supplier as Supplier]);
        setDrawerOpen(false);
      }
    } catch (error) {
      console.error('Failed to save supplier', error);
    }
  };

  const statusCounts = useMemo(() => ({
    active: suppliers.filter(s => s.status === 'Active').length,
    hold: suppliers.filter(s => s.status === 'Hold').length,
    inactive: suppliers.filter(s => s.status === 'Inactive').length,
  }), [suppliers]);

  return (
    <div className="space-y-6 stagger">
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="glass rounded-2xl p-4 border border-emerald-200/40">
          <div className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /><p className="text-xs uppercase tracking-[0.18em] text-[var(--muted)] font-semibold">Active</p></div>
          <p className="mt-1 text-2xl font-bold text-emerald-700">{statusCounts.active}</p>
        </div>
        <div className="glass rounded-2xl p-4 border border-amber-200/40">
          <div className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-amber-500" /><p className="text-xs uppercase tracking-[0.18em] text-[var(--muted)] font-semibold">Hold</p></div>
          <p className="mt-1 text-2xl font-bold text-amber-700">{statusCounts.hold}</p>
        </div>
        <div className="glass rounded-2xl p-4 border border-gray-200/40">
          <div className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-gray-400" /><p className="text-xs uppercase tracking-[0.18em] text-[var(--muted)] font-semibold">Inactive</p></div>
          <p className="mt-1 text-2xl font-bold text-gray-600">{statusCounts.inactive}</p>
        </div>
      </div>

      <Card>
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-2"><span className="text-xl">🏭</span><h2 className="text-lg font-semibold text-[var(--text)]">Suppliers</h2></div>
          {canAddSupplier && (
            <button type="button" onClick={openNewSupplier}
              className="group relative overflow-hidden rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 px-4 py-2.5 text-sm font-semibold text-white shadow-md hover:shadow-lg hover:from-emerald-700 hover:to-emerald-600 transition-all active:scale-95">
              <span className="relative z-10 flex items-center gap-2"><span>➕</span><span>Add Supplier</span></span>
              <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-500 group-hover:translate-x-full" />
            </button>
          )}
        </div>

        {canSeeSupplierTable ? (
          <div className="mt-4 overflow-x-auto">
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <div className="flex items-center gap-3 text-[var(--muted)]">
                  <svg className="h-5 w-5 animate-spin" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>
                  <span className="text-sm">Loading suppliers...</span>
                </div>
              </div>
            ) : suppliers.length === 0 ? (
              <div className="py-12 text-center text-sm text-[var(--muted)]"><p className="text-2xl mb-2">🏭</p><p>No suppliers found. Add your first supplier!</p></div>
            ) : (
              <table className="min-w-full text-left text-sm text-[var(--muted)]">
                <thead>
                  <tr className="border-b border-[var(--border)] text-xs uppercase tracking-[0.18em] text-[var(--muted)]">
                    <th className="py-3 font-semibold">Supply ID</th>
                    <th className="py-3 font-semibold">Supplier</th>
                    <th className="py-3 font-semibold">City</th>
                    <th className="py-3 font-semibold">Bank Account</th>
                    <th className="py-3 font-semibold">Status</th>
                    <th className="py-3 font-semibold">Contact</th>
                  </tr>
                </thead>
                <tbody>
                  {suppliers.map(supplier => (
                    <tr key={supplier.supplyId} className="border-b border-[var(--border)] table-row-pulse animate-fade-in">
                      <td className="py-3 font-mono text-xs text-[var(--text)]">{supplier.supplyId}</td>
                      <td className="py-3"><div className="font-semibold text-[var(--text)]">{supplier.name}</div><div className="text-xs text-[var(--muted)]">{supplier.category}</div></td>
                      <td className="py-3">{supplier.sites[0]?.city || '-'}</td>
                      <td className="py-3 font-mono text-xs">{supplier.sites[0]?.bankAccount || '-'}</td>
                      <td className="py-3"><Pill label={supplier.status} variant={supplier.status.toLowerCase()} /></td>
                      <td className="py-3"><div>{supplier.sites[0]?.contact || '-'}</div><div className="text-xs text-[var(--muted)]">{supplier.sites[0]?.email || '-'}</div></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        ) : (
          <div className="mt-4 py-8 text-center text-sm text-[var(--muted)]">🔒 Supplier data is only visible to admin.</div>
        )}
      </Card>

      <Drawer open={drawerOpen} onClose={() => setDrawerOpen(false)} title="🏭 New Supplier">
        <div className="mb-4 flex flex-wrap gap-2">
          {drawerTabs.map(tab => (
            <button key={tab} type="button" onClick={() => setActiveTab(tab)}
              className={`rounded-2xl px-4 py-2 text-sm font-semibold transition-all ${activeTab === tab ? 'bg-gradient-to-r from-emerald-700 to-emerald-600 text-white shadow-sm' : 'bg-white/60 text-[var(--text)] hover:bg-white border border-[var(--border)]'}`}>
              {tab === 'Profile' ? '👤 Profile' : '📍 Site Information'}
            </button>
          ))}
        </div>

        {activeTab === 'Profile' ? (
          <div className="space-y-4">
            <div><label className="block text-sm font-semibold text-[var(--text)]">Supply ID</label><input className="mt-2 w-full rounded-xl border border-[var(--border)] bg-gray-50 px-4 py-3 text-[var(--text)] font-mono text-sm" value={form.supplyId} readOnly /></div>
            <div><label className="block text-sm font-semibold text-[var(--text)]">Supplier Name</label><input className="mt-2 w-full rounded-xl border border-[var(--border)] bg-white/60 backdrop-blur-sm px-4 py-3 text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-emerald-400/50 focus:border-emerald-400 transition-all" value={form.name} onChange={e => updateField('name', e.target.value)} placeholder="Enter supplier name" /></div>
            <div><label className="block text-sm font-semibold text-[var(--text)]">Category</label><select className="mt-2 w-full rounded-xl border border-[var(--border)] bg-white/60 backdrop-blur-sm px-4 py-3 text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-emerald-400/50 focus:border-emerald-400 transition-all" value={form.category} onChange={e => updateField('category', e.target.value as Supplier['category'])}>{categories.map(c => <option key={c} value={c}>{c}</option>)}</select></div>
            <div><label className="block text-sm font-semibold text-[var(--text)]">Status</label><select className="mt-2 w-full rounded-xl border border-[var(--border)] bg-white/60 backdrop-blur-sm px-4 py-3 text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-emerald-400/50 focus:border-emerald-400 transition-all" value={form.status} onChange={e => updateField('status', e.target.value as Supplier['status'])}>{supplierStatuses.map(s => <option key={s} value={s}>{s}</option>)}</select></div>
            <div><label className="block text-sm font-semibold text-[var(--text)]">Website</label><input className="mt-2 w-full rounded-xl border border-[var(--border)] bg-white/60 backdrop-blur-sm px-4 py-3 text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-emerald-400/50 focus:border-emerald-400 transition-all" value={form.web} onChange={e => updateField('web', e.target.value)} placeholder="https://example.com" /></div>
          </div>
        ) : (
          <div className="space-y-4">
            {form.sites.map((site, index) => (
              <div key={index} className="rounded-2xl border border-[var(--border)] bg-white/60 backdrop-blur-sm p-4">
                <div className="flex items-center justify-between mb-3"><p className="font-semibold text-[var(--text)] text-sm">📍 Site {index + 1}</p>{form.sites.length > 1 && <button type="button" onClick={() => removeSite(index)} className="text-xs text-red-500 hover:text-red-700">✕ Remove</button>}</div>
                <div className="grid gap-3 sm:grid-cols-3">
                  <label className="text-xs font-medium text-[var(--text)]">Street<input className="mt-1 w-full rounded-xl border border-[var(--border)] bg-white px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400/50" value={site.street} onChange={e => updateSite(index, 'street', e.target.value)} /></label>
                  <label className="text-xs font-medium text-[var(--text)]">Place<input className="mt-1 w-full rounded-xl border border-[var(--border)] bg-white px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400/50" value={site.place} onChange={e => updateSite(index, 'place', e.target.value)} /></label>
                  <label className="text-xs font-medium text-[var(--text)]">City<input className="mt-1 w-full rounded-xl border border-[var(--border)] bg-white px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400/50" value={site.city} onChange={e => updateSite(index, 'city', e.target.value)} /></label>
                </div>
                <div className="grid gap-3 sm:grid-cols-3 mt-3">
                  <label className="text-xs font-medium text-[var(--text)]">Contact<input className="mt-1 w-full rounded-xl border border-[var(--border)] bg-white px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400/50" value={site.contact} onChange={e => updateSite(index, 'contact', e.target.value)} /></label>
                  <label className="text-xs font-medium text-[var(--text)]">Email<input className="mt-1 w-full rounded-xl border border-[var(--border)] bg-white px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400/50" value={site.email} onChange={e => updateSite(index, 'email', e.target.value)} /></label>
                  <label className="text-xs font-medium text-[var(--text)]">Phone<input className="mt-1 w-full rounded-xl border border-[var(--border)] bg-white px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400/50" value={site.phone} onChange={e => updateSite(index, 'phone', e.target.value)} /></label>
                </div>
                <div className="grid gap-3 sm:grid-cols-2 mt-3">
                  <label className="text-xs font-medium text-[var(--text)]">Bank Name<input className="mt-1 w-full rounded-xl border border-[var(--border)] bg-white px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400/50" value={site.bankName} onChange={e => updateSite(index, 'bankName', e.target.value)} /></label>
                  <label className="text-xs font-medium text-[var(--text)]">Account Title<input className="mt-1 w-full rounded-xl border border-[var(--border)] bg-white px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400/50" value={site.bankTitle} onChange={e => updateSite(index, 'bankTitle', e.target.value)} /></label>
                </div>
                <div className="grid gap-3 sm:grid-cols-2 mt-3">
                  <label className="text-xs font-medium text-[var(--text)]">Account Number<input className="mt-1 w-full rounded-xl border border-[var(--border)] bg-white px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400/50" value={site.bankAccount} onChange={e => updateSite(index, 'bankAccount', e.target.value)} /></label>
                  <label className="text-xs font-medium text-[var(--text)]">IBAN<input className="mt-1 w-full rounded-xl border border-[var(--border)] bg-white px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400/50" value={site.bankIban} onChange={e => updateSite(index, 'bankIban', e.target.value)} /></label>
                </div>
                <div className="grid gap-3 sm:grid-cols-2 mt-3">
                  <label className="text-xs font-medium text-[var(--text)]">Branch Code<input className="mt-1 w-full rounded-xl border border-[var(--border)] bg-white px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400/50" value={site.bankBranch} onChange={e => updateSite(index, 'bankBranch', e.target.value)} /></label>
                </div>
              </div>
            ))}
            <button type="button" onClick={addSite} className="w-full rounded-xl border-2 border-dashed border-[var(--border)] bg-white/40 px-4 py-3 text-sm font-semibold text-[var(--muted)] hover:bg-white/60 hover:text-emerald-700 hover:border-emerald-300 transition-all">+ Add another site</button>
          </div>
        )}

        <div className="mt-6 flex items-center justify-end gap-3 border-t border-[var(--border)] pt-4">
          <button type="button" onClick={() => setDrawerOpen(false)} className="rounded-xl border border-[var(--border)] bg-white/60 backdrop-blur-sm px-4 py-2.5 text-sm font-semibold text-[var(--text)] hover:bg-white/80 transition-all">Cancel</button>
          <button type="button" onClick={saveSupplier} className="rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 px-5 py-2.5 text-sm font-semibold text-white shadow-md hover:shadow-lg hover:from-emerald-700 hover:to-emerald-600 transition-all active:scale-95">Save Supplier</button>
        </div>
      </Drawer>
    </div>
  );
}

export default SupplierList;