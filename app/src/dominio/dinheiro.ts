/** Valores são sempre inteiros em centavos para evitar erro de ponto flutuante. */
export type Centavos = number;

/** "1.234,56" | "20.000,00" | "45,9" → centavos. Retorna null se não for valor. */
export function paraCentavos(texto: string): Centavos | null {
  const limpo = texto.trim().replace(/^R\$\s*/, '');
  const m = /^(\d{1,3}(?:\.\d{3})*|\d+)(?:,(\d{1,2}))?$/.exec(limpo);
  if (!m) return null;
  const inteiro = Number(m[1].replace(/\./g, ''));
  const decimal = Number((m[2] ?? '0').padEnd(2, '0'));
  return inteiro * 100 + decimal;
}

const formatador = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const formatadorNumero = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export function formatarReais(valor: Centavos): string {
  return formatador.format(valor / 100);
}

/** 123456 → "1.234,56" (sem "R$", para preencher campos). */
export function formatarNumero(valor: Centavos): string {
  return formatadorNumero.format(valor / 100);
}

/**
 * Máscara de digitação estilo app de banco: usa só os dígitos e preenche da
 * direita para a esquerda. "5" → "0,05", "500000" → "5.000,00".
 */
export function mascararReais(texto: string): string {
  const digitos = texto.replace(/\D/g, '').replace(/^0+/, '').slice(0, 13);
  return digitos ? formatarNumero(Number(digitos)) : '';
}
