const colorMap: Record<string, string> = {
  draft: 'bg-[var(--surface)] text-[var(--muted)]',
  generated: 'bg-emerald-100 text-emerald-700',
  validated: 'bg-emerald-100 text-emerald-700',
  approved: 'bg-emerald-100 text-emerald-700',
  journalized: 'bg-emerald-100 text-emerald-700',
  active: 'bg-emerald-100 text-emerald-700',
  hold: 'bg-[var(--surface)] text-[var(--muted)]',
  inactive: 'bg-[var(--surface)] text-[var(--muted)]',
};

function Pill({ label, variant }: { label: string; variant: string }) {
  return <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${colorMap[variant] || 'bg-[var(--surface)] text-[var(--muted)]'}`}>{label}</span>;
}

export default Pill;
