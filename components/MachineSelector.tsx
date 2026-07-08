import { MachineOption } from '@/lib/types';

interface Props {
  machines: MachineOption[];
  selected: string;
  onSelect: (key: string) => void;
  months: string[];
  selectedMonth: string | null;
  onSelectMonth: (m: string | null) => void;
}

export default function MachineSelector({ machines, selected, onSelect, months, selectedMonth, onSelectMonth }: Props) {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <div className="flex items-center gap-2 bg-panel-raised border border-border-bright rounded-lg px-3 py-2">
        <span className="font-mono text-[11px] text-ink-dim">MÁQUINA</span>
        <select
          value={selected}
          onChange={(e) => onSelect(e.target.value)}
          className="bg-transparent font-mono text-xs text-ink-primary outline-none cursor-pointer"
        >
          {machines.map((m) => (
            <option key={m.key} value={m.key} className="bg-panel-raised">
              {m.label} ({m.count})
            </option>
          ))}
        </select>
      </div>
      <div className="flex items-center gap-2 bg-panel-raised border border-border-bright rounded-lg px-3 py-2">
        <span className="font-mono text-[11px] text-ink-dim">MÊS</span>
        <select
          value={selectedMonth ?? 'TODOS'}
          onChange={(e) => onSelectMonth(e.target.value === 'TODOS' ? null : e.target.value)}
          className="bg-transparent font-mono text-xs text-ink-primary outline-none cursor-pointer"
        >
          <option value="TODOS" className="bg-panel-raised">Todos</option>
          {months.map((m) => (
            <option key={m} value={m} className="bg-panel-raised">{m}</option>
          ))}
        </select>
      </div>
    </div>
  );
}
