function Card({ children }: { children: React.ReactNode }) {
  return <div className="rounded-3xl bg-[var(--surface)] border border-[var(--border)] p-6 shadow-sm">{children}</div>;
}

export default Card;
