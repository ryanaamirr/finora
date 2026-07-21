import { useMemo, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import Card from '../../components/Card';
import Drawer from '../../components/Drawer';
import Pill from '../../components/Pill';
import { Supplier, Site, initialSuppliers } from '../../data/suppliers';

const supplierStatuses = ['Active', 'Hold', 'Inactive'] as const;
const categories = ['Raw Materials', 'Office & Facilities', 'IT & Software', 'Logistics & Freight', 'Professional Services', 'Packaging', 'Utilities', 'Other'];
const drawerTabs = ['Profile', 'Site Information'] as const;

type DrawerTab = (typeof drawerTabs)[number];

function SupplierList() {
  const { user } = useAuth();
  const isAdmin = user?.username === 'admin';
  const canAddSupplier = isAdmin || !!user?.rights.enterSuppliers;
  const canSeeSupplierTable = isAdmin;

  const [suppliers, setSuppliers] = useState<Supplier[]>(initialSuppliers);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<DrawerTab>('Profile');
  const [form, setForm] = useState<Supplier>({
    supplyId: '100000002',
    category: 'Raw Materials',
    name: '',
    status: 'Active',
    web: '',
    sites: [
      {
        street: '',
        place: '',
        city: '',
        contact: '',
        email: '',
        phone: '',
        bankName: '',
        bankTitle: '',
        bankAccount: '',
        bankIban: '',
        bankBranch: '',
      },
    ],
  });

  const maxId = useMemo(() => {
    return suppliers.reduce((acc, supplier) => Math.max(acc, Number(supplier.supplyId)), 100000000);
  }, [suppliers]);

  const openNewSupplier = () => {
    setForm({
      supplyId: String(maxId + 1),
      category: 'Raw Materials',
      name: '',
      status: 'Active',
      web: '',
      sites: [
        {
          street: '',
          place: '',
          city: '',
          contact: '',
          email: '',
          phone: '',
          bankName: '',
          bankTitle: '',
          bankAccount: '',
          bankIban: '',
          bankBranch: '',
        },
      ],
    });
    setActiveTab('Profile');
    setDrawerOpen(true);
  };

  const updateField = <K extends keyof Supplier>(field: K, value: Supplier[K]) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const updateSite = (index: number, field: keyof Site, value: string) => {
    setForm(prev => {
      const nextSites = [...prev.sites];
      nextSites[index] = { ...nextSites[index], [field]: value };
      return { ...prev, sites: nextSites };
    });
  };

  const addSite = () => {
    setForm(prev => ({
      ...prev,
      sites: [...prev.sites, {
        street: '',
        place: '',
        city: '',
        contact: '',
        email: '',
        phone: '',
        bankName: '',
        bankTitle: '',
        bankAccount: '',
        bankIban: '',
        bankBranch: '',
      }],
    }));
  };

  const removeSite = (index: number) => {
    setForm(prev => {
      const nextSites = prev.sites.filter((_, idx) => idx !== index);
      return {
        ...prev,
        sites: nextSites.length
          ? nextSites
          : [{
              street: '',
              place: '',
              city: '',
              contact: '',
              email: '',
              phone: '',
              bankName: '',
              bankTitle: '',
              bankAccount: '',
              bankIban: '',
              bankBranch: '',
            }],
      };
    });
  };

  const saveSupplier = () => {
    setSuppliers(prev => [...prev, form]);
    setDrawerOpen(false);
  };

  return (
    <>
      <Card>
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-lg font-semibold">Suppliers</h2>
          </div>
          {canAddSupplier ? (
            <button
              type="button"
              onClick={openNewSupplier}
              className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              Add Supplier
            </button>
          ) : null}
        </div>

        {canSeeSupplierTable ? (
          <div className="mt-6 overflow-x-auto">
            <table className="min-w-full text-left text-sm text-[var(--muted)]">
              <thead className="border-b border-[var(--border)] text-xs uppercase tracking-[0.18em] text-[var(--muted)]">
                <tr>
                  <th className="py-3">Supply ID</th>
                  <th className="py-3">Supplier</th>
                  <th className="py-3">City</th>
                  <th className="py-3">Bank Account</th>
                  <th className="py-3">Status</th>
                  <th className="py-3">Contact</th>
                </tr>
              </thead>
              <tbody>
                {suppliers.map(supplier => (
                  <tr key={supplier.supplyId} className="border-b border-[var(--border)] hover:bg-[var(--surface-soft)]">
                    <td className="py-3 font-mono text-[var(--text)]">{supplier.supplyId}</td>
                    <td className="py-3">
                      <div className="font-semibold text-[var(--text)]">{supplier.name}</div>
                      <div className="text-xs text-[var(--muted)]">{supplier.category}</div>
                    </td>
                    <td className="py-3">{supplier.sites[0]?.city || '-'}</td>
                    <td className="py-3">{supplier.sites[0]?.bankAccount || '-'}</td>
                    <td className="py-3"><Pill label={supplier.status} variant={supplier.status.toLowerCase()} /></td>
                    <td className="py-3">
                      <div>{supplier.sites[0]?.contact || '-'}</div>
                      <div className="text-xs text-[var(--muted)]">{supplier.sites[0]?.email || '-'}</div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </Card>

      <Drawer open={drawerOpen} onClose={() => setDrawerOpen(false)} title="New Supplier">
        <div className="mb-4 flex flex-wrap gap-2">
          {drawerTabs.map(tab => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`rounded-2xl px-4 py-2 text-sm font-semibold transition ${activeTab === tab ? 'bg-emerald-900 text-white' : 'bg-[var(--surface-soft)] text-[var(--text)] hover:bg-[var(--surface)]'}`}
            >
              {tab}
            </button>
          ))}
        </div>
        {activeTab === 'Profile' ? (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-[var(--text)]">Supply ID</label>
              <input className="mt-2 w-full rounded-xl border border-[var(--border)] bg-white px-4 py-3" value={form.supplyId} readOnly />
            </div>
            <div>
              <label className="block text-sm font-medium text-[var(--text)]">Supplier Name</label>
              <input
                className="mt-2 w-full rounded-xl border border-[var(--border)] bg-white px-4 py-3"
                value={form.name}
                onChange={e => updateField('name', e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[var(--text)]">Category</label>
              <select className="mt-2 w-full rounded-xl border border-[var(--border)] bg-white px-4 py-3" value={form.category} onChange={e => updateField('category', e.target.value as Supplier['category'])}>
                {categories.map(category => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-[var(--text)]">Status</label>
              <select className="mt-2 w-full rounded-xl border border-[var(--border)] bg-white px-4 py-3" value={form.status} onChange={e => updateField('status', e.target.value as Supplier['status'])}>
                {supplierStatuses.map(status => (
                  <option key={status} value={status}>{status}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-[var(--text)]">Website</label>
              <input className="mt-2 w-full rounded-xl border border-[var(--border)] bg-white px-4 py-3" value={form.web} onChange={e => updateField('web', e.target.value)} />
            </div>
          </div>
        ) : activeTab === 'Site Information' ? (          <div className="space-y-4">
            {form.sites.map((site, index) => (
              <div key={index} className="rounded-3xl border border-[var(--border)] bg-[var(--surface-soft)] p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-semibold text-[var(--text)]">Site {index + 1}</p>
                  <button type="button" className="text-sm text-red-600" onClick={() => removeSite(index)} disabled={form.sites.length === 1}>
                    Remove
                  </button>
                </div>
                <div className="grid gap-4 sm:grid-cols-3">
                  <label className="block text-sm text-[var(--text)]">
                    Street
                    <input className="mt-2 w-full rounded-xl border border-[var(--border)] bg-white px-4 py-3" value={site.street} onChange={e => updateSite(index, 'street', e.target.value)} />
                  </label>
                  <label className="block text-sm text-[var(--text)]">
                    Place
                    <input className="mt-2 w-full rounded-xl border border-[var(--border)] bg-white px-4 py-3" value={site.place} onChange={e => updateSite(index, 'place', e.target.value)} />
                  </label>
                  <label className="block text-sm text-[var(--text)]">
                    City
                    <input className="mt-2 w-full rounded-xl border border-[var(--border)] bg-white px-4 py-3" value={site.city} onChange={e => updateSite(index, 'city', e.target.value)} />
                  </label>
                </div>
                <div className="grid gap-4 sm:grid-cols-3 mt-4">
                  <label className="block text-sm text-[var(--text)]">
                    Contact Person
                    <input className="mt-2 w-full rounded-xl border border-[var(--border)] bg-white px-4 py-3" value={site.contact} onChange={e => updateSite(index, 'contact', e.target.value)} />
                  </label>
                  <label className="block text-sm text-[var(--text)]">
                    Email
                    <input className="mt-2 w-full rounded-xl border border-[var(--border)] bg-white px-4 py-3" value={site.email} onChange={e => updateSite(index, 'email', e.target.value)} />
                  </label>
                  <label className="block text-sm text-[var(--text)]">
                    Phone
                    <input className="mt-2 w-full rounded-xl border border-[var(--border)] bg-white px-4 py-3" value={site.phone} onChange={e => updateSite(index, 'phone', e.target.value)} />
                  </label>
                </div>
                <div className="grid gap-4 sm:grid-cols-2 mt-4">
                  <label className="block text-sm text-[var(--text)]">
                    Bank Name
                    <input className="mt-2 w-full rounded-xl border border-[var(--border)] bg-white px-4 py-3" value={site.bankName} onChange={e => updateSite(index, 'bankName', e.target.value)} />
                  </label>
                  <label className="block text-sm text-[var(--text)]">
                    Account Title
                    <input className="mt-2 w-full rounded-xl border border-[var(--border)] bg-white px-4 py-3" value={site.bankTitle} onChange={e => updateSite(index, 'bankTitle', e.target.value)} />
                  </label>
                </div>
                <div className="grid gap-4 sm:grid-cols-2 mt-4">
                  <label className="block text-sm text-[var(--text)]">
                    Account Number
                    <input className="mt-2 w-full rounded-xl border border-[var(--border)] bg-white px-4 py-3" value={site.bankAccount} onChange={e => updateSite(index, 'bankAccount', e.target.value)} />
                  </label>
                  <label className="block text-sm text-[var(--text)]">
                    IBAN
                    <input className="mt-2 w-full rounded-xl border border-[var(--border)] bg-white px-4 py-3" value={site.bankIban} onChange={e => updateSite(index, 'bankIban', e.target.value)} />
                  </label>
                </div>
                <div className="grid gap-4 sm:grid-cols-2 mt-4">
                  <label className="block text-sm text-[var(--text)]">
                    Branch Code
                    <input className="mt-2 w-full rounded-xl border border-[var(--border)] bg-white px-4 py-3" value={site.bankBranch} onChange={e => updateSite(index, 'bankBranch', e.target.value)} />
                  </label>
                </div>
              </div>
            ))}
            <button type="button" className="rounded-xl bg-emerald-900 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800" onClick={addSite}>
              Add Site
            </button>
          </div>
        ) : null}

        <div className="mt-6 flex items-center justify-end gap-3">
          <button type="button" onClick={() => setDrawerOpen(false)} className="rounded-xl border border-[var(--border)] px-4 py-2 text-sm font-semibold text-[var(--text)] hover:bg-[var(--surface-soft)]">
            Cancel
          </button>
          <button type="button" onClick={saveSupplier} className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700">
            Save
          </button>
        </div>
      </Drawer>
    </>
  );
}

export default SupplierList;
