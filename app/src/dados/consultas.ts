import type { SQLiteDatabase } from 'expo-sqlite';
import type { Centavos } from '../dominio/dinheiro';
import { chave, LIMITE_LISTAS, type MesAno } from '../dominio/meses';
import { baseSugerida, normalizar, type Referencia } from '../dominio/sugestoes';

export type Lista = MesAno & { id: number };
export type ResumoLista = Lista & { itens: number; comprados: number; total: Centavos; carrinho: Centavos };
export type Item = { id: number; lista_id: number; nome: string; qtd: number; preco: Centavos | null; comprado: boolean };

/** De onde vêm os itens de uma lista nova. */
export type Origem = { tipo: 'vazia' } | { tipo: 'base' } | { tipo: 'copiar'; listaId: number };

const ORDEM_LISTAS = 'ORDER BY ano DESC, mes DESC';

export async function resumoListas(db: SQLiteDatabase): Promise<ResumoLista[]> {
  const linhas = await db.getAllAsync<Lista & { itens: number; comprados: number | null; total: number | null; carrinho: number | null }>(
    `SELECT l.id, l.ano, l.mes,
            COUNT(i.id) AS itens,
            SUM(i.comprado) AS comprados,
            SUM(ROUND(i.qtd * COALESCE(i.preco, 0))) AS total,
            SUM(CASE WHEN i.comprado = 1 THEN ROUND(i.qtd * COALESCE(i.preco, 0)) ELSE 0 END) AS carrinho
       FROM listas l LEFT JOIN itens i ON i.lista_id = l.id
      GROUP BY l.id ${ORDEM_LISTAS}`
  );
  return linhas.map((l) => ({ ...l, comprados: l.comprados ?? 0, total: l.total ?? 0, carrinho: l.carrinho ?? 0 }));
}

export async function lerLista(db: SQLiteDatabase, id: number): Promise<Lista | null> {
  return db.getFirstAsync<Lista>('SELECT id, ano, mes FROM listas WHERE id = ?', id);
}

/** Não comprados em cima (ordem de entrada); comprados embaixo (o último marcado primeiro). */
export async function itensDaLista(db: SQLiteDatabase, listaId: number): Promise<Item[]> {
  const linhas = await db.getAllAsync<Omit<Item, 'comprado'> & { comprado: number }>(
    `SELECT id, lista_id, nome, qtd, preco, comprado FROM itens WHERE lista_id = ?
      ORDER BY comprado ASC, CASE WHEN comprado = 1 THEN comprado_em END DESC, id ASC`,
    listaId
  );
  return linhas.map((i) => ({ ...i, comprado: i.comprado === 1 }));
}

async function referencias(db: SQLiteDatabase, listaId: number): Promise<Referencia[]> {
  return db.getAllAsync<Referencia>('SELECT nome, qtd, preco FROM itens WHERE lista_id = ? ORDER BY id', listaId);
}

/** As `n` listas anteriores (por mês/ano) a `lista`. */
async function anteriores(db: SQLiteDatabase, lista: MesAno, n: number): Promise<Lista[]> {
  return db.getAllAsync<Lista>(
    `SELECT id, ano, mes FROM listas WHERE ano * 12 + (mes - 1) < ? ${ORDEM_LISTAS} LIMIT ?`,
    chave(lista), n
  );
}

/** Fontes do autocomplete: a lista atual + as duas anteriores, e o catálogo. */
export async function fontesSugestao(db: SQLiteDatabase, lista: Lista) {
  const historico = [await referencias(db, lista.id)];
  for (const l of await anteriores(db, lista, 2)) historico.push(await referencias(db, l.id));
  const catalogo = await db.getAllAsync<Referencia>('SELECT nome, qtd, preco FROM catalogo ORDER BY nome');
  return { historico, catalogo };
}

