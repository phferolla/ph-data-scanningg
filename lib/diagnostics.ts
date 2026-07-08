import { MaintenanceRecord, MachineOption, DiagnosisResult, SystemStat, ProblemStat, TipoStat, Thresholds, DEFAULT_THRESHOLDS } from './types';
import { PROBLEM_CATALOG, classifySystemWithOverrides } from './classification';

export function getMachineOptions(records: MaintenanceRecord[]): MachineOption[] {
  const counts = new Map<string, number>();
  for (const r of records) {
    const key = r.descricaoMaquina || r.maquina;
    counts.set(key, (counts.get(key) || 0) + 1);
  }
  return Array.from(counts.entries())
    .map(([key, count]) => ({ key, label: key, count }))
    .sort((a, b) => b.count - a.count);
}

export function getMonthOptions(records: MaintenanceRecord[]): string[] {
  const set = new Set<string>();
  records.forEach((r) => { if (r.anoMes) set.add(r.anoMes); });
  return Array.from(set).sort();
}

function pctFmt(n: number): number {
  return Math.round(n * 1000) / 1000;
}

function daysBetween(a: Date, b: Date): number {
  return Math.abs(a.getTime() - b.getTime()) / (1000 * 60 * 60 * 24);
}

export function runDiagnosis(
  allRecords: MaintenanceRecord[],
  machineKey: string,
  thresholds: Thresholds = DEFAULT_THRESHOLDS,
  monthFilter: string | null = null,
  codeOverrides: Record<string, string> = {},
  keywordOverrides: Array<[string, string]> = [],
): DiagnosisResult {
  // 1. Filtra pela maquina selecionada (e mes, se aplicavel), recalculando o sistema
  //    com os overrides atuais (permite editar o mapa de classificacao sem reimportar o arquivo)
  const machineRecordsRaw = allRecords.filter((r) => (r.descricaoMaquina || r.maquina) === machineKey);
  const machineRecords = machineRecordsRaw.map((r) => ({
    ...r,
    sistema: classifySystemWithOverrides(r.codigoFalha, r.descricaoManutencao, codeOverrides, keywordOverrides),
  }));
  const scoped = monthFilter ? machineRecords.filter((r) => r.anoMes === monthFilter) : machineRecords;

  // 2. Marca outliers (nao remove, so sinaliza e exclui do agregado)
  const withOutlier = scoped.map((r) => ({ ...r, outlier: r.tempoExecucaoMin > thresholds.outlierMin }));
  const consideredTime = (r: MaintenanceRecord) => (r.outlier ? 0 : r.tempoExecucaoMin);

  const totalOrdens = withOutlier.length;
  const corretivas = withOutlier.filter((r) => r.tipoManutencao.toLowerCase().startsWith('corretiva'));
  const falhasCorretivas = corretivas.length;
  const tempoParadoTotalMin = withOutlier.reduce((sum, r) => sum + consideredTime(r), 0);
  const outliersDetectados = withOutlier.filter((r) => r.outlier).length;

  const tempoParadoCorretivasMin = corretivas.reduce((sum, r) => sum + consideredTime(r), 0);
  const mttrH = falhasCorretivas > 0 ? (tempoParadoCorretivasMin / 60) / falhasCorretivas : null;

  let mtbfH: number | null = null;
  if (falhasCorretivas > 1) {
    const datesWithValue = corretivas.filter((r) => r.dataAbertura).map((r) => r.dataAbertura as Date);
    if (datesWithValue.length > 1) {
      const min = new Date(Math.min(...datesWithValue.map((d) => d.getTime())));
      const max = new Date(Math.max(...datesWithValue.map((d) => d.getTime())));
      const periodoHoras = daysBetween(min, max) * 24;
      mtbfH = periodoHoras / (falhasCorretivas - 1);
    }
  }

  const disponibilidade = mtbfH !== null && mttrH !== null ? mtbfH / (mtbfH + mttrH) : null;

  // 3. Repeticao no mesmo dia (mesmo tipo) para % geral
  const dayTypeKey = (r: MaintenanceRecord) => `${r.dataAbertura?.toDateString()}|${r.tipoManutencao}`;
  const dayTypeCounts = new Map<string, number>();
  withOutlier.forEach((r) => {
    const k = dayTypeKey(r);
    dayTypeCounts.set(k, (dayTypeCounts.get(k) || 0) + 1);
  });
  const repetidos = withOutlier.filter((r) => (dayTypeCounts.get(dayTypeKey(r)) || 0) > 1).length;
  const pctRepeticaoMesmoDia = totalOrdens > 0 ? repetidos / totalOrdens : 0;

  // 4. Pareto por sistema
  const sysMap = new Map<string, { contagem: number; tempo: number }>();
  withOutlier.forEach((r) => {
    const entry = sysMap.get(r.sistema) || { contagem: 0, tempo: 0 };
    entry.contagem += 1;
    entry.tempo += consideredTime(r);
    sysMap.set(r.sistema, entry);
  });
  const sortedSystems = Array.from(sysMap.entries())
    .map(([nome, v]) => ({ nome, contagem: v.contagem, tempoParadoMin: v.tempo }))
    .sort((a, b) => b.contagem - a.contagem);
  let acumulado = 0;
  const paretoSistema: SystemStat[] = sortedSystems.map((s) => {
    acumulado += s.contagem;
    return {
      nome: s.nome,
      contagem: s.contagem,
      tempoParadoMin: s.tempoParadoMin,
      pctDoTotal: totalOrdens > 0 ? pctFmt(s.contagem / totalOrdens) : 0,
      pctAcumulado: totalOrdens > 0 ? pctFmt(acumulado / totalOrdens) : 0,
    };
  });

  // 5. Tipos de manutencao
  const tipoMap = new Map<string, number>();
  withOutlier.forEach((r) => { tipoMap.set(r.tipoManutencao, (tipoMap.get(r.tipoManutencao) || 0) + 1); });
  const tipos: TipoStat[] = Array.from(tipoMap.entries())
    .map(([tipo, contagem]) => ({ tipo, contagem }))
    .sort((a, b) => b.contagem - a.contagem);

  // 6. Problemas especificos (por codigo) + repeticao do mesmo problema no mesmo dia
  const dayCodeKey = (r: MaintenanceRecord) => `${r.dataAbertura?.toDateString()}|${r.codigoFalha}`;
  const dayCodeCounts = new Map<string, number>();
  withOutlier.forEach((r) => {
    const k = dayCodeKey(r);
    dayCodeCounts.set(k, (dayCodeCounts.get(k) || 0) + 1);
  });
  const seenDayCode = new Set<string>();
  const problemMap = new Map<string, { descricao: string; contagem: number; tempo: number; sistema: string; diasRepeticao: number }>();
  withOutlier.forEach((r) => {
    const entry = problemMap.get(r.codigoFalha) || {
      descricao: PROBLEM_CATALOG[r.codigoFalha] || r.descricaoManutencao,
      contagem: 0, tempo: 0, sistema: r.sistema, diasRepeticao: 0,
    };
    entry.contagem += 1;
    entry.tempo += consideredTime(r);
    const dk = dayCodeKey(r);
    if ((dayCodeCounts.get(dk) || 0) >= 2 && !seenDayCode.has(dk)) {
      entry.diasRepeticao += 1;
      seenDayCode.add(dk);
    }
    problemMap.set(r.codigoFalha, entry);
  });

  const maxContagem = Math.max(1, ...Array.from(problemMap.values()).map((v) => v.contagem));
  const maxTempo = Math.max(1, ...Array.from(problemMap.values()).map((v) => v.tempo));

  const allProblems: ProblemStat[] = Array.from(problemMap.entries()).map(([codigo, v]) => {
    const pctRecorrencia = v.contagem > 0 ? v.diasRepeticao / v.contagem : 0;
    const criticidade = 0.5 * (v.contagem / maxContagem) + 0.5 * (v.tempo / maxTempo);
    let prioridade: ProblemStat['prioridade'] = 'BAIXA';
    if (criticidade >= 0.5) prioridade = 'ALTA';
    else if (criticidade >= 0.25) prioridade = 'MEDIA';

    let acaoRecomendada: string;
    if (pctRecorrencia >= thresholds.pctRecorrenciaRCA) {
      acaoRecomendada = 'Ação corretiva definitiva (RCA) — reincidência no mesmo dia indica causa raiz não eliminada';
    } else if (v.contagem >= thresholds.contagemPreventiva) {
      acaoRecomendada = 'Plano de manutenção preventiva — alta frequência justifica ação preventiva';
    } else {
      acaoRecomendada = 'Monitorar — baixa frequência, manter reativo';
    }

    return {
      codigo,
      descricao: v.descricao,
      contagem: v.contagem,
      tempoParadoMin: v.tempo,
      diasRepeticao: v.diasRepeticao,
      sistema: v.sistema,
      pctRecorrencia: pctFmt(pctRecorrencia),
      criticidade: pctFmt(criticidade),
      prioridade,
      acaoRecomendada,
    };
  }).sort((a, b) => b.contagem - a.contagem);

  const topProblemas = allProblems.slice(0, 12);
  const planoAcao = [...allProblems].sort((a, b) => b.criticidade - a.criticidade);

  // 7. Heatmap: top 12 problemas x ultimos 6 meses presentes nesse recorte
  const allMonths = Array.from(new Set(machineRecords.map((r) => r.anoMes).filter(Boolean))).sort();
  const last6 = allMonths.slice(-6);
  const heatmapLinhas = topProblemas.map((p) => {
    const valores = last6.map((mes) =>
      machineRecords.filter((r) => r.codigoFalha === p.codigo && r.anoMes === mes).length
    );
    return { descricao: p.descricao, valores };
  });

  // 8. Qualidade dos dados
  const semCodigo = withOutlier.filter((r) => r.codigoFalha === 'SEM_CODIGO').length;
  const naoMapeado = withOutlier.filter((r) => r.sistema === 'NÃO MAPEADO').length;
  const generico = withOutlier.filter((r) => r.codigoFalha === '9500').length;

  // 9. Narrativa automatica
  const datesAll = machineRecords.filter((r) => r.dataAbertura).map((r) => r.dataAbertura as Date);
  const periodoInicio = datesAll.length ? new Date(Math.min(...datesAll.map((d) => d.getTime()))) : null;
  const periodoFim = datesAll.length ? new Date(Math.max(...datesAll.map((d) => d.getTime()))) : null;
  const fmtDate = (d: Date | null) => d ? d.toLocaleDateString('pt-BR') : '—';

  const top1 = topProblemas[0];
  const topSistema = paretoSistema[0];
  let narrativa = `Sem dados suficientes para diagnóstico desta máquina no período selecionado.`;
  if (totalOrdens > 0 && top1 && topSistema) {
    narrativa = `No período de ${fmtDate(periodoInicio)} a ${fmtDate(periodoFim)}, a máquina ${machineKey} registrou ${totalOrdens} ordens de manutenção, das quais ${falhasCorretivas} foram corretivas (${(falhasCorretivas / totalOrdens * 100).toFixed(1)}% do total). `;
    if (disponibilidade !== null && mtbfH !== null && mttrH !== null) {
      narrativa += `A disponibilidade calculada foi de ${(disponibilidade * 100).toFixed(1)}%, com MTBF de ${mtbfH.toFixed(1)} horas e MTTR de ${mttrH.toFixed(2)} horas. `;
    } else {
      narrativa += `Não há falhas corretivas suficientes neste recorte para calcular MTBF/MTTR/Disponibilidade com confiança. `;
    }
    narrativa += `O problema mais recorrente foi "${top1.descricao}", responsável por ${top1.contagem} ordens e ${(top1.tempoParadoMin / 60).toFixed(1)} horas de parada. `;
    if (top1.diasRepeticao > 0) {
      narrativa += `Esse problema se repetiu no mesmo dia em ${top1.diasRepeticao} ocasiões (${(top1.pctRecorrencia * 100).toFixed(0)}% das vezes), o que é um indício técnico de que o reparo padrão aplicado não elimina a causa raiz da falha. `;
    }
    narrativa += `Do tempo total parado, ${(topSistema.pctDoTotal * 100).toFixed(1)}% das ordens estão concentradas no sistema "${topSistema.nome}" — o ponto mais crítico da máquina.`;
    if (generico / Math.max(1, totalOrdens) > 0.1) {
      narrativa += ` Atenção: ${((generico / totalOrdens) * 100).toFixed(0)}% das ordens usam um código genérico ("Outros"), o que reduz a precisão deste diagnóstico — vale detalhar melhor o apontamento futuro.`;
    }
  }

  return {
    machine: machineKey,
    periodo: { inicio: periodoInicio, fim: periodoFim },
    kpi: {
      totalOrdens, falhasCorretivas, tempoParadoTotalMin, outliersDetectados,
      mttrH, mtbfH, disponibilidade, pctRepeticaoMesmoDia,
    },
    paretoSistema,
    tipos,
    topProblemas,
    heatmap: { meses: last6, linhas: heatmapLinhas },
    planoAcao: planoAcao.slice(0, 20),
    narrativa,
    dataQuality: {
      semCodigoPct: totalOrdens > 0 ? pctFmt(semCodigo / totalOrdens) : 0,
      naoMapeadoPct: totalOrdens > 0 ? pctFmt(naoMapeado / totalOrdens) : 0,
      genericoPct: totalOrdens > 0 ? pctFmt(generico / totalOrdens) : 0,
    },
  };
}
