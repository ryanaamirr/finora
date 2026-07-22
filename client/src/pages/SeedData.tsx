import { useState } from 'react';
import Card from '../components/Card';
import Toast from '../components/Toast';
import { seedApi } from '../api/seed';

function SeedData() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [seedType, setSeedType] = useState<'all' | 'suppliers'>('all');

  const handleSeed = async () => {
    setLoading(true);
    setResult(null);
    setError(null);
    try {
      const res = seedType === 'all' ? await seedApi.seedAll() : await seedApi.seedSuppliers();
      if (res.ok) {
        setResult(res.message || `Successfully seeded ${seedType === 'all' ? 'all data' : 'suppliers'}`);
      } else {
        setError(res.message || 'Seed failed');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unexpected error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <div className="flex items-center gap-2 mb-4">
          <span className="text-xl">🌱</span>
          <h2 className="text-lg font-semibold text-[var(--text)]">Seed Database</h2>
        </div>
        <p className="text-sm text-[var(--muted)] mb-4">
          Populate the database with demo suppliers and invoices. This will insert/overwrite data in Supabase.
        </p>

        <div className="flex flex-wrap gap-3 mb-4">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              name="seedType"
              value="all"
              checked={seedType === 'all'}
              onChange={() => setSeedType('all')}
              className="text-emerald-600 focus:ring-emerald-500"
            />
            <span className="text-sm font-medium text-[var(--text)]">🌱 Seed All (Suppliers + Invoices)</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              name="seedType"
              value="suppliers"
              checked={seedType === 'suppliers'}
              onChange={() => setSeedType('suppliers')}
              className="text-emerald-600 focus:ring-emerald-500"
            />
            <span className="text-sm font-medium text-[var(--text)]">🏭 Seed Suppliers Only</span>
          </label>
        </div>

        <button
          type="button"
          onClick={handleSeed}
          disabled={loading}
          className="group relative overflow-hidden rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 px-5 py-3 text-sm font-semibold text-white shadow-md hover:shadow-lg hover:from-emerald-700 hover:to-emerald-600 transition-all active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed"
        >
          <span className="relative z-10 flex items-center gap-2">
            {loading ? (
              <>
                <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Seeding...
              </>
            ) : (
              <>
                <span>🌱</span>
                <span>Seed Data Now</span>
              </>
            )}
          </span>
          <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-500 group-hover:translate-x-full" />
        </button>

        {result && <Toast message={result} type="success" />}
        {error && <Toast message={error} type="error" />}
      </Card>

      <Card>
        <div className="flex items-center gap-2 mb-4">
          <span className="text-xl">📋</span>
          <h2 className="text-lg font-semibold text-[var(--text)]">What gets seeded?</h2>
        </div>
        <div className="space-y-3 text-sm text-[var(--muted)]">
          <div className="flex items-start gap-2">
            <span className="mt-0.5">🏭</span>
            <div><strong className="text-[var(--text)]">8 Suppliers</strong><br />Northwind Supplies, BluePeak Tech, Harbor Link Logistics, Meridian Consulting, EcoPack Corp, OfficePro Solutions, Energia Power Co., Global Textile Ltd.</div>
          </div>
          <div className="flex items-start gap-2">
            <span className="mt-0.5">📄</span>
            <div><strong className="text-[var(--text)]">10 Invoices</strong><br />Across various statuses: Draft (4), Generated (2), Validated (2), Approved (2)</div>
          </div>
        </div>
      </Card>
    </div>
  );
}

export default SeedData;