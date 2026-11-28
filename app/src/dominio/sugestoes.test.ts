/// <reference types="node" />
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { baseSugerida, normalizar, sugerirNomes, type Referencia } from './sugestoes.ts';
import { chave, deChave, formatarQtd, paraQtd, proximoMes } from './meses.ts';

const r = (nome: string, preco: number | null = null, qtd: number | null = 1): Referencia => ({ nome, qtd, preco });

test('normalizar ignora acento, caixa e espaços', () => {
  assert.equal(normalizar('  Feijão   CARIOCA '), 'feijao carioca');
});

test('sugerirNomes: prefixo antes de palavra, palavra antes de trecho', () => {
  const atual = [r('Peito de peru'), r('Pera')];
  const sugs = sugerirNomes('pe', [atual], [r('Pepino'), r('Tempero pronto')], new Set());
  assert.deepEqual(sugs.map((s) => s.nome), ['Peito de peru', 'Pera', 'Pepino', 'Tempero pronto']);
});

test('sugerirNomes: frequência no histórico desempata e catálogo vem depois', () => {
  const sugs = sugerirNomes('ca', [[r('Café')], [r('Café'), r('Cebola')], [r('Carne moída')]], [r('Cajá')], new Set());
  assert.deepEqual(sugs.map((s) => s.nome), ['Café', 'Carne moída', 'Cajá']);
});

test('sugerirNomes: marca o que já está na lista e ignora o texto idêntico', () => {
  const sugs = sugerirNomes('feijao', [[r('Feijão'), r('Feijão preto')]], [], new Set(['feijao preto']));
  assert.deepEqual(sugs, [{ nome: 'Feijão preto', qtd: 1, preco: null, naLista: true }]);
});

test('baseSugerida: fixos + itens em 2 das 3 últimas, com o preço mais recente', () => {
  const nov = [r('Arroz', 2790), r('Café', 1890)];
  const out = [r('Café', 1790), r('Azeite', 3290)];
  const set = [r('Azeite', 3000), r('Alho', 399)];
  const base = baseSugerida([nov, out, set], [r('Leite', 539, 3), r('arroz', 2500)]);
  assert.deepEqual(base, [r('Leite', 539, 3), r('Arroz', 2790), r('Café', 1890), r('Azeite', 3290)]);
});

test('meses: chave, próximo mês e quantidade', () => {
  assert.deepEqual(deChave(chave({ ano: 2026, mes: 12 }) + 1), { ano: 2027, mes: 1 });
  assert.deepEqual(proximoMes([{ ano: 2026, mes: 10 }, { ano: 2026, mes: 11 }]), { ano: 2026, mes: 12 });
  assert.equal(paraQtd('1,5'), 1.5);
  assert.equal(paraQtd('0'), null);
  assert.equal(formatarQtd(1.5), '1,5');
});
