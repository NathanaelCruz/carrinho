import { useCallback, useEffect, useRef, useState } from 'react';
import { Text, View } from 'react-native';
import { s } from './ui';

/** Recado curto que some sozinho. */
export function useAviso(duracao = 2800) {
  const [texto, setTexto] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mostrar = useCallback((t: string) => {
    if (timer.current) clearTimeout(timer.current);
    setTexto(t);
    timer.current = setTimeout(() => setTexto(''), duracao);
  }, [duracao]);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  return { texto, mostrar };
}

export function Aviso({ texto, base }: { texto: string; base: number }) {
  if (!texto) return null;
  return (
    <View style={[s.aviso, { bottom: base }]} accessibilityLiveRegion="polite">
      <Text style={s.avisoTexto}>{texto}</Text>
    </View>
  );
}
