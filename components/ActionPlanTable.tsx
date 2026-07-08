import { ProblemStat } from '@/lib/types';

const BADGE_STYLE: Record<ProblemStat['prioridade'], string> = {
  ALTA: 'bg-danger/15 text-danger border-danger-dim',
  MEDIA: 'bg-amber/15 text-amber border-amber-dim',
  BAIXA: 'bg-healthy/15 text-healthy border-healthy-dim',
};

const BADGE_LABEL: Record<ProblemStat['prioridade'], string> = {
  ALTA: 'ALTA',
  MEDIA: 'MÉDIA',
  BAIXA: 'BAIXA',
};

export default function ActionPlanTable({ items }: { items: ProblemStat[] }) {
  if (items.length === 0) {
    return <div className="font-mono text-sm text-ink-dim py-8 text-center">Sem itens para priorizar neste recorte.</div>;
  }
  return (
    <div className="overflow-x-auto scrollbar-thin">
      <table className="w-full text-[12.5px] border-collapse">
        <thead>
          <tr>
            {['Problema', 'Sistema', 'Ordens', 'Recorrência', 'Prioridade', 'Ação recomendada'].map((h) => (
              <th key={h} className="text-left font-display text-[10.5px] tracking-wide uppercase text-ink-muted px-3 py-2.5 border-b border-border-bright font-medium">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {items.map((r) => (
            <tr key={r.codigo} className="hover:bg-white/[0.02]">
              <td className="px-3 py-3 border-b border-border align-top">
                <div className="font-mono text-ink-dim text-[11px]">{r.codigo}</div>
                <div className="font-medium">{r.descricao}</div>
              </td>
              <td className="px-3 py-3 border-b border-border align-top text-ink-muted text-[11.5px]">{r.sistema}</td>
              <td className="px-3 py-3 border-b border-border align-top font-mono">{r.contagem}</td>
              <td className="px-3 py-3 border-b border-border align-top font-mono">{(r.pctRecorrencia * 100).toFixed(0)}%</td>
              <td className="px-3 py-3 border-b border-border align-top">
                <span className={`inline-block font-mono text-[10px] tracking-wide uppercase px-2.5 py-1 rounded font-semibold border ${BADGE_STYLE[r.prioridade]}`}>
                  {BADGE_LABEL[r.prioridade]}
                </span>
              </td>
              <td className="px-3 py-3 border-b border-border align-top text-ink-muted text-[11.5px] max-w-[280px]">
                {r.acaoRecomendada}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
