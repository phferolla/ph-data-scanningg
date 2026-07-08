interface KpiCardProps {
  label: string;
  value: string;
  unit?: string;
  sub?: string;
  bench?: { label: string; value: string };
  accent?: string;
}

export default function KpiCard({ label, value, unit, sub, bench, accent = '#4C86A8' }: KpiCardProps) {
  return (
    <div className="relative bg-panel border border-border rounded-xl p-5 overflow-hidden">
      <div
        className="absolute top-0 left-0 right-0 h-[2px] opacity-70"
        style={{ background: `linear-gradient(90deg, transparent, ${accent}, transparent)` }}
      />
      <div className="font-display text-[11.5px] tracking-wide uppercase text-ink-muted mb-2.5">{label}</div>
      <div className="flex items-baseline">
        <span className="font-mono font-semibold text-4xl leading-none">{value}</span>
        {unit && <span className="font-mono text-sm text-ink-dim ml-1">{unit}</span>}
      </div>
      {sub && <div className="font-mono text-[10.5px] text-ink-dim mt-2.5">{sub}</div>}
      {bench && (
        <div className="mt-3.5 pt-3 border-t border-dashed border-border-bright flex justify-between font-mono text-[10px] text-ink-muted">
          <span>{bench.label}</span>
          <span>{bench.value}</span>
        </div>
      )}
    </div>
  );
}
