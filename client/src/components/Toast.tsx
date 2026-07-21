import { useEffect, useState } from 'react';

function Toast({ message }: { message: string }) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => setVisible(false), 2500);
    return () => window.clearTimeout(timer);
  }, []);

  if (!visible) return null;

  return (
    <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-2xl bg-[var(--primary-dark)] px-5 py-3 text-sm text-white shadow-lg">
      {message}
    </div>
  );
}

export default Toast;
