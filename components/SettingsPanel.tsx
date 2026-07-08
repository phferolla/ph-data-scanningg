'use client';
import { useState } from 'react';

interface Props {
  codeOverrides: Record<string, string>;
  keywordOverrides: Array<[string, string]>;
  knownSystems: string[];
  onSave: (codeOverrides: Record<string, string>, keywordOverrides: Array<[string, string]>) => void;
  onClose: () => void;
}

export default function SettingsPanel({ codeOverrides, keywordOverrides, knownSystems, onSave, onClose }: Props) {
  const [codeRows, setCodeRows] = useState<Array<[string, string]>>(
    Object.entries(codeOverrides).length ? Object.entries(codeOverrides) : [['', '']]
  );
  const [keywordRows, setKeywordRows] = useState<Array<[string, string]>>(
    keywordOverrides.length ? keywordOverrides : [['', '']]
  );

  function updateCodeRow(i: number, field: 0 | 1, value: string) {
    const next = [...codeRows];
    next[i] = field === 0 ? [value, next[i][1]] : [next[i][0], value];
    setCodeRows(next);
  }
  function updateKeywordRow(i: number, field: 0 | 1, value: string) {
    const next = [...keywordRows];
    next[i] = field === 0 ? [value, next[i][1]] : [next[i][0], value];
    setKeywordRows(next);
  }

  function handleSave() {
    const codeMap: Record<string, string> = {};
    codeRows.forEach(([code, sys]) => {
      if (code.trim() && sys.trim()) codeMap[code.trim()] = sys.trim();
    });
    const kwList: Array<[string, string]> = keywordRows
      .filter(([kw, sys]) => kw.trim() && sys.trim())
      .map(([kw, sys]) => [kw.trim(), sys.trim()]);
    onSave(codeMap, kwList);
    onClose();
  }

  return (
    <div className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-6" onClick={onClose}>
      <div
        className="bg-panel border border-border-bright rounded-xl max-w-3xl w-full max-h-[85vh] overflow-y-auto p-6 scrollbar-thin"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-display text-lg tracking-wide uppercase">Classificação de Falhas</h2>
          <button onClick={onClose} className="font-mono text-ink-dim hover:text-ink-primary text-xl leading-none">×</button>
        </div>
        <p className="font-mono text-[11px] text-ink-muted mb-6">
          Adicione ou corrija a que sistema/componente cada código de falha pertence. Isso substitui (ou complementa) o mapeamento padrão, sem precisar editar código.
        </p>

        <div className="mb-6">
          <div className="font-display text-xs tracking-wide uppercase text-ink-muted mb-2">Código → Sistema</div>
          {codeRows.map((row, i) => (
            <div key={i} className="flex gap-2 mb-2">
              <input
                value={row[0]}
                onChange={(e) => updateCodeRow(i, 0, e.target.value)}
                placeholder="Código (ex: 3005)"
                className="bg-panel-raised border border-border-bright rounded px-3 py-2 font-mono text-xs w-40"
              />
              <input
                value={row[1]}
                onChange={(e) => updateCodeRow(i, 1, e.target.value)}
                placeholder="Sistema (ex: Sistema de Colagem)"
                list="known-systems"
                className="bg-panel-raised border border-border-bright rounded px-3 py-2 font-mono text-xs flex-1"
              />
              <button
                onClick={() => setCodeRows(codeRows.filter((_, idx) => idx !== i))}
                className="font-mono text-ink-dim hover:text-danger px-2"
              >
                remover
              </button>
            </div>
          ))}
          <button
            onClick={() => setCodeRows([...codeRows, ['', '']])}
            className="font-mono text-[11px] text-steel hover:text-ink-primary mt-1"
          >
            + adicionar código
          </button>
        </div>

        <div className="mb-6">
          <div className="font-display text-xs tracking-wide uppercase text-ink-muted mb-2">
            Palavra-chave → Sistema (reserva para códigos genéricos/sem código)
          </div>
          {keywordRows.map((row, i) => (
            <div key={i} className="flex gap-2 mb-2">
              <input
                value={row[0]}
                onChange={(e) => updateKeywordRow(i, 0, e.target.value)}
                placeholder="Palavra-chave (ex: VÁLVULA)"
                className="bg-panel-raised border border-border-bright rounded px-3 py-2 font-mono text-xs w-40"
              />
              <input
                value={row[1]}
                onChange={(e) => updateKeywordRow(i, 1, e.target.value)}
                placeholder="Sistema"
                list="known-systems"
                className="bg-panel-raised border border-border-bright rounded px-3 py-2 font-mono text-xs flex-1"
              />
              <button
                onClick={() => setKeywordRows(keywordRows.filter((_, idx) => idx !== i))}
                className="font-mono text-ink-dim hover:text-danger px-2"
              >
                remover
              </button>
            </div>
          ))}
          <button
            onClick={() => setKeywordRows([...keywordRows, ['', '']])}
            className="font-mono text-[11px] text-steel hover:text-ink-primary mt-1"
          >
            + adicionar palavra-chave
          </button>
        </div>

        <datalist id="known-systems">
          {knownSystems.map((s) => <option key={s} value={s} />)}
        </datalist>

        <div className="flex justify-end gap-3 pt-4 border-t border-border">
          <button onClick={onClose} className="font-mono text-xs text-ink-muted px-4 py-2">cancelar</button>
          <button onClick={handleSave} className="font-mono text-xs bg-amber text-[#1a1206] font-semibold px-4 py-2 rounded">
            salvar e recalcular
          </button>
        </div>
      </div>
    </div>
  );
}
