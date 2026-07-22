function Card({ children }: { children: React.ReactNode }) {
  return (
    <div className="glass rounded-3xl p-6 shadow-sm hover-lift animate-scale-in">
      {children}
    </div>
  );
}

export default Card;