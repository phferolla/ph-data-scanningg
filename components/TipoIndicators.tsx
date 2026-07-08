import { TipoStat } from '@/lib/types';

const TIPO_COLORS: Record<string, string> = {
  'Operacional': '#4C86A8',
  'Corretiva - Mecânica': '#F2A93B',
  'Corretiva - Elétrica': '#D14343',
  'Corretiva - Utilidades': '#3FA772',
  'Tercerizados': '#8B7FD1',
};

export default function TipoIndicators({ tipos }: { tipos: TipoStat[] }) {
  const max = Math.max(1, ...tipos.map((t) => t.contagem));
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
      {tipos.map((t) => {
        const color = TIPO_COLORS[t.tipo] || '#4C86A8';
        const pct = (t.contagem / max) * 100;
        return (
          <div key={t.tipo} className="bg-panel-raised border border-border rounded-lg p-4 flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full" style={{ background: color, boxShadow: `0 0 8px ${color}` }} />
              <span className="font-mono text-[10.5px] text-ink-muted uppercase tracking-wide">{t.tipo}</span>
            </div>
            <div className="font-mono text-2xl font-semibold" style={{ color }}>{t.contagem}</div>
            <div className="h-1 rounded bg-border-bright overflow-hidden">
              <div className="h-full rounded" style={{ width: `${pct}%`, background: color }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}
