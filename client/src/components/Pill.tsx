const colorMap: Record<string, string> = {
  draft:       'bg-amber-100/80 text-amber-700 border border-amber-200/60',
  generated:   'bg-blue-100/80 text-blue-700 border border-blue-200/60',
  validated:   'bg-violet-100/80 text-violet-700 border border-violet-200/60',
  approved:    'bg-emerald-100/80 text-emerald-700 border border-emerald-200/60',
  journalized: 'bg-cyan-100/80 text-cyan-700 border border-cyan-200/60',
  active:      'bg-emerald-100/80 text-emerald-700 border border-emerald-200/60',
  hold:        'bg-amber-100/80 text-amber-700 border border-amber-200/60',
  inactive:    'bg-gray-100/80 text-gray-600 border border-gray-200/60',
};

function Pill({ label, variant }: { label: string; variant: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold backdrop-blur-sm ${colorMap[variant] || 'bg-gray-100/80 text-gray-600 border border-gray-200/60'}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${variant === 'active' || variant === 'approved' || variant === 'journalized' ? 'bg-emerald-500' : variant === 'draft' || variant === 'hold' || variant === 'inactive' ? 'bg-amber-500' : variant === 'generated' ? 'bg-blue-500' : variant === 'validated' ? 'bg-violet-500' : 'bg-gray-400'}`} />
      {label}
    </span>
  );
}

export default Pill;