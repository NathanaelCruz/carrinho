import Feather from '@expo/vector-icons/Feather';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { mascararReais } from '../dominio/dinheiro';
import { c, espaco, fontes, linha, raio, sombra, tamanho } from '../tema/tema';

export type Icone = keyof typeof Feather.glyphMap;

/** Faixa fixa no rodapé com a ação principal da tela. */
export function Rodape({ children }: { children: ReactNode }) {
  const { bottom } = useSafeAreaInsets();
  return <View style={[s.rodape, { paddingBottom: bottom + espaco.pad }]}>{children}</View>;
}

export function Botao({ rotulo, onPress, variante = 'principal', icone, desativado, largo, acessibilidade }: {
  rotulo?: string;
  onPress: () => void;
  variante?: 'principal' | 'secundario' | 'perigo' | 'fantasma';
  icone?: Icone;
  desativado?: boolean;
  largo?: boolean;
  acessibilidade?: string;
}) {
  const cor = variante === 'principal' ? c.onAccent : variante === 'perigo' ? c.danger : c.fg;
  return (
    <Pressable
      onPress={onPress}
      disabled={desativado}
      accessibilityRole="button"
      accessibilityLabel={acessibilidade ?? rotulo}
      accessibilityState={{ disabled: !!desativado }}
      style={({ pressed }) => [
        s.botao,
        largo && { flex: 1 },
        variante === 'principal' && s.botaoPrincipal,
        variante === 'secundario' && s.botaoSecundario,
        variante === 'perigo' && s.botaoPerigo,
        variante === 'fantasma' && s.botaoFantasma,
        pressed && variante === 'principal' && s.botaoAfundado,
        desativado && { opacity: 0.45 },
      ]}
    >
      {icone ? <Feather name={icone} size={18} color={cor} /> : null}
      {rotulo ? <Text style={[s.botaoTexto, { color: cor }]}>{rotulo}</Text> : null}
    </Pressable>
  );
}

export function Campo({ rotulo, dinheiro, onChangeText, estilo, ...props }: TextInputProps & { rotulo: string; dinheiro?: boolean; estilo?: object }) {
  return (
    <View style={[{ gap: 6 }, estilo]}>
      <Text style={s.label}>{rotulo}</Text>
      {dinheiro ? (
        <View style={[s.input, { flexDirection: 'row', alignItems: 'center', gap: espaco[2] }]}>
          <Text style={s.mono}>R$</Text>
          <TextInput
            placeholder="0,00"
            placeholderTextColor={c.fgMuted}
            keyboardType="number-pad"
            style={[s.inputTexto, { flex: 1 }]}
            onChangeText={onChangeText && ((t) => onChangeText(mascararReais(t)))}
            accessibilityLabel={rotulo}
            {...props}
          />
        </View>
      ) : (
        <TextInput placeholderTextColor={c.fgMuted} style={[s.input, s.inputTexto]} onChangeText={onChangeText} accessibilityLabel={rotulo} {...props} />
      )}
    </View>
  );
}

/** Marcador de comprado: interruptor do Nanquim (musgo quando ligado). */
export function Interruptor({ ligado, onPress, rotulo }: { ligado: boolean; onPress: () => void; rotulo: string }) {
  return (
    <Pressable
      onPress={onPress}
      hitSlop={10}
      accessibilityRole="switch"
      accessibilityLabel={rotulo}
      accessibilityState={{ checked: ligado }}
      style={[s.switch, ligado && { backgroundColor: c.success, borderColor: c.fg }]}
    >
      <View style={[s.switchBola, ligado && { backgroundColor: c.surface, transform: [{ translateX: 18 }] }]} />
    </Pressable>
  );
}

export function Barra({ fracao }: { fracao: number }) {
  return (
    <View style={s.trilho}>
      <View style={{ width: `${Math.min(100, Math.max(0, fracao * 100))}%`, height: '100%', backgroundColor: c.success }} />
    </View>
  );
}

export function Adesivo({ texto }: { texto: string }) {
  return (
    <View style={s.adesivo}>
      <Text style={s.adesivoTexto}>{texto.toLowerCase()}</Text>
    </View>
  );
}

/** Folha que sobe do rodapé (formulários). Toque fora ou no X fecha. */
export function Folha({ visivel, titulo, onFechar, children }: { visivel: boolean; titulo: string; onFechar: () => void; children: ReactNode }) {
  const { bottom } = useSafeAreaInsets();
  return (
    <Modal visible={visivel} transparent animationType="slide" onRequestClose={onFechar} statusBarTranslucent navigationBarTranslucent>
      <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
        <Pressable style={s.veu} onPress={onFechar} accessibilityLabel="Fechar" />
        <View style={s.folha}>
          <View style={s.folhaTopo}>
            <Text style={s.h2}>{titulo}</Text>
            <Botao variante="fantasma" icone="x" onPress={onFechar} acessibilidade="Fechar" />
          </View>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ gap: espaco.pad, paddingBottom: bottom + espaco.padLg }}>
            {children}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

