import { MaintenanceRecord } from './types';

const KEY_RECORDS = 'phds_records_v1';
const KEY_CODE_OVERRIDES = 'phds_code_overrides_v1';
const KEY_KEYWORD_OVERRIDES = 'phds_keyword_overrides_v1';
const KEY_UPLOAD_LOG = 'phds_upload_log_v1';

interface SerializedRecord extends Omit<MaintenanceRecord, 'dataAbertura'> {
  dataAbertura: string | null;
}

function isBrowser(): boolean {
  return typeof window !== 'undefined';
}

export function saveRecords(records: MaintenanceRecord[]): void {
  if (!isBrowser()) return;
  const serialized: SerializedRecord[] = records.map((r) => ({
    ...r,
    dataAbertura: r.dataAbertura ? r.dataAbertura.toISOString() : null,
  }));
  try {
    window.localStorage.setItem(KEY_RECORDS, JSON.stringify(serialized));
  } catch {
    // quota exceeded or unavailable - fail silently, in-memory state still works
  }
}

export function loadRecords(): MaintenanceRecord[] {
  if (!isBrowser()) return [];
  try {
    const raw = window.localStorage.getItem(KEY_RECORDS);
    if (!raw) return [];
    const parsed: SerializedRecord[] = JSON.parse(raw);
    return parsed.map((r) => ({
      ...r,
      dataAbertura: r.dataAbertura ? new Date(r.dataAbertura) : null,
    }));
  } catch {
    return [];
  }
}

export function clearRecords(): void {
  if (!isBrowser()) return;
  window.localStorage.removeItem(KEY_RECORDS);
  window.localStorage.removeItem(KEY_UPLOAD_LOG);
}

export interface UploadLogEntry {
  fileName: string;
  importedAt: string;
  rowCount: number;
}

export function appendUploadLog(entry: UploadLogEntry): void {
  if (!isBrowser()) return;
  const log = loadUploadLog();
  log.push(entry);
  try {
    window.localStorage.setItem(KEY_UPLOAD_LOG, JSON.stringify(log));
  } catch {
    // ignore
  }
}

export function loadUploadLog(): UploadLogEntry[] {
  if (!isBrowser()) return [];
  try {
    const raw = window.localStorage.getItem(KEY_UPLOAD_LOG);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

// ---- Classification overrides (editable in Settings) ----

export function saveCodeOverrides(overrides: Record<string, string>): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(KEY_CODE_OVERRIDES, JSON.stringify(overrides));
  } catch {
    // ignore
  }
}

export function loadCodeOverrides(): Record<string, string> {
  if (!isBrowser()) return {};
  try {
    const raw = window.localStorage.getItem(KEY_CODE_OVERRIDES);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function saveKeywordOverrides(overrides: Array<[string, string]>): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(KEY_KEYWORD_OVERRIDES, JSON.stringify(overrides));
  } catch {
    // ignore
  }
}

export function loadKeywordOverrides(): Array<[string, string]> {
  if (!isBrowser()) return [];
  try {
    const raw = window.localStorage.getItem(KEY_KEYWORD_OVERRIDES);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

// ---- Merge new upload into existing records, deduping by Ordem de Manutencao + Maquina ----

export function mergeRecords(existing: MaintenanceRecord[], incoming: MaintenanceRecord[]): MaintenanceRecord[] {
  const seen = new Set<string>();
  const result: MaintenanceRecord[] = [];
  const keyOf = (r: MaintenanceRecord) => `${r.maquina}|${r.ordemManutencao}|${r.dataAbertura?.getTime() ?? ''}`;

  for (const r of existing) {
    const k = keyOf(r);
    if (!seen.has(k)) {
      seen.add(k);
      result.push(r);
    }
  }
  for (const r of incoming) {
    const k = keyOf(r);
    if (!seen.has(k)) {
      seen.add(k);
      result.push(r);
    }
  }
  return result;
}
