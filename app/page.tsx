'use client';
import { useEffect, useMemo, useState } from 'react';
import { MaintenanceRecord } from '@/lib/types';
import { parseMaintenanceFile } from '@/lib/parser';
import { getMachineOptions, getMonthOptions, runDiagnosis } from '@/lib/diagnostics';
import { DEFAULT_THRESHOLDS } from '@/lib/types';
import { allKnownSystems } from '@/lib/classification';
import {
  saveRecords, loadRecords, clearRecords, mergeRecords,
  saveCodeOverrides, loadCodeOverrides, saveKeywordOverrides, loadKeywordOverrides,
  appendUploadLog, loadUploadLog, UploadLogEntry,
} from '@/lib/storage';
import { toCsv, downloadCsv } from '@/lib/csvExport';
import UploadZone from '@/components/UploadZone';
import MachineSelector from '@/components/MachineSelector';
import Gauge from '@/components/Gauge';
import KpiCard from '@/components/KpiCard';
import BarList from '@/components/BarList';
import TipoIndicators from '@/components/TipoIndicators';
import Heatmap from '@/components/Heatmap';
import ActionPlanTable from '@/components/ActionPlanTable';
import DiagnosisConsole from '@/components/DiagnosisConsole';
import SettingsPanel from '@/components/SettingsPanel';

