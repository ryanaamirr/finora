import { useEffect, useState } from 'react';

function Toast({ message, type = 'success' }: { message: string; type?: 'success' | 'error' | 'info' }) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => setVisible(false), 2800);
    return () => window.clearTimeout(timer);
  }, []);

  if (!visible) return null;

  const bgMap = {
    success: 'bg-gradient-to-r from-emerald-600 to-emerald-500',
    error:   'bg-gradient-to-r from-red-600 to-red-500',
    info:    'bg-gradient-to-r from-blue-600 to-blue-500',
  };

  const iconMap = {
    success: '✓',
    error:   '✕',
    info:    'ℹ',
  };

  return (
    <div className={`fixed bottom-6 left-1/2 z-50 -translate-x-1/2 animate-fade-in-up ${bgMap[type]} rounded-2xl px-5 py-3 text-sm font-medium text-white shadow-lg backdrop-blur-sm flex items-center gap-2.5`}>
      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/20 text-xs font-bold">{iconMap[type]}</span>
      {message}
    </div>
  );
}

export default Toast;