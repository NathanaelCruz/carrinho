import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Origem, ResumoLista } from '../dados/consultas';
import { itensDaBase } from '../dados/consultas';
import { ABREV, proximoMes, rotulo, type MesAno } from '../dominio/meses';
import { c, espaco, fontes, linha, raio, sombra } from '../tema/tema';
import { Botao, Folha, s } from './ui';

type Opcao = { chave: string; titulo: string; desc: string; meta: string; origem: Origem };

export function FolhaNovaLista({ visivel, listas, onFechar, onCriar }: {
  visivel: boolean;
  listas: ResumoLista[];
  onFechar: () => void;
  onCriar: (mes: MesAno, origem: Origem) => void;
}) {
  const db = useSQLiteContext();
  const [mes, setMes] = useState<MesAno>(() => proximoMes(listas));
  const [escolha, setEscolha] = useState('vazia');
  const [qtdBase, setQtdBase] = useState(0);

  useEffect(() => {
    if (!visivel) return;
    setMes(proximoMes(listas));
    setEscolha('vazia');
    itensDaBase(db).then((b) => setQtdBase(b.length));
  }, [visivel, listas, db]);

  const opcoes: Opcao[] = [
    { chave: 'vazia', titulo: 'Lista vazia', desc: 'do zero', meta: '', origem: { tipo: 'vazia' } },
    { chave: 'base', titulo: 'Base sugerida', desc: 'itens fixos + o que aparece em 2 das 3 últimas listas', meta: `${qtdBase} itens`, origem: { tipo: 'base' } },
    ...listas.map((l): Opcao => ({
      chave: `l${l.id}`,
      titulo: `Copiar ${rotulo(l)}`,
      desc: 'todos os itens dessa lista',
      meta: `${l.itens} itens`,
      origem: { tipo: 'copiar', listaId: l.id },
    })),
  ];
  const selecionada = opcoes.find((o) => o.chave === escolha) ?? opcoes[0];
  const existe = listas.some((l) => l.ano === mes.ano && l.mes === mes.mes);

  return (
    <Folha visivel={visivel} titulo="nova lista" onFechar={onFechar}>
      <View style={{ gap: 6 }}>
        <Text style={s.label}>Ano</Text>
        <View style={st.ano}>
          <Botao variante="fantasma" icone="chevron-left" acessibilidade="Ano anterior" onPress={() => setMes({ ...mes, ano: mes.ano - 1 })} />
          <Text style={st.anoTexto}>{mes.ano}</Text>
          <Botao variante="fantasma" icone="chevron-right" acessibilidade="Próximo ano" onPress={() => setMes({ ...mes, ano: mes.ano + 1 })} />
        </View>
      </View>

      <View style={{ gap: 6 }}>
        <Text style={s.label}>Mês</Text>
        <View style={st.meses}>
          {ABREV.map((a, i) => {
            const ativo = mes.mes === i + 1;
            return (
              <Pressable
                key={a}
                onPress={() => setMes({ ...mes, mes: i + 1 })}
                accessibilityRole="button"
                accessibilityState={{ selected: ativo }}
                style={[st.mes, ativo && { backgroundColor: c.fg, borderColor: c.fg }]}
              >
                <Text style={[st.mesTexto, ativo && { color: c.bg }]}>{a}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={{ gap: 8 }}>
        <Text style={s.label}>Começar com</Text>
        {opcoes.map((o) => {
          const ativo = o.chave === selecionada.chave;
          return (
            <Pressable
              key={o.chave}
              onPress={() => setEscolha(o.chave)}
              accessibilityRole="radio"
              accessibilityState={{ checked: ativo }}
              style={[st.opcao, ativo && st.opcaoAtiva]}
            >
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={s.corpoBold}>{o.titulo}</Text>
                <Text style={[s.dica, { fontSize: 12 }]}>{o.desc}</Text>
              </View>
              {o.meta ? <Text style={s.mono}>{o.meta}</Text> : null}
            </Pressable>
          );
        })}
        <Text style={s.dica}>
          {selecionada.origem.tipo === 'vazia' ? 'Dá pra adicionar itens depois.' : 'Os itens entram todos desmarcados, com a quantidade e o último preço.'}
        </Text>
      </View>

      {existe ? (
        <View style={st.alerta}>
          <Text style={s.corpo}>Já existe uma lista de {rotulo(mes)}. Escolhe outro mês ou abre a que já existe.</Text>
        </View>
      ) : null}

      <Botao rotulo={`Criar lista de ${rotulo(mes)}`} desativado={existe} onPress={() => onCriar(mes, selecionada.origem)} />
    </Folha>
  );
}

const st = StyleSheet.create({
  ano: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', borderWidth: linha.line, borderColor: c.border, borderRadius: raio.md, backgroundColor: c.surface },
  anoTexto: { fontFamily: fontes.mono, fontSize: 16, color: c.fg, minWidth: 64, textAlign: 'center' },
  meses: { flexDirection: 'row', flexWrap: 'wrap', gap: espaco[2] },
  mes: { width: '22.5%', flexGrow: 1, minHeight: 44, alignItems: 'center', justifyContent: 'center', borderWidth: linha.line, borderColor: c.border, borderRadius: raio.md, backgroundColor: c.surface },
  mesTexto: { fontFamily: fontes.corpoBold, fontSize: 14, color: c.fg },
  opcao: { flexDirection: 'row', alignItems: 'center', gap: espaco[2], minHeight: 48, paddingVertical: 10, paddingHorizontal: espaco[3], borderWidth: linha.line, borderColor: c.border, borderRadius: raio.md, backgroundColor: c.surface },
  opcaoAtiva: { borderColor: c.fg, boxShadow: sombra.popBtn },
  alerta: { borderWidth: linha.line, borderColor: c.danger, borderRadius: raio.md, padding: espaco[3], backgroundColor: c.surface },
});
