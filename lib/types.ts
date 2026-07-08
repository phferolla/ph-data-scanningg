export interface MaintenanceRecord {
  dataAbertura: Date | null;
  ordemManutencao: string;
  status: string;
  tipoManutencao: string;
  codigoAtivo: string;
  descricaoAtivo: string;
  descricaoManutencao: string;
  maquina: string;
  descricaoMaquina: string;
  servico: string;
  colaborador: string;
  tempoExecucaoMin: number;
  observacao: string;
  // derived
  anoMes: string;
  codigoFalha: string;
  sistema: string;
  outlier: boolean;
}

export interface MachineOption {
  key: string;
  label: string;
  count: number;
}

export interface SystemStat {
  nome: string;
  contagem: number;
  tempoParadoMin: number;
  pctDoTotal: number;
  pctAcumulado: number;
}

export interface ProblemStat {
  codigo: string;
  descricao: string;
  contagem: number;
  tempoParadoMin: number;
  diasRepeticao: number;
  sistema: string;
  pctRecorrencia: number;
  criticidade: number;
  prioridade: 'ALTA' | 'MEDIA' | 'BAIXA';
  acaoRecomendada: string;
}

export interface TipoStat {
  tipo: string;
  contagem: number;
}

export interface HeatmapRow {
  descricao: string;
  valores: number[];
}

export interface Thresholds {
  outlierMin: number;
  dispVerde: number;
  dispAmarelo: number;
  mtbfVerdeH: number;
  mtbfAmareloH: number;
  mttrVerdeH: number;
  mttrAmareloH: number;
  pctRecorrenciaRCA: number;
  contagemPreventiva: number;
}

export const DEFAULT_THRESHOLDS: Thresholds = {
  outlierMin: 120,
  dispVerde: 0.90,
  dispAmarelo: 0.80,
  mtbfVerdeH: 100,
  mtbfAmareloH: 50,
  mttrVerdeH: 2,
  mttrAmareloH: 4,
  pctRecorrenciaRCA: 0.25,
  contagemPreventiva: 20,
};

export interface DiagnosisResult {
  machine: string;
  periodo: { inicio: Date | null; fim: Date | null };
  kpi: {
    totalOrdens: number;
    falhasCorretivas: number;
    tempoParadoTotalMin: number;
    outliersDetectados: number;
    mttrH: number | null;
    mtbfH: number | null;
    disponibilidade: number | null;
    pctRepeticaoMesmoDia: number;
  };
  paretoSistema: SystemStat[];
  tipos: TipoStat[];
  topProblemas: ProblemStat[];
  heatmap: { meses: string[]; linhas: HeatmapRow[] };
  planoAcao: ProblemStat[];
  narrativa: string;
  dataQuality: { semCodigoPct: number; naoMapeadoPct: number; genericoPct: number };
}