export default function Home() {
  const [records, setRecords] = useState<MaintenanceRecord[]>([]);
  const [fileName, setFileName] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedMachine, setSelectedMachine] = useState<string>('');
  const [selectedMonth, setSelectedMonth] = useState<string | null>(null);
  const [outlierMin, setOutlierMin] = useState(DEFAULT_THRESHOLDS.outlierMin);
  const [codeOverrides, setCodeOverrides] = useState<Record<string, string>>({});
  const [keywordOverrides, setKeywordOverrides] = useState<Array<[string, string]>>([]);
  const [uploadLog, setUploadLog] = useState<UploadLogEntry[]>([]);
  const [showSettings, setShowSettings] = useState(false);
  const [showUploadMore, setShowUploadMore] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  // Load persisted state once, on the client, after mount
  useEffect(() => {
    const persisted = loadRecords();
    if (persisted.length > 0) {
      setRecords(persisted);
      const opts = getMachineOptions(persisted);
      setSelectedMachine(opts[0]?.key ?? '');
    }
    setCodeOverrides(loadCodeOverrides());
    setKeywordOverrides(loadKeywordOverrides());
    setUploadLog(loadUploadLog());
    setHydrated(true);
  }, []);

  const knownSystems = useMemo(() => allKnownSystems(codeOverrides, keywordOverrides), [codeOverrides, keywordOverrides]);

  const machines = useMemo(() => getMachineOptions(records), [records]);
  const months = useMemo(
    () => (selectedMachine ? getMonthOptions(records.filter((r) => (r.descricaoMaquina || r.maquina) === selectedMachine)) : []),
    [records, selectedMachine]
  );

  const diagnosis = useMemo(() => {
    if (!selectedMachine || records.length === 0) return null;
    return runDiagnosis(
      records, selectedMachine, { ...DEFAULT_THRESHOLDS, outlierMin }, selectedMonth,
      codeOverrides, keywordOverrides
    );
  }, [records, selectedMachine, selectedMonth, outlierMin, codeOverrides, keywordOverrides]);

  async function handleFile(file: File) {
    setLoading(true);
    setError(null);
    setFileName(file.name);
    try {
      const result = await parseMaintenanceFile(file);
      if (result.records.length === 0) {
        setError(result.warnings[0] || 'Não foi possível ler ordens de manutenção neste arquivo.');
      } else {
        const merged = mergeRecords(records, result.records);
        const addedCount = merged.length - records.length;
        setRecords(merged);
        saveRecords(merged);
        const entry = { fileName: file.name, importedAt: new Date().toISOString(), rowCount: addedCount };
        appendUploadLog(entry);
        setUploadLog([...uploadLog, entry]);
        if (!selectedMachine) {
          const opts = getMachineOptions(merged);
          setSelectedMachine(opts[0]?.key ?? '');
        }
        setSelectedMonth(null);
        if (result.warnings.length > 0) setError(result.warnings.join(' '));
      }
    } catch (e) {
      setError('Falha ao processar o arquivo. Confira se é um .xlsx, .xls ou .csv válido.');
    } finally {
      setLoading(false);
    }
  }

  function handleClearAll() {
    if (!window.confirm('Isso apaga todos os dados importados deste navegador. Confirma?')) return;
    clearRecords();
    setRecords([]);
    setFileName(null);
    setError(null);
    setSelectedMachine('');
    setSelectedMonth(null);
    setUploadLog([]);
  }

  function handleSaveSettings(newCodeOverrides: Record<string, string>, newKeywordOverrides: Array<[string, string]>) {
    setCodeOverrides(newCodeOverrides);
    setKeywordOverrides(newKeywordOverrides);
    saveCodeOverrides(newCodeOverrides);
    saveKeywordOverrides(newKeywordOverrides);
  }

  function handleExportCsv() {
    if (!diagnosis) return;
    const csv = toCsv(
      diagnosis.planoAcao.map((r) => ({
        codigo: r.codigo,
        descricao: r.descricao,
        sistema: r.sistema,
        contagem: r.contagem,
        tempo_parado_min: Math.round(r.tempoParadoMin),
        dias_repeticao: r.diasRepeticao,
        pct_recorrencia: (r.pctRecorrencia * 100).toFixed(1) + '%',
        criticidade: r.criticidade.toFixed(2),
        prioridade: r.prioridade,
        acao_recomendada: r.acaoRecomendada,
      })),
      [
        { key: 'codigo', label: 'Código' },
        { key: 'descricao', label: 'Descrição' },
        { key: 'sistema', label: 'Sistema' },
        { key: 'contagem', label: 'Ordens' },
        { key: 'tempo_parado_min', label: 'Tempo Parado (min)' },
        { key: 'dias_repeticao', label: 'Dias c/ Repetição' },
        { key: 'pct_recorrencia', label: '% Recorrência' },
        { key: 'criticidade', label: 'Criticidade' },
        { key: 'prioridade', label: 'Prioridade' },
        { key: 'acao_recomendada', label: 'Ação Recomendada' },
      ]
    );
    downloadCsv(`plano-de-acao-${selectedMachine.replace(/\s+/g, '_')}.csv`, csv);
  }

  function handlePrint() {
    window.print();
  }

  return (
    <main className="pb-16">
      <header className="border-b border-border bg-panel/60 backdrop-blur sticky top-0 z-50 no-print">
        <div className="max-w-[1240px] mx-auto px-6 py-4 flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-9 h-9 rounded bg-gradient-to-br from-amber to-[#c9862a] flex items-center justify-center font-display font-bold text-[#1a1206] text-sm">
              pH
            </div>
            <div>
              <div className="font-mono text-[10px] tracking-widest text-ink-dim uppercase">
                Diagnóstico de Confiabilidade Industrial
              </div>
              <div className="font-display font-semibold text-lg tracking-wide uppercase">pH Data Scanning</div>
            </div>
          </div>
          {diagnosis && (
            <div className="flex items-center gap-3 no-print flex-wrap">
              <MachineSelector
                machines={machines}
                selected={selectedMachine}
                onSelect={(k) => { setSelectedMachine(k); setSelectedMonth(null); }}
                months={months}
                selectedMonth={selectedMonth}
                onSelectMonth={setSelectedMonth}
              />
              <button
                onClick={() => setShowSettings(true)}
                className="font-mono text-[11px] border border-border-bright rounded-lg px-3 py-2 text-ink-muted hover:text-ink-primary hover:border-steel"
              >
                classificação
              </button>
              <button
                onClick={handleExportCsv}
                className="font-mono text-[11px] border border-border-bright rounded-lg px-3 py-2 text-ink-muted hover:text-ink-primary hover:border-steel"
              >
                exportar csv
              </button>
              <button
                onClick={handlePrint}
                className="font-mono text-[11px] border border-amber-dim rounded-lg px-3 py-2 text-amber hover:bg-amber/10"
              >
                imprimir / pdf
              </button>
            </div>
          )}
        </div>
      </header>

      <div className="max-w-[1240px] mx-auto px-6">
        {records.length === 0 ? (
          <div className="mt-14">
            <div className="text-center mb-10">
              <h1 className="font-display text-3xl tracking-wide uppercase mb-3">O médico das suas máquinas</h1>
              <p className="font-body text-ink-muted max-w-xl mx-auto">
                Importe o histórico de ordens de manutenção de uma máquina e receba, em segundos, um diagnóstico completo de confiabilidade — sem lançar nada, só examinar.
              </p>
            </div>
            <UploadZone onFile={handleFile} fileName={fileName} loading={loading} error={error} />
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4 font-mono text-[11.5px] text-ink-muted">
              <div className="bg-panel border border-border rounded-lg p-4">
                <div className="text-amber mb-1">01</div>
                Exporte as ordens de manutenção do seu SAP PM (ou sistema equivalente) para Excel ou CSV.
              </div>
              <div className="bg-panel border border-border rounded-lg p-4">
                <div className="text-amber mb-1">02</div>
                Solte o arquivo aqui. Nada é enviado a servidor nenhum — a análise roda no seu navegador.
              </div>
              <div className="bg-panel border border-border rounded-lg p-4">
                <div className="text-amber mb-1">03</div>
                Escolha a máquina e receba MTBF, MTTR, disponibilidade, Pareto e plano de ação priorizado.
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-8">
            <div className="flex items-center justify-between flex-wrap gap-3 mb-4 no-print">
              <button
                onClick={() => setShowUploadMore((v) => !v)}
                className="font-mono text-[11px] text-steel hover:text-ink-primary"
              >
                {showUploadMore ? '× fechar' : '+ importar mais dados'}
              </button>
              <div className="flex items-center gap-4">
                <span className="font-mono text-[10.5px] text-ink-dim">
                  {uploadLog.length} importação{uploadLog.length === 1 ? '' : 'ões'} · {records.length} ordens no total
                </span>
                <button onClick={handleClearAll} className="font-mono text-[11px] text-ink-dim hover:text-danger">
                  limpar todos os dados
                </button>
              </div>
            </div>

            {showUploadMore && (
              <div className="mb-6 no-print">
                <UploadZone onFile={handleFile} fileName={fileName} loading={loading} error={null} />
              </div>
            )}

            {error && (
              <div className="font-mono text-xs text-amber bg-amber/10 border border-amber-dim rounded-lg px-4 py-2.5 mb-6 no-print">
                {error}
              </div>
            )}

            {diagnosis && (
              <>
                <section>
                  <div className="flex items-baseline justify-between mb-4 flex-wrap gap-2">
                    <h2 className="font-display text-[13px] tracking-widest uppercase text-ink-muted">
                      Indicadores de confiabilidade
                    </h2>
                    <span className="font-mono text-[11px] text-ink-dim">
                      {diagnosis.kpi.totalOrdens} ordens · {diagnosis.kpi.falhasCorretivas} corretivas
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-panel border border-border rounded-xl p-5 flex flex-col items-center">
                      <Gauge
                        value={diagnosis.kpi.disponibilidade}
                        green={DEFAULT_THRESHOLDS.dispVerde}
                        amber={DEFAULT_THRESHOLDS.dispAmarelo}
                        label="Disponibilidade"
                        meta={`MTBF/(MTBF+MTTR) · meta ≥ ${(DEFAULT_THRESHOLDS.dispVerde * 100).toFixed(0)}%`}
                      />
                    </div>
                    <KpiCard
                      label="MTBF"
                      value={diagnosis.kpi.mtbfH !== null ? diagnosis.kpi.mtbfH.toFixed(0) : 'N/D'}
                      unit="horas"
                      sub="tempo médio entre falhas corretivas"
                      bench={{ label: 'META', value: `≥ ${DEFAULT_THRESHOLDS.mtbfVerdeH}h` }}
                      accent="#4C86A8"
                    />
                    <KpiCard
                      label="MTTR"
                      value={diagnosis.kpi.mttrH !== null ? diagnosis.kpi.mttrH.toFixed(2) : 'N/D'}
                      unit="horas"
                      sub="tempo médio de reparo"
                      bench={{ label: 'META', value: `≤ ${DEFAULT_THRESHOLDS.mttrVerdeH}h` }}
                      accent="#F2A93B"
                    />
                    <KpiCard
                      label="Outliers"
                      value={String(diagnosis.kpi.outliersDetectados)}
                      unit="ordens"
                      sub="excluídas do cálculo agregado"
                      bench={{ label: 'REPETIÇÃO/DIA', value: `${(diagnosis.kpi.pctRepeticaoMesmoDia * 100).toFixed(0)}%` }}
                      accent="#D14343"
                    />
                  </div>
                </section>

                <section className="mt-10 grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <div className="bg-panel border border-border rounded-xl p-5">
                    <h2 className="font-display text-[13px] tracking-widest uppercase text-ink-muted mb-4">
                      Ordens por tipo de manutenção
                    </h2>
                    <TipoIndicators tipos={diagnosis.tipos} />
                  </div>
                  <div className="bg-panel border border-border rounded-xl p-5">
                    <h2 className="font-display text-[13px] tracking-widest uppercase text-ink-muted mb-4">
                      Pareto de falhas por sistema
                    </h2>
                    <BarList
                      items={diagnosis.paretoSistema.slice(0, 7).map((s) => ({ label: s.nome, value: s.contagem }))}
                      color="#4C86A8"
                    />
                  </div>
                </section>

                <section className="mt-10 grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <div className="bg-panel border border-border rounded-xl p-5">
                    <h2 className="font-display text-[13px] tracking-widest uppercase text-ink-muted mb-4">
                      Top problemas específicos
                    </h2>
                    <BarList
                      items={diagnosis.topProblemas.slice(0, 8).map((p) => ({ label: p.descricao, value: p.contagem }))}
                      color="#4C86A8"
                    />
                  </div>
                  <div className="bg-panel border border-border rounded-xl p-5">
                    <h2 className="font-display text-[13px] tracking-widest uppercase text-ink-muted mb-4">
                      Repetição no mesmo dia
                    </h2>
                    <BarList
                      items={[...diagnosis.topProblemas]
                        .sort((a, b) => b.diasRepeticao - a.diasRepeticao)
                        .slice(0, 8)
                        .map((p) => ({ label: p.descricao, value: p.diasRepeticao }))}
                      color="#8A6423"
                      highlightColor="#D14343"
                    />
                  </div>
                </section>

                <section className="mt-10">
                  <h2 className="font-display text-[13px] tracking-widest uppercase text-ink-muted mb-4">
                    Concentração de falhas — heatmap mensal
                  </h2>
                  <Heatmap meses={diagnosis.heatmap.meses} linhas={diagnosis.heatmap.linhas} />
                </section>

                <section className="mt-10">
                  <div className="flex items-baseline justify-between mb-4 flex-wrap gap-2">
                    <h2 className="font-display text-[13px] tracking-widest uppercase text-ink-muted">
                      Plano de ação priorizado
                    </h2>
                    <span className="font-mono text-[11px] text-ink-dim">ordenado por criticidade</span>
                  </div>
                  <div className="bg-panel border border-border rounded-xl overflow-hidden">
                    <ActionPlanTable items={diagnosis.planoAcao} />
                  </div>
                </section>

                <section className="mt-10">
                  <h2 className="font-display text-[13px] tracking-widest uppercase text-ink-muted mb-4">
                    Diagnóstico automático
                  </h2>
                  <DiagnosisConsole text={diagnosis.narrativa} />
                </section>

                <section className="mt-10 bg-panel border border-border rounded-xl p-5">
                  <h2 className="font-display text-[13px] tracking-widest uppercase text-ink-muted mb-3">
                    Qualidade dos dados
                  </h2>
                  <div className="grid grid-cols-3 gap-4 font-mono text-xs text-ink-muted">
                    <div>Sem código de falha: <span className="text-ink-primary">{(diagnosis.dataQuality.semCodigoPct * 100).toFixed(0)}%</span></div>
                    <div>Não mapeado: <span className="text-ink-primary">{(diagnosis.dataQuality.naoMapeadoPct * 100).toFixed(0)}%</span></div>
                    <div>Código genérico: <span className="text-ink-primary">{(diagnosis.dataQuality.genericoPct * 100).toFixed(0)}%</span></div>
                  </div>
                  <div className="mt-4 flex items-center gap-3">
                    <label className="font-mono text-[11px] text-ink-dim">Limiar de outlier (min)</label>
                    <input
                      type="number"
                      value={outlierMin}
                      onChange={(e) => setOutlierMin(Number(e.target.value) || 0)}
                      className="bg-panel-raised border border-border-bright rounded px-2 py-1 font-mono text-xs w-20"
                    />
                  </div>
                </section>
              </>
            )}
          </div>
        )}
      </div>

      <footer className="max-w-[1240px] mx-auto px-6 mt-14 pt-5 border-t border-border font-mono text-[10.5px] text-ink-dim flex justify-between flex-wrap gap-2 no-print">
        <span>pH Data Scanning — análise 100% local, nenhum dado sai do seu navegador</span>
        <span>{records.length > 0 ? `${records.length} ordens carregadas` : ''}</span>
      </footer>

      {showSettings && (
        <SettingsPanel
          codeOverrides={codeOverrides}
          keywordOverrides={keywordOverrides}
          knownSystems={knownSystems}
          onSave={handleSaveSettings}
          onClose={() => setShowSettings(false)}
        />
      )}
    </main>
  );
}