export async function itensDaBase(db: SQLiteDatabase): Promise<Referencia[]> {
  const ultimas = await db.getAllAsync<{ id: number }>(`SELECT id FROM listas ${ORDEM_LISTAS} LIMIT 3`);
  const recentes = [];
  for (const l of ultimas) recentes.push(await referencias(db, l.id));
  const fixos = await db.getAllAsync<Referencia>('SELECT nome, qtd, preco FROM catalogo WHERE fixo = 1 ORDER BY id');
  return baseSugerida(recentes, fixos);
}

/**
 * Cria a lista do mês com os itens da origem (todos desmarcados) e apaga as que
 * passarem do limite. Retorna o id novo e quantas listas antigas saíram.
 */
export async function criarLista(db: SQLiteDatabase, mes: MesAno, origem: Origem): Promise<{ id: number; itens: number; removidas: number }> {
  let itens: Referencia[] = [];
  if (origem.tipo === 'base') itens = await itensDaBase(db);
  if (origem.tipo === 'copiar') itens = await referencias(db, origem.listaId);

  let id = 0;
  let removidas = 0;
  await db.withTransactionAsync(async () => {
    const r = await db.runAsync('INSERT INTO listas (ano, mes, criada_em) VALUES (?, ?, ?)', mes.ano, mes.mes, new Date().toISOString());
    id = r.lastInsertRowId;
    for (const i of itens) {
      await db.runAsync('INSERT INTO itens (lista_id, nome, qtd, preco) VALUES (?, ?, ?, ?)', id, i.nome, i.qtd ?? 1, i.preco);
    }
    const sobra = await db.getAllAsync<{ id: number }>(`SELECT id FROM listas ${ORDEM_LISTAS} LIMIT -1 OFFSET ?`, LIMITE_LISTAS);
    for (const l of sobra) await db.runAsync('DELETE FROM listas WHERE id = ?', l.id);
    removidas = sobra.length;
  });
  return { id, itens: itens.length, removidas };
}

export async function existeLista(db: SQLiteDatabase, mes: MesAno): Promise<boolean> {
  return !!(await db.getFirstAsync('SELECT 1 FROM listas WHERE ano = ? AND mes = ?', mes.ano, mes.mes));
}

export type NovoItem = { nome: string; qtd: number; preco: Centavos | null };

export async function adicionarItem(db: SQLiteDatabase, listaId: number, item: NovoItem) {
  await db.runAsync('INSERT INTO itens (lista_id, nome, qtd, preco) VALUES (?, ?, ?, ?)', listaId, item.nome, item.qtd, item.preco);
  await lembrarNoCatalogo(db, item);
}

export async function editarItem(db: SQLiteDatabase, id: number, item: NovoItem) {
  await db.runAsync('UPDATE itens SET nome = ?, qtd = ?, preco = ? WHERE id = ?', item.nome, item.qtd, item.preco, id);
  await lembrarNoCatalogo(db, item);
}

export async function excluirItem(db: SQLiteDatabase, id: number) {
  await db.runAsync('DELETE FROM itens WHERE id = ?', id);
}

export async function marcarComprado(db: SQLiteDatabase, id: number, comprado: boolean) {
  await db.runAsync('UPDATE itens SET comprado = ?, comprado_em = ? WHERE id = ?', comprado ? 1 : 0, comprado ? new Date().toISOString() : null, id);
}

/** Guarda o último preço/qtd no catálogo, para o autocomplete lembrar depois que a lista sair. */
async function lembrarNoCatalogo(db: SQLiteDatabase, item: NovoItem) {
  const existente = await db.getAllAsync<{ id: number; nome: string }>('SELECT id, nome FROM catalogo');
  const igual = existente.find((c) => normalizar(c.nome) === normalizar(item.nome));
  if (igual) {
    await db.runAsync('UPDATE catalogo SET qtd = ?, preco = COALESCE(?, preco) WHERE id = ?', item.qtd, item.preco, igual.id);
  } else {
    await db.runAsync('INSERT OR IGNORE INTO catalogo (nome, qtd, preco) VALUES (?, ?, ?)', item.nome, item.qtd, item.preco);
  }
}
