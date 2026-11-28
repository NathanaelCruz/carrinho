import type { Centavos } from './dinheiro.ts';

/**
 * Sugestões determinísticas (sem IA): tudo sai de contagem e comparação de texto
 * sobre as suas listas e o catálogo. Mesmos dados → mesmo resultado.
 */

export type Referencia = { nome: string; qtd: number | null; preco: Centavos | null };
export type Sugestao = Referencia & { naLista: boolean };

/** "Feijão  Carioca" → "feijao carioca": ignora acento, caixa e espaço extra. */
export function normalizar(texto: string): string {
  return texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
}

/**
 * Autocomplete enquanto digita.
 * `historico`: listas em ordem de prioridade (a atual primeiro, depois as duas anteriores).
 * `catalogo`: itens de apoio, usados só depois do histórico.
 * Ordem: começa com o texto › alguma palavra começa com o texto › contém o texto;
 * empate: aparece em mais listas › veio de fonte mais prioritária.
 */
export function sugerirNomes(
  consulta: string,
  historico: Referencia[][],
  catalogo: Referencia[],
  naLista: Set<string>,
  limite = 5
): Sugestao[] {
  const q = normalizar(consulta);
  if (!q) return [];

  type Candidato = Referencia & { chave: string; freq: number; fonte: number };
  const mapa = new Map<string, Candidato>();
  historico.forEach((lista, fonte) => {
    const vistos = new Set<string>();
    for (const item of lista) {
      const chave = normalizar(item.nome);
      if (vistos.has(chave)) continue;
      vistos.add(chave);
      const atual = mapa.get(chave);
      if (atual) atual.freq += 1;
      else mapa.set(chave, { ...item, chave, freq: 1, fonte });
    }
  });
  for (const item of catalogo) {
    const chave = normalizar(item.nome);
    if (!mapa.has(chave)) mapa.set(chave, { ...item, chave, freq: 0, fonte: historico.length });
  }

  const posicao = (chave: string) => {
    if (chave.startsWith(q)) return 0;
    if (chave.split(' ').some((p) => p.startsWith(q))) return 1;
    return chave.includes(q) ? 2 : -1;
  };

  return [...mapa.values()]
    .map((c) => ({ c, pos: posicao(c.chave) }))
    .filter(({ c, pos }) => pos >= 0 && c.chave !== q)
    .sort((a, b) => a.pos - b.pos || b.c.freq - a.c.freq || a.c.fonte - b.c.fonte || a.c.chave.localeCompare(b.c.chave))
    .slice(0, limite)
    .map(({ c }) => ({ nome: c.nome, qtd: c.qtd, preco: c.preco, naLista: naLista.has(c.chave) }));
}

/**
 * Base sugerida para uma lista nova:
 * 1. todos os itens fixos;
 * 2. mais os itens que aparecem em pelo menos `minimo` das listas recentes (as 3 últimas).
 * Quantidade e preço vêm da ocorrência mais recente; sem histórico, do catálogo.
 * `recentes` vem da mais nova para a mais antiga.
 */
export function baseSugerida(recentes: Referencia[][], fixos: Referencia[], minimo = 2): Referencia[] {
  const ultimo = new Map<string, Referencia>();
  const contagem = new Map<string, number>();
  const ordem: string[] = [];
  for (const lista of recentes) {
    const vistos = new Set<string>();
    for (const item of lista) {
      const chave = normalizar(item.nome);
      if (vistos.has(chave)) continue;
      vistos.add(chave);
      if (!ultimo.has(chave)) {
        ultimo.set(chave, item);
        ordem.push(chave);
      }
      contagem.set(chave, (contagem.get(chave) ?? 0) + 1);
    }
  }

  const saida: Referencia[] = [];
  const usados = new Set<string>();
  for (const fixo of fixos) {
    const chave = normalizar(fixo.nome);
    if (usados.has(chave)) continue;
    usados.add(chave);
    const visto = ultimo.get(chave);
    saida.push(visto ? { nome: visto.nome, qtd: visto.qtd ?? fixo.qtd, preco: visto.preco ?? fixo.preco } : fixo);
  }
  for (const chave of ordem) {
    if (usados.has(chave) || (contagem.get(chave) ?? 0) < minimo) continue;
    usados.add(chave);
    saida.push(ultimo.get(chave)!);
  }
  return saida;
}
