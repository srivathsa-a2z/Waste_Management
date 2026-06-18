export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`font-display font-bold tracking-tight ${className}`}>
      <span className="text-[#15803d]">Civic</span>
      <span className="text-[#f97316]">Quest</span>
    </span>
  );
}
