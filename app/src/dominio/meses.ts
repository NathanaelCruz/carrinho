export const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'] as const;
export const ABREV = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'] as const;

/** Quantas listas ficam guardadas; as mais antigas (por mês/ano) saem. */
export const LIMITE_LISTAS = 12;

export type MesAno = { ano: number; mes: number }; // mes de 1 a 12

/** Número que ordena meses: maior = mais recente. */
export function chave({ ano, mes }: MesAno): number {
  return ano * 12 + (mes - 1);
}

export function deChave(k: number): MesAno {
  return { ano: Math.floor(k / 12), mes: (k % 12) + 1 };
}

export function nomeMes(mes: number): string {
  return MESES[mes - 1];
}

export function rotulo(m: MesAno): string {
  return `${nomeMes(m.mes)} ${m.ano}`;
}

/** Mês sugerido para uma lista nova: o seguinte à mais recente, ou o mês de hoje. */
export function proximoMes(listas: MesAno[], hoje = new Date()): MesAno {
  if (!listas.length) return { ano: hoje.getFullYear(), mes: hoje.getMonth() + 1 };
  return deChave(Math.max(...listas.map(chave)) + 1);
}

/** Quantidade aceita vírgula: "1,5" → 1.5. Retorna null se não for número > 0. */
export function paraQtd(texto: string): number | null {
  const n = Number(texto.trim().replace(/\./g, '').replace(',', '.'));
  return Number.isFinite(n) && n > 0 ? n : null;
}

export function formatarQtd(n: number): string {
  return String(Math.round(n * 1000) / 1000).replace('.', ',');
}
