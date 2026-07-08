'use client';

interface GaugeProps {
  value: number | null; // 0-1
  green: number;
  amber: number;
  label: string;
  meta: string;
}

export default function Gauge({ value, green, amber, label, meta }: GaugeProps) {
  const cx = 90, cy = 95, r = 72;
  const toRad = (a: number) => (a * Math.PI) / 180;
  const arcPath = (a0: number, a1: number, rad: number) => {
    const x0 = cx + rad * Math.cos(toRad(a0));
    const y0 = cy - rad * Math.sin(toRad(a0));
    const x1 = cx + rad * Math.cos(toRad(a1));
    const y1 = cy - rad * Math.sin(toRad(a1));
    const large = a0 - a1 > 180 ? 1 : 0;
    return `M ${x0} ${y0} A ${rad} ${rad} 0 ${large} 1 ${x1} ${y1}`;
  };

  const pct = value ?? 0;
  const hasValue = value !== null;
  const color = !hasValue ? '#4E5866' : pct >= green ? '#3FA772' : pct >= amber ? '#F2A93B' : '#D14343';
  const statusText = !hasValue ? 'SEM DADOS' : pct >= green ? 'NOMINAL' : pct >= amber ? 'ATENÇÃO' : 'CRÍTICO';
  const valAngle = 180 - pct * 180;
  const needleLen = r - 8;
  const nx = cx + needleLen * Math.cos(toRad(valAngle));
  const ny = cy - needleLen * Math.sin(toRad(valAngle));

  return (
    <div className="flex flex-col items-center">
      <div className="font-display text-xs tracking-widest uppercase text-ink-muted mb-1">{label}</div>
      <div className="relative w-[180px] h-[112px]">
        <svg viewBox="0 0 180 112" width="180" height="112">
          <path d={arcPath(180, 0, r)} fill="none" stroke="#242C38" strokeWidth={13} strokeLinecap="round" />
          <path d={arcPath(180, 180 - amber * 180, r)} fill="none" stroke="#5C2323" strokeWidth={13} strokeLinecap="round" opacity={0.55} />
          <path d={arcPath(180 - amber * 180, 180 - green * 180, r)} fill="none" stroke="#8A6423" strokeWidth={13} strokeLinecap="round" opacity={0.55} />
          <path d={arcPath(180 - green * 180, 0, r)} fill="none" stroke="#1F4A36" strokeWidth={13} strokeLinecap="round" opacity={0.55} />
          {hasValue && (
            <path d={arcPath(180, valAngle, r)} fill="none" stroke={color} strokeWidth={13} strokeLinecap="round" />
          )}
          <circle cx={cx} cy={cy} r={4.5} fill={color} />
          {hasValue && <line x1={cx} y1={cy} x2={nx} y2={ny} stroke={color} strokeWidth={2.5} strokeLinecap="round" />}
        </svg>
        <div className="absolute bottom-0 left-0 right-0 text-center font-mono font-semibold text-3xl">
          {hasValue ? `${(pct * 100).toFixed(1)}%` : 'N/D'}
        </div>
      </div>
      <div
        className="font-mono text-[10px] tracking-wide uppercase px-2.5 py-1 rounded-full mt-2"
        style={{ color, border: `1px solid ${color}44`, background: `${color}18` }}
      >
        {statusText}
      </div>
      <div className="font-mono text-[10.5px] text-ink-dim mt-2 text-center">{meta}</div>
    </div>
  );
}
