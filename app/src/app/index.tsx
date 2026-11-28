import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FolhaNovaLista } from '../componentes/FolhaNovaLista';
import { Adesivo, Barra, Botao, Rodape, s } from '../componentes/ui';
import { criarLista, resumoListas, type Origem, type ResumoLista } from '../dados/consultas';
import { formatarReais } from '../dominio/dinheiro';
import { LIMITE_LISTAS, nomeMes, type MesAno } from '../dominio/meses';
import { c, espaco, fontes, linha, raio, sombra } from '../tema/tema';

export default function Listas() {
  const db = useSQLiteContext();
  const { top } = useSafeAreaInsets();
  const [listas, setListas] = useState<ResumoLista[]>([]);
  const [novaAberta, setNovaAberta] = useState(false);

  const carregar = useCallback(() => { resumoListas(db).then(setListas); }, [db]);
  useFocusEffect(carregar);

  const hoje = new Date();

  async function criar(mes: MesAno, origem: Origem) {
    const r = await criarLista(db, mes, origem);
    setNovaAberta(false);
    const aviso = `Lista de ${nomeMes(mes.mes)} criada${r.itens ? ` com ${r.itens} itens.` : '.'}${r.removidas ? ' A mais antiga saiu.' : ''}`;
    router.push({ pathname: '/lista/[id]', params: { id: String(r.id), aviso } });
  }

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <ScrollView contentContainerStyle={{ padding: espaco.pad, paddingTop: top + espaco.padXl, paddingBottom: espaco.padXl }}>
        <Text style={s.kicker}>suas listas</Text>
        <Text style={[s.grito, { fontSize: 54, lineHeight: 60, marginTop: 4 }]} adjustsFontSizeToFit numberOfLines={1}>Compras</Text>
        <Text style={[s.mono, { marginTop: espaco[2] }]}>{listas.length} de {LIMITE_LISTAS} listas guardadas</Text>

        <View style={{ gap: 20, marginTop: 28 }}>
          {listas.map((l) => {
            const atual = l.mes === hoje.getMonth() + 1 && l.ano === hoje.getFullYear();
            return (
              <Pressable
                key={l.id}
                onPress={() => router.push({ pathname: '/lista/[id]', params: { id: String(l.id) } })}
                accessibilityRole="button"
                accessibilityLabel={`Abrir lista de ${nomeMes(l.mes)} ${l.ano}`}
                style={({ pressed }) => [st.cartao, pressed && st.cartaoPressionado]}
              >
                {atual ? <View style={st.adesivo}><Adesivo texto="este mês" /></View> : null}
                <View style={st.fileira}>
                  <Text style={st.mes}>{nomeMes(l.mes)}</Text>
                  <Text style={s.mono}>{l.ano}</Text>
                </View>
                <View style={st.fileira}>
                  <Text style={s.muted}>{l.comprados} de {l.itens} comprados</Text>
                  <Text style={st.total}>{formatarReais(l.total)}</Text>
                </View>
                <Barra fracao={l.itens ? l.comprados / l.itens : 0} />
              </Pressable>
            );
          })}
          {!listas.length ? <Text style={[s.muted, { textAlign: 'center', marginVertical: espaco.padXl }]}>nenhuma lista ainda.{'\n'}cria a primeira aí embaixo.</Text> : null}
        </View>

        <Text style={[s.dica, { marginTop: 28 }]}>
          Só as {LIMITE_LISTAS} listas mais recentes ficam guardadas no celular. Quando entra a 13ª, a mais antiga sai sozinha.
        </Text>
      </ScrollView>

      <Rodape>
        <Botao rotulo="Nova lista" icone="plus" onPress={() => setNovaAberta(true)} />
      </Rodape>

      <FolhaNovaLista visivel={novaAberta} listas={listas} onFechar={() => setNovaAberta(false)} onCriar={criar} />
    </View>
  );
}

const st = StyleSheet.create({
  cartao: { backgroundColor: c.surface, borderWidth: linha.line, borderColor: c.fg, borderRadius: raio.md, padding: espaco.pad, gap: 10, boxShadow: sombra.pop },
  cartaoPressionado: { transform: [{ translateX: 2 }, { translateY: 2 }], boxShadow: `2px 2px 0px ${c.fg}` },
  adesivo: { position: 'absolute', top: -13, right: espaco.pad, zIndex: 2 },
  fileira: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: espaco[2] },
  mes: { fontFamily: fontes.corpoHeavy, fontSize: 22, color: c.fg, letterSpacing: -0.4 },
  total: { fontFamily: fontes.corpoBlack, fontSize: 20, color: c.fg, letterSpacing: -0.5 },
});
