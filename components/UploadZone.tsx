'use client';
import { useCallback, useRef, useState } from 'react';

interface UploadZoneProps {
  onFile: (file: File) => void;
  fileName: string | null;
  loading: boolean;
  error: string | null;
}

export default function UploadZone({ onFile, fileName, loading, error }: UploadZoneProps) {
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFiles = useCallback((files: FileList | null) => {
    if (files && files[0]) onFile(files[0]);
  }, [onFile]);

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => { e.preventDefault(); setDragOver(false); handleFiles(e.dataTransfer.files); }}
      onClick={() => inputRef.current?.click()}
      className={`cursor-pointer border-2 border-dashed rounded-2xl px-8 py-14 text-center transition-colors ${
        dragOver ? 'border-amber bg-amber/5' : 'border-border-bright bg-panel hover:border-steel'
      }`}
    >
      <input
        ref={inputRef}
        type="file"
        accept=".xlsx,.xls,.csv"
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />
      <div className="font-display text-lg tracking-wide uppercase text-ink-primary mb-2">
        {loading ? 'Processando…' : 'Solte o export de manutenção aqui'}
      </div>
      <div className="font-mono text-xs text-ink-muted mb-1">
        .xlsx, .xls ou .csv — exportado do seu sistema de manutenção (SAP PM ou similar)
      </div>
      <div className="font-mono text-[11px] text-ink-dim">clique para escolher o arquivo</div>
      {fileName && !loading && (
        <div className="mt-5 inline-block font-mono text-xs text-steel bg-steel/10 border border-steel-dim rounded-full px-4 py-1.5">
          {fileName}
        </div>
      )}
      {error && (
        <div className="mt-5 font-mono text-xs text-danger bg-danger/10 border border-danger-dim rounded-lg px-4 py-2.5 max-w-md mx-auto">
          {error}
        </div>
      )}
    </div>
  );
}
