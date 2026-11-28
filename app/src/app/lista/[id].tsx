import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Feather } from '@expo/vector-icons';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Aviso, useAviso } from '../../componentes/Aviso';
import { FolhaItem } from '../../componentes/FolhaItem';
import { Barra, Botao, Interruptor, Rodape, s } from '../../componentes/ui';
import { itensDaLista, lerLista, marcarComprado, type Item, type Lista } from '../../dados/consultas';
import { formatarReais } from '../../dominio/dinheiro';
import { formatarQtd, nomeMes } from '../../dominio/meses';
import { normalizar } from '../../dominio/sugestoes';
import { c, espaco, fontes, linha } from '../../tema/tema';

export default function TelaLista() {
  const db = useSQLiteContext();
  const { top, bottom } = useSafeAreaInsets();
  const params = useLocalSearchParams<{ id: string; aviso?: string }>();
  const id = Number(params.id);
  const [lista, setLista] = useState<Lista | null>(null);
  const [itens, setItens] = useState<Item[]>([]);
  const [folha, setFolha] = useState<{ item: Item | null; modo?: 'tudo' | 'valor' } | null>(null);
  const [busca, setBusca] = useState('');
  const aviso = useAviso();

  const carregar = useCallback(async () => {
    setLista(await lerLista(db, id));
    setItens(await itensDaLista(db, id));
  }, [db, id]);

  useEffect(() => { carregar(); }, [carregar]);
  useEffect(() => { if (params.aviso) aviso.mostrar(params.aviso); }, [params.aviso]); // eslint-disable-line react-hooks/exhaustive-deps

  async function alternar(item: Item) {
    await marcarComprado(db, item.id, !item.comprado);
    carregar();
  }

  const visiveis = useMemo(() => {
    const q = normalizar(busca.trim());
    return q ? itens.filter((i) => normalizar(i.nome).includes(q)) : itens;
  }, [itens, busca]);

  if (!lista) return <View style={{ flex: 1, backgroundColor: c.bg }} />;

  const pendentes = visiveis.filter((i) => !i.comprado);
  const comprados = visiveis.filter((i) => i.comprado);
  const noCarrinho = itens.filter((i) => i.comprado);
  const valor = (i: Item) => Math.round(i.qtd * (i.preco ?? 0));
  const total = itens.reduce((t, i) => t + valor(i), 0);
  const carrinho = noCarrinho.reduce((t, i) => t + valor(i), 0);

  const linhaItem = (i: Item) => (
    <View key={i.id} style={st.linha}>
      <Interruptor ligado={i.comprado} rotulo={`${i.comprado ? 'Desmarcar' : 'Marcar como comprado'}: ${i.nome}`} onPress={() => alternar(i)} />
      <Pressable style={st.linhaMeio} onPress={() => setFolha({ item: i })} accessibilityRole="button" accessibilityLabel={`Editar ${i.nome}`}>
        <Text style={[st.nome, i.comprado && s.riscado]} numberOfLines={1}>{i.nome}</Text>
      </Pressable>
      <Pressable
        style={({ pressed }) => [st.valor, pressed && { backgroundColor: c.surface2 }]}
        onPress={() => setFolha({ item: i, modo: 'valor' })}
        accessibilityRole="button"
        accessibilityLabel={`Editar quantidade e valor de ${i.nome}`}
      >
        <Text style={[st.subtotal, i.comprado && s.riscado]}>{formatarReais(valor(i))}</Text>
        <Text style={s.mono}>{i.preco ? `${formatarQtd(i.qtd)} × ${formatarReais(i.preco)}` : `${formatarQtd(i.qtd)} un · sem preço`}</Text>
      </Pressable>
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <ScrollView contentContainerStyle={{ padding: espaco.pad, paddingTop: top + espaco[3], paddingBottom: espaco.padXl }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginLeft: -espaco[2] }}>
          <Botao variante="fantasma" icone="chevron-left" acessibilidade="Voltar para as listas" onPress={() => router.back()} />
          <Text style={s.kicker}>lista de compras</Text>
        </View>
        <Text style={[s.grito, { fontSize: 44, lineHeight: 50, marginTop: espaco[3] }]} adjustsFontSizeToFit numberOfLines={1}>{nomeMes(lista.mes)}</Text>
        <Text style={[s.mono, { marginTop: espaco[1] }]}>{lista.ano}</Text>

        <View style={[s.painel, { marginTop: 20 }]}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: espaco[3] }}>
            <View>
              <Text style={[s.kicker, { fontSize: 12 }]}>previsto</Text>
              <Text style={s.numero}>{formatarReais(total)}</Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={[s.kicker, { fontSize: 12 }]}>no carrinho</Text>
              <Text style={[s.numero, { color: c.accent }]}>{formatarReais(carrinho)}</Text>
            </View>
          </View>
          <Barra fracao={itens.length ? noCarrinho.length / itens.length : 0} />
          <Text style={s.mono}>{noCarrinho.length} de {itens.length} itens no carrinho</Text>
        </View>

        {itens.length ? (
          <View style={[s.input, st.busca]}>
            <Feather name="search" size={18} color={c.fgMuted} />
            <TextInput
              value={busca}
              onChangeText={setBusca}
              placeholder="buscar na lista"
              placeholderTextColor={c.fgMuted}
              style={[s.inputTexto, { flex: 1 }]}
              autoCorrect={false}
              returnKeyType="search"
              accessibilityLabel="Buscar item na lista"
            />
            {busca ? (
              <Pressable onPress={() => setBusca('')} hitSlop={10} accessibilityRole="button" accessibilityLabel="Limpar busca">
                <Feather name="x" size={18} color={c.fg} />
              </Pressable>
            ) : null}
          </View>
        ) : null}

        <View style={{ marginTop: espaco[3] }}>
          {pendentes.map(linhaItem)}
          {comprados.length ? (
            <View style={st.divisa}>
              <Text style={s.kicker}>no carrinho · {comprados.length}</Text>
              <View style={st.divisaLinha} />
            </View>
          ) : null}
          {comprados.map(linhaItem)}
          {itens.length && !visiveis.length ? (
            <Text style={[s.muted, { textAlign: 'center', marginVertical: 40 }]}>nenhum item com “{busca.trim()}”.</Text>
          ) : null}
          {!itens.length ? (
            <Text style={[s.muted, { textAlign: 'center', marginVertical: 40 }]}>nada por aqui ainda.{'\n'}adiciona o primeiro item aí embaixo.</Text>
          ) : null}
        </View>
      </ScrollView>

      <Aviso texto={aviso.texto} base={bottom + 96} />

      <Rodape>
        <Botao rotulo="Adicionar item" icone="plus" onPress={() => setFolha({ item: null })} />
      </Rodape>

      <FolhaItem
        visivel={!!folha}
        lista={lista}
        item={folha?.item ?? null}
        modo={folha?.modo}
        onFechar={() => setFolha(null)}
        onMudou={(texto) => { setFolha(null); carregar(); if (texto) aviso.mostrar(texto); }}
      />
    </View>
  );
}

const st = StyleSheet.create({
  linha: { flexDirection: 'row', alignItems: 'center', gap: espaco[3], paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: c.border, borderStyle: 'dashed' },
  linhaMeio: { flex: 1, minWidth: 0, minHeight: 48, justifyContent: 'center', gap: 2 },
  nome: { fontFamily: fontes.corpoBold, fontSize: 16, color: c.fg },
  valor: { alignItems: 'flex-end', justifyContent: 'center', minHeight: 48, paddingHorizontal: 6, marginRight: -6, borderRadius: 8, gap: 2 },
  busca: { flexDirection: 'row', alignItems: 'center', gap: espaco[2], marginTop: espaco.pad },
  subtotal: { fontFamily: fontes.corpoBold, fontSize: 15, color: c.fg },
  divisa: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 20, marginBottom: 4 },
  divisaLinha: { flex: 1, height: linha.line, backgroundColor: c.fg },
});
