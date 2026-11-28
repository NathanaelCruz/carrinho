import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { adicionarItem, editarItem, excluirItem, fontesSugestao, type Item, type Lista } from '../dados/consultas';
import { formatarNumero, formatarReais, paraCentavos } from '../dominio/dinheiro';
import { formatarQtd, paraQtd } from '../dominio/meses';
import { normalizar, sugerirNomes, type Referencia } from '../dominio/sugestoes';
import { c, espaco, fontes, linha, raio, sombra } from '../tema/tema';
import { Botao, Campo, Folha, s } from './ui';

type Fontes = { historico: Referencia[][]; catalogo: Referencia[] };

/**
 * Adicionar (item = null) ou editar um item. Avisa o pai com uma mensagem quando algo muda.
 * modo "valor": edição rápida, só quantidade e valor unitário (sem nome, sem excluir).
 */
export function FolhaItem({ visivel, lista, item, modo = 'tudo', onFechar, onMudou }: {
  visivel: boolean;
  lista: Lista;
  item: Item | null;
  modo?: 'tudo' | 'valor';
  onFechar: () => void;
  onMudou: (aviso?: string) => void;
}) {
  const db = useSQLiteContext();
  const [nome, setNome] = useState('');
  const [qtd, setQtd] = useState('1');
  const [preco, setPreco] = useState('');
  const [confirmar, setConfirmar] = useState(false);
  const [fontesSug, setFontesSug] = useState<Fontes>({ historico: [], catalogo: [] });

  useEffect(() => {
    if (!visivel) return;
    setNome(item?.nome ?? '');
    setQtd(item ? formatarQtd(item.qtd) : '1');
    setPreco(item?.preco ? formatarNumero(item.preco) : '');
    setConfirmar(false);
    fontesSugestao(db, lista).then(setFontesSug);
  }, [visivel, item, lista, db]);

  const sugestoes = useMemo(() => {
    const naLista = new Set((fontesSug.historico[0] ?? []).map((r) => normalizar(r.nome)));
    if (item) naLista.delete(normalizar(item.nome));
    return sugerirNomes(nome, fontesSug.historico, fontesSug.catalogo, naLista);
  }, [nome, fontesSug, item]);

  const qtdNum = paraQtd(qtd);
  const precoNum = preco ? paraCentavos(preco) : null;
  const subtotal = Math.round((qtdNum ?? 0) * (precoNum ?? 0));
  const podeSalvar = !!nome.trim() && qtdNum != null;
  const soValor = modo === 'valor' && !!item;

  function escolher(r: Referencia) {
    setNome(r.nome);
    if (!item && r.qtd) setQtd(formatarQtd(r.qtd));
    if (!preco && r.preco) setPreco(formatarNumero(r.preco));
  }

  function mudarQtd(delta: number) {
    const atual = qtdNum ?? 0;
    const novo = delta > 0 ? Math.floor(atual) + 1 : Math.max(1, Math.ceil(atual) - 1);
    setQtd(formatarQtd(novo));
  }

  async function salvar() {
    if (!podeSalvar) return;
    const dados = { nome: nome.trim(), qtd: qtdNum!, preco: precoNum };
    if (item) await editarItem(db, item.id, dados);
    else await adicionarItem(db, lista.id, dados);
    onMudou();
  }

  async function excluir() {
    if (!item) return;
    await excluirItem(db, item.id);
    onMudou(`“${item.nome}” saiu da lista.`);
  }

  return (
    <Folha visivel={visivel} titulo={soValor ? item.nome : item ? 'editar item' : 'novo item'} onFechar={onFechar}>
      {soValor ? null : <View style={{ gap: 6 }}>
        <Campo rotulo="Nome" value={nome} onChangeText={setNome} placeholder="ex.: arroz 5kg" autoCapitalize="sentences" autoCorrect={false} autoFocus={!item} />
        {sugestoes.length ? (
          <View style={st.sugestoes}>
            {sugestoes.map((r, i) => (
              <Pressable
                key={r.nome}
                onPress={() => escolher(r)}
                accessibilityRole="button"
                accessibilityLabel={`Usar ${r.nome}`}
                style={({ pressed }) => [st.sugestao, i > 0 && st.sugestaoDivisa, pressed && { backgroundColor: c.surface2 }]}
              >
                <Text style={[s.corpo, { flex: 1 }]} numberOfLines={1}>{r.nome}</Text>
                <Text style={s.mono}>{r.naLista ? 'já na lista' : r.preco ? `último ${formatarReais(r.preco)}` : ''}</Text>
              </Pressable>
            ))}
          </View>
        ) : null}
      </View>}

      <View style={{ flexDirection: 'row', gap: espaco[3] }}>
        <View style={{ flex: 1, gap: 6 }}>
          <Text style={s.label}>Quantidade</Text>
          <View style={st.passo}>
            <Pressable style={st.passoBotao} onPress={() => mudarQtd(-1)} accessibilityRole="button" accessibilityLabel="Diminuir quantidade">
              <Text style={st.passoSinal}>−</Text>
            </Pressable>
            <TextInput value={qtd} onChangeText={setQtd} keyboardType="decimal-pad" style={st.passoTexto} accessibilityLabel="Quantidade" />
            <Pressable style={st.passoBotao} onPress={() => mudarQtd(1)} accessibilityRole="button" accessibilityLabel="Aumentar quantidade">
              <Text style={st.passoSinal}>+</Text>
            </Pressable>
          </View>
        </View>
        <Campo rotulo="Valor unitário" dinheiro value={preco} onChangeText={setPreco} estilo={{ flex: 1 }} autoFocus={soValor} selectTextOnFocus />
      </View>

      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
        <Text style={s.kicker}>subtotal</Text>
        <Text style={[s.numero, { fontSize: 22 }]}>{formatarReais(subtotal)}</Text>
      </View>

      {confirmar && item ? (
        <View style={st.alerta}>
          <Text style={s.corpoBold}>Excluir “{item.nome}”?</Text>
          <Text style={s.muted}>Isso não pode ser desfeito.</Text>
          <View style={{ flexDirection: 'row', gap: espaco[2], marginTop: espaco[2] }}>
            <Botao rotulo="Cancelar" variante="secundario" largo onPress={() => setConfirmar(false)} />
            <Botao rotulo="Excluir" variante="perigo" largo onPress={excluir} />
          </View>
        </View>
      ) : (
        <View style={{ flexDirection: 'row', gap: espaco[2] }}>
          {item && !soValor ? <Botao variante="perigo" icone="trash-2" acessibilidade="Excluir item" onPress={() => setConfirmar(true)} /> : null}
          <Botao rotulo={item ? 'Salvar' : 'Adicionar'} largo desativado={!podeSalvar} onPress={salvar} />
        </View>
      )}
    </Folha>
  );
}

const st = StyleSheet.create({
  sugestoes: { backgroundColor: c.surface, borderWidth: linha.line, borderColor: c.fg, borderRadius: raio.md, boxShadow: sombra.pop, overflow: 'hidden' },
  sugestao: { flexDirection: 'row', alignItems: 'center', gap: espaco[2], minHeight: 44, paddingHorizontal: espaco[3] },
  sugestaoDivisa: { borderTopWidth: 1, borderTopColor: c.border, borderStyle: 'dashed' },
  passo: { flexDirection: 'row', alignItems: 'center', minHeight: 48, borderWidth: linha.line, borderColor: c.border, borderRadius: raio.md, backgroundColor: c.surface },
  passoBotao: { width: 44, height: 46, alignItems: 'center', justifyContent: 'center' },
  passoSinal: { fontFamily: fontes.corpoBold, fontSize: 20, color: c.fg },
  passoTexto: { flex: 1, minWidth: 0, textAlign: 'center', fontFamily: fontes.corpoBold, fontSize: 16, color: c.fg, paddingVertical: 0 },
  alerta: { borderWidth: linha.line, borderColor: c.danger, borderRadius: raio.md, padding: espaco[3], backgroundColor: c.surface, gap: 2 },
});
