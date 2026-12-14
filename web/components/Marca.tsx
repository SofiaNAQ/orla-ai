export function Marca({ className = "" }: { className?: string }) {
  return (
    <span className={`font-serifa leading-none tracking-tight ${className}`}>
      Or<span className="italic text-destaque">la</span>
    </span>
  );
}
