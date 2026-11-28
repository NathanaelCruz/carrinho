import type { SQLiteDatabase } from 'expo-sqlite';
import { paraCentavos } from '../dominio/dinheiro';
import base from './base.json';

const VERSAO = 1;

/** Cria/atualiza o schema. Preços em centavos; mes de 1 a 12. */
export async function migrar(db: SQLiteDatabase) {
  await db.execAsync('PRAGMA foreign_keys = ON');
  const atual = (await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version'))?.user_version ?? 0;
  if (atual >= VERSAO) return;
  if (atual < 1) await criarV1(db);
  await db.execAsync(`PRAGMA user_version = ${VERSAO}`);
}

async function criarV1(db: SQLiteDatabase) {
  await db.execAsync(`
    PRAGMA journal_mode = WAL;

    CREATE TABLE listas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      ano INTEGER NOT NULL,
      mes INTEGER NOT NULL,
      criada_em TEXT NOT NULL,
      UNIQUE (ano, mes)
    );

    CREATE TABLE itens (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      lista_id INTEGER NOT NULL REFERENCES listas(id) ON DELETE CASCADE,
      nome TEXT NOT NULL,
      qtd REAL NOT NULL DEFAULT 1,
      preco INTEGER,
      comprado INTEGER NOT NULL DEFAULT 0,
      comprado_em TEXT
    );
    CREATE INDEX itens_lista ON itens(lista_id);

    -- Catálogo: apoio ao autocomplete e itens fixos da base sugerida.
    CREATE TABLE catalogo (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT NOT NULL UNIQUE,
      categoria TEXT,
      fixo INTEGER NOT NULL DEFAULT 0,
      qtd REAL,
      preco INTEGER
    );
  `);

  await db.withTransactionAsync(async () => {
    for (const i of base.itens) {
      const preco = i.preco == null ? null : paraCentavos(i.preco.toFixed(2).replace('.', ','));
      await db.runAsync(
        'INSERT OR IGNORE INTO catalogo (nome, categoria, fixo, qtd, preco) VALUES (?, ?, ?, ?, ?)',
        i.nome, i.categoria, i.fixo ? 1 : 0, i.qtd, preco
      );
    }
  });
}
