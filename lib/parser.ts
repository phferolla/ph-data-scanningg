import * as XLSX from 'xlsx';
import { MaintenanceRecord } from './types';
import { extractFailureCode, classifySystem } from './classification';

function normalizeHeader(h: string): string {
  return h
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

// Aliases aceitos para cada coluna - resiliente a pequenas variações no nome do cabeçalho do export.
const HEADER_ALIASES: Record<keyof RawRow, string[]> = {
  dataAbertura: ['data de abertura', 'data abertura', 'data criacao', 'data de criacao'],
  ordemManutencao: ['ordem de manutencao', 'ordem manutencao', 'numero da os', 'os'],
  status: ['status'],
  tipoManutencao: ['tipo de manutencao', 'tipo manutencao'],
  codigoAtivo: ['codigo do ativo', 'codigo ativo'],
  descricaoAtivo: ['descricao do ativo', 'descricao ativo'],
  descricaoManutencao: ['descricao da manutencao', 'descricao manutencao', 'descricao do servico'],
  maquina: ['maquina'],
  descricaoMaquina: ['descricao da maquina', 'descricao maquina'],
  servico: ['servico'],
  colaborador: ['colaborador', 'executante', 'tecnico'],
  tempoExecucaoMin: ['tempo de execucao (minutos)', 'tempo de execucao', 'tempo execucao minutos', 'tempo execucao'],
  observacao: ['observacao', 'observacoes'],
};

interface RawRow {
  dataAbertura: string;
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
  tempoExecucaoMin: string;
  observacao: string;
}

function buildColumnMap(headerRow: string[]): Partial<Record<keyof RawRow, number>> {
  const normalized = headerRow.map(normalizeHeader);
  const map: Partial<Record<keyof RawRow, number>> = {};
  (Object.keys(HEADER_ALIASES) as (keyof RawRow)[]).forEach((field) => {
    const aliases = HEADER_ALIASES[field];
    for (let i = 0; i < normalized.length; i++) {
      if (aliases.includes(normalized[i])) {
        map[field] = i;
        break;
      }
    }
  });
  return map;
}

function toDate(value: unknown): Date | null {
  if (value instanceof Date) return value;
  if (typeof value === 'number') {
    // serial de data do Excel
    const d = XLSX.SSF.parse_date_code(value);
    if (!d) return null;
    return new Date(d.y, d.m - 1, d.d);
  }
  if (typeof value === 'string' && value.trim()) {
    const parsed = new Date(value);
    if (!isNaN(parsed.getTime())) return parsed;
  }
  return null;
}

function toNumber(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') {
    const cleaned = value.replace(',', '.').trim();
    const n = parseFloat(cleaned);
    return isNaN(n) ? 0 : n;
  }
  return 0;
}

function toStr(value: unknown): string {
  if (value === null || value === undefined) return '';
  return String(value).trim();
}

export interface ParseResult {
  records: MaintenanceRecord[];
  warnings: string[];
  missingColumns: string[];
}

export async function parseMaintenanceFile(file: File): Promise<ParseResult> {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: 'array', cellDates: true });
  const sheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];
  const rows: unknown[][] = XLSX.utils.sheet_to_json(sheet, { header: 1, raw: true, defval: '' });

  const warnings: string[] = [];
  if (rows.length < 2) {
    return { records: [], warnings: ['O arquivo não contém linhas de dados.'], missingColumns: [] };
  }

  const headerRow = (rows[0] as unknown[]).map((h) => toStr(h));
  const colMap = buildColumnMap(headerRow);

  const requiredFields: (keyof RawRow)[] = [
    'dataAbertura', 'tipoManutencao', 'descricaoManutencao', 'maquina', 'descricaoMaquina', 'tempoExecucaoMin',
  ];
  const missingColumns = requiredFields.filter((f) => colMap[f] === undefined);
  if (missingColumns.length > 0) {
    warnings.push(
      `Colunas não encontradas no arquivo: ${missingColumns.join(', ')}. Confira se o export tem essas colunas com nomes reconhecíveis.`
    );
  }

  const records: MaintenanceRecord[] = [];
  for (let r = 1; r < rows.length; r++) {
    const row = rows[r] as unknown[];
    if (!row || row.every((c) => c === '' || c === null || c === undefined)) continue;

    const get = (field: keyof RawRow): unknown => {
      const idx = colMap[field];
      return idx === undefined ? '' : row[idx];
    };

    const dataAbertura = toDate(get('dataAbertura'));
    const tipoManutencao = toStr(get('tipoManutencao'));
    const descricaoManutencao = toStr(get('descricaoManutencao'));
    const maquina = toStr(get('maquina'));
    const descricaoMaquina = toStr(get('descricaoMaquina'));
    const tempoExecucaoMin = toNumber(get('tempoExecucaoMin'));

    if (!maquina && !descricaoMaquina) continue;

    const codigoFalha = extractFailureCode(descricaoManutencao);
    const sistema = classifySystem(codigoFalha, descricaoManutencao);
    const anoMes = dataAbertura
      ? `${dataAbertura.getFullYear()}-${String(dataAbertura.getMonth() + 1).padStart(2, '0')}`
      : '';

    records.push({
      dataAbertura,
      ordemManutencao: toStr(get('ordemManutencao')),
      status: toStr(get('status')),
      tipoManutencao,
      codigoAtivo: toStr(get('codigoAtivo')),
      descricaoAtivo: toStr(get('descricaoAtivo')),
      descricaoManutencao,
      maquina,
      descricaoMaquina,
      servico: toStr(get('servico')),
      colaborador: toStr(get('colaborador')),
      tempoExecucaoMin,
      observacao: toStr(get('observacao')),
      anoMes,
      codigoFalha,
      sistema,
      outlier: false, // calculado depois, no motor de diagnostico (limiar configuravel)
    });
  }

  return { records, warnings, missingColumns };
}
