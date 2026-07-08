// Mapeamento editável: código de falha -> sistema/componente.
// Para adicionar um novo código, basta acrescentar uma linha aqui.
export const CODE_TO_SYSTEM: Record<string, string> = {
  '207': 'Aplicação de Rótulo (Cilindro/Ponto)',
  '3000': 'Sistema de Colagem (Cola)',
  '3001': 'Sistema de Colagem (Cola)',
  '3002': 'Aplicação de Rótulo (Cilindro/Ponto)',
  '3003': 'Sistema de Colagem (Cola)',
  '3005': 'Aplicação de Rótulo (Cilindro/Ponto)',
  '3006': 'Corte (Facas)',
  '3008': 'Transporte/Esteira',
  '3009': 'Sistema de Colagem (Cola)',
  '3011': 'Corte (Facas)',
  '3012': 'Sistema de Colagem (Cola)',
  '3013': 'Aplicação de Rótulo (Cilindro/Ponto)',
  '3014': 'Aplicação de Rótulo (Cilindro/Ponto)',
  '3015': 'Bobina/Desdobrador',
  '3017': 'Aplicação de Rótulo (Cilindro/Ponto)',
  '3018': 'Elétrica/Automação (Sensores)',
  '3019': 'Bobina/Desdobrador',
  '3020': 'Bobina/Desdobrador',
  '3021': 'Elétrica/Automação (Sensores)',
  '3022': 'Aplicação de Rótulo (Cilindro/Ponto)',
  '3024': 'Mecânica Geral',
  '3026': 'Aplicação de Rótulo (Cilindro/Ponto)',
  '3027': 'Elétrica/Automação (Sensores)',
  '3028': 'Qualidade/Matéria-Prima',
  '3029': 'Sistema de Colagem (Cola)',
  '3031': 'Aplicação de Rótulo (Cilindro/Ponto)',
  '3032': 'Transporte/Esteira',
  '3034': 'Sistema de Colagem (Cola)',
  '4500': 'Aplicação de Rótulo (Cilindro/Ponto)',
  '7500': 'Transporte/Esteira',
  '7501': 'Transporte/Esteira',
  '7503': 'Transporte/Esteira',
  '7504': 'Transporte/Esteira',
  '9002': 'Qualidade/Matéria-Prima',
  '9005': 'Qualidade/Matéria-Prima',
  '9502': 'Transporte/Esteira',
  '9506': 'Manutenção Preventiva/Parada Programada',
  '9509': 'Qualidade/Matéria-Prima',
  '9510': 'Aplicação de Rótulo (Cilindro/Ponto)',
  '9511': 'Bobina/Desdobrador',
  '9512': 'Elétrica/Automação (Sensores)',
  '9513': 'Qualidade/Matéria-Prima',
  '9515': 'Manutenção Preventiva/Parada Programada',
  '9520': 'Qualidade/Matéria-Prima',
  '9521': 'Qualidade/Matéria-Prima',
};

// Reserva: quando o código é genérico (ex.: 9500) ou não existe, procura por palavra-chave na descrição.
// Ordem importa - a primeira palavra-chave encontrada na descrição decide o sistema.
export const KEYWORD_TO_SYSTEM: Array<[string, string]> = [
  ['CILINDRO', 'Aplicação de Rótulo (Cilindro/Ponto)'],
  ['BAILARINO', 'Bobina/Desdobrador'],
  ['BOBINA', 'Bobina/Desdobrador'],
  ['FACA', 'Corte (Facas)'],
  ['COLA', 'Sistema de Colagem (Cola)'],
  ['TRANSPORTE', 'Transporte/Esteira'],
  ['ESTEIRA', 'Transporte/Esteira'],
  ['ENROSCA', 'Transporte/Esteira'],
  ['ENERGIA', 'Elétrica/Automação (Sensores)'],
  ['SENSOR', 'Elétrica/Automação (Sensores)'],
  ['DATA', 'Elétrica/Automação (Sensores)'],
  ['ROTULO', 'Aplicação de Rótulo (Cilindro/Ponto)'],
];

export const GENERIC_CODES = new Set(['9500']);

