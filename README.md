# Carrinhô

App Android (Expo + React Native) de lista de compras mensal, com o visual do design system Nanquim. Ícone e abertura próprios: um carrinho em nanquim com o chapéu do "ô".

- Uma lista por mês/ano. Ficam salvas só as 12 mais recentes, no SQLite do celular.
- Cada item tem nome, quantidade e valor unitário. Os comprados ficam riscados e vão para o fim da lista.
- Sugestões determinísticas, sem IA:
  - **autocomplete**: lista atual + as duas anteriores, depois o catálogo;
  - **base sugerida** para lista nova: itens fixos + o que aparece em 2 das 3 últimas listas.
- Lista nova pode começar vazia, pela base sugerida ou copiando outra lista.
- `app/src/dados/base.json`: catálogo inicial e itens fixos, carregados no primeiro uso.

## Rodar

```bash
cd app
npm install
npm start        # abre no Expo Go (Android)
npm test         # testes do domínio (sugestões, meses)
npm run typecheck
```

Abertura: o carrinho entra, o chapéu do "ô" cai em cima e o logotipo sobe (respeita movimento reduzido).

Protótipo do layout: https://claude.ai/artifact/Aiee98T91STqHmVShZEuXh
