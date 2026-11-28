import { useEffect, useRef } from 'react';
import { AccessibilityInfo, Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { c, fontes, movimento } from '../tema/tema';

// A única curva do Nanquim: desacelera no fim, nada quica.
const curva = Easing.bezier(0.2, 0.7, 0.2, 1);
const LARGURA = 162;
const ALTURA = 149;

/**
 * Abertura: o carrinho entra pela esquerda, o chapéu do "ô" cai em cima,
 * o logotipo sobe e tudo some. Com movimento reduzido, pula direto.
 */
export function Intro({ onFim }: { onFim: () => void }) {
  const carrinho = useRef(new Animated.Value(0)).current;
  const chapeu = useRef(new Animated.Value(0)).current;
  const nome = useRef(new Animated.Value(0)).current;
  const saida = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    let vivo = true;
    AccessibilityInfo.isReduceMotionEnabled().then((reduzido) => {
      if (!vivo) return;
      if (reduzido) return onFim();
      const anima = (v: Animated.Value, duracao: number, para = 1) =>
        Animated.timing(v, { toValue: para, duration: duracao, easing: curva, useNativeDriver: true });
      Animated.sequence([
        anima(carrinho, movimento.lento),
        Animated.parallel([anima(chapeu, movimento.base), Animated.sequence([Animated.delay(110), anima(nome, movimento.base)])]),
        Animated.delay(450),
        anima(saida, movimento.lento, 0),
      ]).start(() => vivo && onFim());
    });
    return () => { vivo = false; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <Animated.View style={[st.fundo, { opacity: saida }]} accessibilityLabel="Carrinhô" accessible>
      <View style={{ width: LARGURA, height: ALTURA }}>
        <Animated.Image
          source={require('../../assets/logo-carrinho.png')}
          style={[st.peca, {
            opacity: carrinho,
            transform: [{ translateX: carrinho.interpolate({ inputRange: [0, 1], outputRange: [-160, 0] }) }],
          }]}
        />
        <Animated.Image
          source={require('../../assets/logo-chapeu.png')}
          style={[st.peca, {
            opacity: chapeu,
            transform: [
              { translateY: chapeu.interpolate({ inputRange: [0, 1], outputRange: [-36, 0] }) },
              { rotate: chapeu.interpolate({ inputRange: [0, 1], outputRange: ['-12deg', '0deg'] }) },
            ],
          }]}
        />
      </View>
      <Animated.View style={{ alignItems: 'center', opacity: nome, transform: [{ translateY: nome.interpolate({ inputRange: [0, 1], outputRange: [14, 0] }) }] }}>
        <Text style={st.logo}>CARRINHÔ</Text>
        <Text style={st.kicker}>a lista do mês</Text>
      </Animated.View>
    </Animated.View>
  );
}

const st = StyleSheet.create({
  fundo: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, zIndex: 10, backgroundColor: c.bg, alignItems: 'center', justifyContent: 'center', gap: 20 },
  peca: { position: 'absolute', top: 0, left: 0, width: LARGURA, height: ALTURA },
  logo: { fontFamily: fontes.logo, fontSize: 32, color: c.fg, letterSpacing: 0.3 },
  kicker: { fontFamily: fontes.corpoHeavy, fontSize: 14, color: c.fgMuted, textTransform: 'lowercase', marginTop: 2 },
});