// Descrição representativa por código (usada nos gráficos de "top problemas").
export const PROBLEM_CATALOG: Record<string, string> = {
  '207': '207 - Limpeza no cilindro',
  '3000': '3000 - Ajuste na régua da cola',
  '3001': '3001 - Ajuste na cola (rótulo abrindo)',
  '3002': '3002 - Erro de transferência',
  '3003': '3003 - Excesso de cola no cilindro',
  '3005': '3005 - Limpeza do cilindro',
  '3006': '3006 - Faca falhando corte/limpeza',
  '3008': '3008 - Rótulo estourando no rolo de tração',
  '3009': '3009 - Rótulo com excesso de cola',
  '3011': '3011 - Faca falhando corte (desgaste)',
  '3012': '3012 - Excesso de rótulo na régua de cola',
  '3013': '3013 - Ajuste no ponto do cilindro',
  '3014': '3014 - Ajuste no ponto do rótulo',
  '3015': '3015 - Alarme motion bobina (desdobrador)',
  '3017': '3017 - Rótulo perdendo ponto constantemente',
  '3018': '3018 - Falha no sensor de rótulo/data',
  '3019': '3019 - Falha no motor da plataforma giratória',
  '3020': '3020 - Falha no bailarino',
  '3021': '3021 - Falha na porta principal',
  '3022': '3022 - Variação de tamanho do rótulo',
  '3024': '3024 - Máquina travando',
  '3026': '3026 - Ajuste no ponto pós troca de bobina',
  '3027': '3027 - Ajuste na datadora',
  '3028': '3028 - Troca da validade',
  '3029': '3029 - Aguardando aquecimento da cola',
  '3031': '3031 - Troca de rótulo',
  '3032': '3032 - Garrafa enroscada no transporte',
  '3034': '3034 - Ajuste no conjunto de cola',
  '4500': '4500 - Troca de rótulo (emenda estourando)',
  '7500': '7500 - Esteira quebrada',
  '7501': '7501 - Ajuste no transporte (esteira)',
  '7503': '7503 - Falha no inversor (esteira)',
  '7504': '7504 - Ajuste no sensor (transporte)',
  '9005': '9005 - Falta de xarope',
  '9502': '9502 - Ajuste no transporte',
  '9506': '9506 - Parada programada / lubrificação',
  '9509': '9509 - Teste de material/fornecedor',
  '9510': '9510 - Treinamento / ajuste pós troca',
  '9511': '9511 - Matéria-prima não conforme (bobina)',
  '9512': '9512 - Queda de energia',
  '9513': '9513 - Falta de material de trabalho',
  '9515': '9515 - Ajuste de linha pós manutenção',
  '9520': '9520 - Ajuste pós troca de material',
  '9521': '9521 - Troca de sabor',
  '9500': '9500 - Outros (código genérico)',
};

export function extractFailureCode(descricao: string): string {
  if (!descricao) return 'SEM_CODIGO';
  const match = descricao.trim().match(/^(\d{2,5})\s*-/);
  return match ? match[1] : 'SEM_CODIGO';
}

export function classifySystem(codigo: string, descricao: string): string {
  if (codigo !== 'SEM_CODIGO' && !GENERIC_CODES.has(codigo) && CODE_TO_SYSTEM[codigo]) {
    return CODE_TO_SYSTEM[codigo];
  }
  const upper = (descricao || '').toUpperCase();
  for (const [keyword, sistema] of KEYWORD_TO_SYSTEM) {
    if (upper.includes(keyword)) return sistema;
  }
  return 'NÃO MAPEADO';
}

export function classifySystemWithOverrides(
  codigo: string,
  descricao: string,
  codeOverrides: Record<string, string>,
  keywordOverrides: Array<[string, string]>
): string {
  const codeMap = { ...CODE_TO_SYSTEM, ...codeOverrides };
  if (codigo !== 'SEM_CODIGO' && !GENERIC_CODES.has(codigo) && codeMap[codigo]) {
    return codeMap[codigo];
  }
  const upper = (descricao || '').toUpperCase();
  const keywordList = [...keywordOverrides, ...KEYWORD_TO_SYSTEM];
  for (const [keyword, sistema] of keywordList) {
    if (upper.includes(keyword.toUpperCase())) return sistema;
  }
  return 'NÃO MAPEADO';
}

export function allKnownSystems(codeOverrides: Record<string, string> = {}, keywordOverrides: Array<[string, string]> = []): string[] {
  const set = new Set<string>([
    ...Object.values(CODE_TO_SYSTEM),
    ...Object.values(codeOverrides),
    ...KEYWORD_TO_SYSTEM.map(([, s]) => s),
    ...keywordOverrides.map(([, s]) => s),
    'NÃO MAPEADO',
  ]);
  return Array.from(set).sort();
}

export function representativeDescription(codigo: string, fallback: string): string {
  return PROBLEM_CATALOG[codigo] || fallback || codigo;
}
