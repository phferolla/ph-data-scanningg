interface BarItem {
  label: string;
  value: number;
  displayValue?: string;
}

interface BarListProps {
  items: BarItem[];
  color: string;
  highlightColor?: string;
  highlightFirst?: boolean;
}

export default function BarList({ items, color, highlightColor = '#F2A93B', highlightFirst = true }: BarListProps) {
  const max = Math.max(1, ...items.map((i) => i.value));
  return (
    <div>
      {items.map((item, i) => {
        const isTop = highlightFirst && i === 0;
        const barColor = isTop ? highlightColor : color;
        const width = (item.value / max) * 100;
        return (
          <div key={item.label + i} className="flex items-center gap-3 py-2">
            <div
              className={`w-[220px] shrink-0 font-mono text-[11.5px] truncate ${isTop ? 'text-amber font-semibold' : 'text-ink-muted'}`}
              title={item.label}
            >
              {item.label}
            </div>
            <div className="flex-1 h-4 bg-panel-raised rounded overflow-hidden relative">
              <div
                className="h-full rounded-l transition-all duration-700"
                style={{ width: `${width}%`, background: barColor }}
              />
              {isTop && (
                <div
                  className="absolute inset-0 pointer-events-none rounded"
                  style={{
                    background: 'repeating-linear-gradient(135deg, rgba(242,169,59,0.12) 0 6px, transparent 6px 12px)',
                  }}
                />
              )}
            </div>
            <div className="w-14 text-right font-mono text-xs shrink-0">{item.displayValue ?? item.value}</div>
          </div>
        );
      })}
    </div>
  );
}
