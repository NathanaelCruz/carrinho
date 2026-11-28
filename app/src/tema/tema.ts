/**
 * Tokens do Nanquim (DesignSystem/tokens.json) para React Native.
 * Não invente valores aqui: mudou no tokens.json, espelhe neste arquivo.
 */
export const cores = {
  papel: {
    bg: '#F4EFE4',
    surface: '#FBF8F1',
    surface2: '#ECE5D6',
    border: '#D8CEBB',
    fg: '#1E2A2D',
    fgMuted: '#5C686A',
    accent: '#A9671A',
    accentHover: '#8E5512',
    onAccent: '#FFF8EC',
    info: '#2C6E91',
    success: '#4B7838',
    danger: '#B0392C',
  },
  pedra: {
    bg: '#121110',
    surface: '#1A1816',
    surface2: '#23201C',
    border: '#36312B',
    fg: '#ECE5D8',
    fgMuted: '#A0968A',
    accent: '#E2A04A',
    accentHover: '#F0B563',
    onAccent: '#1A1207',
    info: '#74A9C8',
    success: '#8FB57C',
    danger: '#E26B5B',
  },
} as const;

// Tema Papel é o padrão (regra 1 do Nanquim).
export const c = cores.papel;

/** No RN cada peso é uma família própria (carregadas em src/app/_layout.tsx). */
export const fontes = {
  grito: 'Ultra_400Regular',
  corpo: 'Rubik_400Regular',
  corpoBold: 'Rubik_700Bold',
  corpoHeavy: 'Rubik_800ExtraBold',
  corpoBlack: 'Rubik_900Black',
  mono: 'JetBrainsMono_300Light',
  logo: 'PermanentMarker_400Regular', // só no logotipo (regra 13 do Nanquim)
} as const;

export const tamanho = { grito: 96, display: 64, h1: 40, h2: 28, h3: 20, body: 16, small: 14, label: 12 } as const;

export const espaco = { 1: 4, 2: 8, 3: 12, pad: 16, padLg: 24, padXl: 32, 12: 48, 16: 64 } as const;

export const raio = { sm: 2, md: 4, lg: 6, pill: 999 } as const;

export const linha = { line: 1.5, ink: 2, hair: 1 } as const;

/** Sombra sólida sem blur (boxShadow exige a nova arquitetura, padrão no RN 0.76+). */
export const sombra = {
  pop: `4px 4px 0px ${c.fg}`,
  popBtn: `3px 3px 0px ${c.fg}`,
} as const;

export const movimento = { rapido: 120, base: 240, lento: 480 } as const;