export const s = StyleSheet.create({
  kicker: { fontFamily: fontes.corpoHeavy, fontSize: tamanho.small, color: c.fgMuted, textTransform: 'lowercase' },
  grito: { fontFamily: fontes.grito, color: c.fg, textTransform: 'uppercase' },
  h2: { fontFamily: fontes.corpoHeavy, fontSize: 24, color: c.fg, textTransform: 'lowercase', letterSpacing: -0.4 },
  corpo: { fontFamily: fontes.corpo, fontSize: tamanho.body, color: c.fg },
  corpoBold: { fontFamily: fontes.corpoBold, fontSize: tamanho.body, color: c.fg },
  muted: { fontFamily: fontes.corpo, fontSize: tamanho.small, color: c.fgMuted, lineHeight: tamanho.small * 1.5 },
  mono: { fontFamily: fontes.mono, fontSize: 13, color: c.fgMuted },
  label: { fontFamily: fontes.corpoBold, fontSize: tamanho.small, color: c.fg },
  numero: { fontFamily: fontes.corpoBlack, fontSize: 26, color: c.fg, letterSpacing: -0.6 },
  dica: { fontFamily: fontes.corpo, fontSize: 13, color: c.fgMuted, lineHeight: 19 },
  riscado: { textDecorationLine: 'line-through', color: c.fgMuted },
  painel: { backgroundColor: c.surface, borderWidth: linha.line, borderColor: c.fg, borderRadius: raio.md, padding: espaco.pad, gap: espaco[3], boxShadow: sombra.pop },
  rodape: { paddingHorizontal: espaco.pad, paddingTop: espaco.pad, backgroundColor: c.bg, borderTopWidth: linha.line, borderTopColor: c.fg },
  botao: { minHeight: 48, flexDirection: 'row', gap: espaco[2], paddingVertical: espaco[3], paddingHorizontal: espaco.pad, borderRadius: raio.md, alignItems: 'center', justifyContent: 'center' },
  botaoPrincipal: { backgroundColor: c.accent, borderWidth: linha.line, borderColor: c.fg, boxShadow: sombra.popBtn },
  botaoSecundario: { backgroundColor: c.surface, borderWidth: linha.line, borderColor: c.fg },
  botaoPerigo: { borderWidth: linha.line, borderColor: c.danger },
  botaoFantasma: { minHeight: 44, minWidth: 44, paddingHorizontal: espaco[2] },
  botaoAfundado: { transform: [{ translateX: 2 }, { translateY: 2 }], boxShadow: `1px 1px 0px ${c.fg}` },
  botaoTexto: { fontFamily: fontes.corpoBold, fontSize: 15 },
  input: { minHeight: 48, backgroundColor: c.surface, borderWidth: linha.line, borderColor: c.border, borderRadius: raio.md, paddingHorizontal: espaco[3] },
  inputTexto: { fontFamily: fontes.corpo, fontSize: tamanho.body, color: c.fg, paddingVertical: 0 },
  switch: { width: 44, height: 26, borderRadius: raio.pill, backgroundColor: c.surface2, borderWidth: linha.line, borderColor: c.fgMuted, padding: 3 },
  switchBola: { width: 17, height: 17, borderRadius: raio.pill, backgroundColor: c.fgMuted },
  trilho: { height: 8, backgroundColor: c.surface2, borderRadius: raio.sm, overflow: 'hidden', borderWidth: linha.line, borderColor: c.fg },
  adesivo: { backgroundColor: c.accent, borderWidth: linha.line, borderColor: c.fg, borderRadius: raio.sm, paddingHorizontal: 9, paddingVertical: 4, transform: [{ rotate: '-4deg' }] },
  adesivoTexto: { fontFamily: fontes.corpoHeavy, fontSize: tamanho.label, color: c.onAccent },
  veu: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: 'rgba(18,17,16,0.45)' },
  folha: { marginTop: 'auto', maxHeight: '90%', backgroundColor: c.bg, borderTopWidth: linha.ink, borderColor: c.fg, borderTopLeftRadius: raio.lg, borderTopRightRadius: raio.lg, paddingHorizontal: espaco.pad, paddingTop: espaco.pad },
  folhaTopo: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: espaco[2] },
  aviso: { position: 'absolute', left: espaco.pad, right: espaco.pad, backgroundColor: c.fg, borderRadius: raio.md, paddingVertical: espaco[3], paddingHorizontal: 14 },
  avisoTexto: { fontFamily: fontes.corpo, fontSize: tamanho.small, color: c.bg },
});
