// Ýoldaş design tokens, taken from the design canvas.

export const Accent = '#C6F432';
export const Amber = '#FFB547';
export const Ink = '#0A0E0D';

export const Palettes = {
  dark: {
    bg: '#0A0E0D',
    mapBg: '#0F1513',
    surface: '#141A18',
    raised: '#1C2421',
    line: '#26302C',
    line2: '#33403A',
    text: '#F2F5F3',
    muted: '#A3AEA9',
    label: '#C9D2CD',
    faint: '#8E9A94',
    placeholder: '#7F8B85',
    inverse: '#F2F5F3',
    onInverse: '#0A0E0D',
    danger: '#FF8A78',
    dangerLine: '#4A2A24',
    amberBg: '#2A2112',
    amberText: '#FFD58A',
    amberSub: '#E8C88E',
    switchOnTrack: Accent,
    switchOnKnob: Ink,
    switchOffTrack: '#33403A',
    switchOffKnob: '#A3AEA9',
    map: { road: '#1C2522', main: '#28332E', park: '#12261B', label: '#6E7C76', parkLabel: '#5F7A69' },
  },
  light: {
    bg: '#F4F6F3',
    mapBg: '#E9EDE7',
    surface: '#FFFFFF',
    raised: '#EEF1EC',
    line: '#E1E5DF',
    line2: '#C9CFC6',
    text: '#0E1412',
    muted: '#5B6661',
    label: '#3C4743',
    faint: '#5B6661',
    placeholder: '#7A847F',
    inverse: '#0E1412',
    onInverse: '#FFFFFF',
    danger: '#B3261E',
    dangerLine: '#EBC4BF',
    amberBg: '#FFF1D9',
    amberText: '#7A4A00',
    amberSub: '#7A5A20',
    switchOnTrack: '#0E1412',
    switchOnKnob: Accent,
    switchOffTrack: '#C9CFC6',
    switchOffKnob: '#FFFFFF',
    map: { road: '#FFFFFF', main: '#D6DCD3', park: '#D3E8D2', label: '#6B7570', parkLabel: '#4D6B55' },
  },
};

export type Palette = (typeof Palettes)['dark'];

/** Font family names, as registered by useFonts in the root layout. */
export const Fonts = {
  display600: 'Unbounded_600SemiBold',
  display700: 'Unbounded_700Bold',
  body400: 'Inter_400Regular',
  body500: 'Inter_500Medium',
  body600: 'Inter_600SemiBold',
  body700: 'Inter_700Bold',
  body800: 'Inter_800ExtraBold',
} as const;

/** Space the floating tab nav takes at the bottom (height + margins), on top of the safe-area inset. */
export const NAV_SPACE = 68 + 16 + 12;
