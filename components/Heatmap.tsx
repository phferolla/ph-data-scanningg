import { HeatmapRow } from '@/lib/types';

function heatColor(v: number, max: number): string {
  if (v === 0) return 'transparent';
  const t = Math.min(v / max, 1);
  const stops: [number, number, number][] = [[76, 134, 168], [242, 169, 59], [209, 67, 67]];
  const [c0, c1, f]: [number[], number[], number] = t < 0.5 ? [stops[0], stops[1], t * 2] : [stops[1], stops[2], (t - 0.5) * 2];
  const r = Math.round(c0[0] + (c1[0] - c0[0]) * f);
  const g = Math.round(c0[1] + (c1[1] - c0[1]) * f);
  const b = Math.round(c0[2] + (c1[2] - c0[2]) * f);
  return `rgba(${r},${g},${b}, ${0.18 + 0.55 * t})`;
}

export default function Heatmap({ meses, linhas }: { meses: string[]; linhas: HeatmapRow[] }) {
  const max = Math.max(1, ...linhas.flatMap((l) => l.valores));
  if (linhas.length === 0) {
    return <div className="font-mono text-sm text-ink-dim py-8 text-center">Sem dados suficientes para o heatmap.</div>;
  }
  return (
    <div className="overflow-x-auto border border-border rounded-xl scrollbar-thin">
      <table className="border-collapse w-full font-mono text-[11px]">
        <thead>
          <tr>
            <th className="bg-panel-raised text-ink-muted font-medium text-left px-3 py-2.5 border-b border-border-bright min-w-[260px]">
              Descrição
            </th>
            {meses.map((m) => (
              <th key={m} className="bg-panel-raised text-ink-muted font-medium text-center px-2 py-2.5 border-b border-border-bright">
                {m}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {linhas.map((row) => (
            <tr key={row.descricao}>
              <td className="px-3 py-2 border-b border-border text-ink-muted truncate max-w-[280px]" title={row.descricao}>
                {row.descricao}
              </td>
              {row.valores.map((v, i) => (
                <td key={i} className="px-2 py-2 border-b border-border text-center text-ink-primary">
                  <span className="inline-block w-8 rounded px-1" style={{ background: heatColor(v, max) }}>
                    {v || ''}
                  </span>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
