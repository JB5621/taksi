import type { ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon, type IconName } from '@/components/icon';
import { Accent, Amber, Fonts, Ink } from '@/constants/theme';
import { LANGS, type Lang } from '@/lib/i18n';
import { useColors, useStore } from '@/lib/store';

type Weight = 400 | 500 | 600 | 700 | 800;

type TxtProps = {
  children: ReactNode;
  display?: boolean;
  mono?: boolean;
  weight?: Weight;
  size?: number;
  color?: string;
  lh?: number;
  style?: StyleProp<TextStyle>;
  numberOfLines?: number;
  upper?: boolean;
};

/** Text in the design's two families: Unbounded (display) and Inter (body). */
export function Txt({ children, display, mono, weight = 500, size = 16, color, lh, style, numberOfLines, upper }: TxtProps) {
  const { c } = useColors();
  const family = mono
    ? Platform.select({ ios: 'Menlo', default: 'monospace' })
    : display
      ? weight >= 700
        ? Fonts.display700
        : Fonts.display600
      : Fonts[`body${weight}` as const];
  return (
    <Text
      numberOfLines={numberOfLines}
      style={[
        {
          fontFamily: family,
          fontWeight: mono ? '600' : undefined,
          fontSize: size,
          lineHeight: lh ?? Math.round(size * (display ? 1.15 : 1.45)),
          color: color ?? c.text,
          letterSpacing: upper ? 0.7 : display && size >= 26 ? -0.02 * size : 0,
          textTransform: upper ? 'uppercase' : undefined,
        },
        style,
      ]}>
      {children}
    </Text>
  );
}

/** Full-height screen with the design's paddings and safe-area handling. */
export function Screen({
  children,
  scroll = true,
  padded = true,
  gap = 20,
  style,
}: {
  children: ReactNode;
  scroll?: boolean;
  padded?: boolean;
  gap?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const { c } = useColors();
  const insets = useSafeAreaInsets();
  const pad: ViewStyle = padded
    ? { paddingTop: insets.top + 12, paddingBottom: insets.bottom + 20, paddingHorizontal: 20 }
    : {};
  const inner = <View style={[styles.inner, pad, { gap }, style]}>{children}</View>;
  return (
    <KeyboardAvoidingView
      style={[styles.flex, { backgroundColor: c.bg }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      {scroll ? (
        <ScrollView contentContainerStyle={styles.grow} keyboardShouldPersistTaps="handled">
          {inner}
        </ScrollView>
      ) : (
        inner
      )}
    </KeyboardAvoidingView>
  );
}

/** Pushes what follows to the bottom of a Screen. */
export function Spacer() {
  return <View style={styles.flex} />;
}

export function Logo() {
  return (
    <View style={styles.row10}>
      <View style={styles.logoMark}>
        <Icon name="logo" color={Ink} strokeWidth={2.8} />
      </View>
      <Txt display weight={600} size={18}>
        Ýoldaş
      </Txt>
    </View>
  );
}

/** 48 px round icon button on a surface. `glass` is the translucent map variant. */
export function RoundButton({
  icon,
  label,
  onPress,
  glass,
  children,
}: {
  icon?: IconName;
  label: string;
  onPress: () => void;
  glass?: boolean;
  children?: ReactNode;
}) {
  const { c, mode } = useColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      hitSlop={4}
      style={({ pressed }) => [
        styles.round,
        {
          backgroundColor: glass ? (mode === 'dark' ? 'rgba(20,26,24,0.82)' : 'rgba(255,255,255,0.9)') : c.surface,
          borderColor: glass ? (mode === 'dark' ? 'rgba(255,255,255,0.08)' : c.line) : c.line,
          opacity: pressed ? 0.7 : 1,
        },
      ]}>
      {icon ? <Icon name={icon} color={c.text} strokeWidth={2.2} /> : children}
    </Pressable>
  );
}

export function BackButton({ onPress, label, glass }: { onPress: () => void; label: string; glass?: boolean }) {
  return <RoundButton icon="back" label={label} onPress={onPress} glass={glass} />;
}

/** The design's main 64 px pill: label on the left, round icon on the right. */
export function CtaButton({
  label,
  onPress,
  variant = 'accent',
  icon = 'arrowRight',
  disabled,
}: {
  label: string;
  onPress: () => void;
  variant?: 'accent' | 'inverse';
  icon?: IconName;
  disabled?: boolean;
}) {
  const { c } = useColors();
  const bg = variant === 'accent' ? Accent : c.inverse;
  const fg = variant === 'accent' ? Ink : c.onInverse;
  const circle = variant === 'accent' ? Ink : Accent;
  const iconColor = variant === 'accent' ? Accent : Ink;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.cta, { backgroundColor: bg, opacity: disabled ? 0.45 : pressed ? 0.85 : 1 }]}>
      <Txt weight={700} size={17} color={fg} style={styles.flexShrink} numberOfLines={1}>
        {label}
      </Txt>
      <View style={[styles.ctaCircle, { backgroundColor: circle }]}>
        <Icon name={icon} color={iconColor} size={22} strokeWidth={2.4} />
      </View>
    </Pressable>
  );
}

/** Outlined or plain pill button, centred label with an optional icon. */
export function GhostButton({
  label,
  onPress,
  icon,
  outline = true,
  height = 56,
  color,
  borderColor,
  fill,
}: {
  label: string;
  onPress: () => void;
  icon?: IconName;
  outline?: boolean;
  height?: number;
  color?: string;
  borderColor?: string;
  /** Solid background, for the plain filled pill (e.g. "Done"). */
  fill?: string;
}) {
  const { c } = useColors();
  const fg = color ?? c.text;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.ghost,
        {
          height,
          borderWidth: outline && !fill ? 1 : 0,
          borderColor: borderColor ?? c.line2,
          backgroundColor: fill,
          opacity: pressed ? 0.7 : 1,
        },
      ]}>
      {icon ? <Icon name={icon} color={fg} size={18} /> : null}
      <Txt weight={700} size={fill ? 17 : 15} color={fg}>
        {label}
      </Txt>
    </Pressable>
  );
}

/** 40 px outlined chip. */
export function Chip({ label, onPress, selected }: { label: string; onPress: () => void; selected?: boolean }) {
  const { c } = useColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        {
          backgroundColor: selected ? c.inverse : 'transparent',
          borderColor: selected ? c.inverse : c.line2,
          opacity: pressed ? 0.7 : 1,
        },
      ]}>
      <Txt weight={600} size={13} color={selected ? c.onInverse : c.text}>
        {label}
      </Txt>
    </Pressable>
  );
}

/** The connection pill at the top of map screens. */
export function ConnectionPill({
  mode,
  label,
  onPress,
}: {
  mode: 'online' | 'sms' | 'call';
  label: string;
  onPress?: () => void;
}) {
  const { c, mode: scheme } = useColors();
  const online = mode === 'online';
  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : 'text'}
      accessibilityLabel={label}
      disabled={!onPress}
      onPress={onPress}
      style={({ pressed }) => [
        styles.connPill,
        online
          ? {
              backgroundColor: scheme === 'dark' ? 'rgba(20,26,24,0.82)' : 'rgba(255,255,255,0.9)',
              borderWidth: 1,
              borderColor: scheme === 'dark' ? 'rgba(255,255,255,0.08)' : c.line,
            }
          : { backgroundColor: Amber },
        { opacity: pressed ? 0.8 : 1 },
      ]}>
      {online ? (
        <View style={styles.onlineDot} />
      ) : (
        <Icon name="sms" color={Ink} size={16} strokeWidth={2.2} />
      )}
      <Txt weight={online ? 600 : 700} size={14} color={online ? c.text : Ink}>
        {label}
      </Txt>
    </Pressable>
  );
}

/** Small amber "Offline" badge. */
export function OfflineBadge({ label }: { label: string }) {
  const { c } = useColors();
  return (
    <View style={[styles.badge, { backgroundColor: c.amberBg }]}>
      <View style={styles.amberDot} />
      <Txt weight={700} size={12} color={c.amberText}>
        {label}
      </Txt>
    </View>
  );
}

export function LangSwitch() {
  const { lang, update } = useStore();
  const { c } = useColors();
  const labels: Record<Lang, string> = { tm: 'TM', ru: 'RU', en: 'EN' };
  return (
    <View accessibilityRole="radiogroup" style={[styles.seg, { backgroundColor: c.surface, borderColor: c.line }]}>
      {LANGS.map((l) => {
        const on = l === lang;
        return (
          <Pressable
            key={l}
            accessibilityRole="radio"
            accessibilityState={{ checked: on }}
            onPress={() => update({ lang: l })}
            style={[styles.segBtn, on && { backgroundColor: c.inverse }]}>
            <Txt weight={on ? 700 : 600} size={13} color={on ? c.onInverse : c.muted}>
              {labels[l]}
            </Txt>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Toggle({ value, onChange, label }: { value: boolean; onChange: (v: boolean) => void; label: string }) {
  const { c } = useColors();
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked: value }}
      onPress={() => onChange(!value)}
      style={[
        styles.switch,
        {
          backgroundColor: value ? c.switchOnTrack : c.switchOffTrack,
          justifyContent: value ? 'flex-end' : 'flex-start',
        },
      ]}>
      <View style={[styles.knob, { backgroundColor: value ? c.switchOnKnob : c.switchOffKnob }]} />
    </Pressable>
  );
}

export function SectionLabel({ children }: { children: ReactNode }) {
  const { c } = useColors();
  return (
    <Txt weight={600} size={12} color={c.faint} upper style={styles.sectionLabel}>
      {children}
    </Txt>
  );
}

export function Card({ children, style, radius = 26 }: { children: ReactNode; style?: StyleProp<ViewStyle>; radius?: number }) {
  const { c } = useColors();
  return (
    <View style={[{ backgroundColor: c.surface, borderColor: c.line, borderWidth: 1, borderRadius: radius }, style]}>
      {children}
    </View>
  );
}

export function Divider() {
  const { c } = useColors();
  return <View style={[styles.divider, { backgroundColor: c.line }]} />;
}

/** Small label/value tile used on the SMS and receipt screens. */
export function InfoTile({ label, value, displayValue }: { label: string; value: string; displayValue?: boolean }) {
  const { c } = useColors();
  return (
    <View style={[styles.tile, { backgroundColor: c.raised }]}>
      <Txt weight={600} size={11} color={c.muted} upper>
        {label}
      </Txt>
      <Txt display={displayValue} weight={displayValue ? 600 : 700} size={14} numberOfLines={2}>
        {value}
      </Txt>
    </View>
  );
}

/** The bottom sheet that sits over the map art. */
export function Sheet({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const { c } = useColors();
  return (
    <View style={[styles.sheet, { backgroundColor: c.surface, borderColor: c.line }, style]}>{children}</View>
  );
}

export const styles = StyleSheet.create({
  flex: { flex: 1 },
  flexShrink: { flexShrink: 1 },
  grow: { flexGrow: 1 },
  inner: { flexGrow: 1, width: '100%', maxWidth: 520, alignSelf: 'center' },
  row10: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  logoMark: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: Accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  round: {
    width: 48,
    height: 48,
    borderRadius: 999,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cta: {
    height: 64,
    borderRadius: 999,
    paddingLeft: 24,
    paddingRight: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  ctaCircle: { width: 48, height: 48, borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
  ghost: {
    borderRadius: 999,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingHorizontal: 16,
  },
  chip: {
    height: 40,
    paddingHorizontal: 14,
    borderRadius: 999,
    borderWidth: 1,
    justifyContent: 'center',
  },
  connPill: {
    height: 40,
    paddingHorizontal: 16,
    borderRadius: 999,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  onlineDot: {
    width: 8,
    height: 8,
    borderRadius: 999,
    backgroundColor: Accent,
    boxShadow: '0 0 0 4px rgba(198,244,50,0.18)',
  },
  badge: { height: 32, paddingHorizontal: 12, borderRadius: 999, flexDirection: 'row', alignItems: 'center', gap: 6 },
  amberDot: { width: 6, height: 6, borderRadius: 999, backgroundColor: Amber },
  seg: { flexDirection: 'row', gap: 2, borderRadius: 999, borderWidth: 1, padding: 3 },
  segBtn: { height: 36, paddingHorizontal: 12, borderRadius: 999, justifyContent: 'center' },
  switch: { width: 56, height: 34, borderRadius: 999, padding: 4, flexDirection: 'row', flexShrink: 0 },
  knob: { width: 26, height: 26, borderRadius: 999, boxShadow: '0 1px 3px rgba(0,0,0,0.25)' },
  sectionLabel: { paddingHorizontal: 4 },
  divider: { height: 1, marginHorizontal: 16 },
  tile: { padding: 12, borderRadius: 18, gap: 2, flex: 1 },
  sheet: {
    borderRadius: 32,
    borderWidth: 1,
    padding: 20,
    gap: 14,
    boxShadow: '0 20px 50px rgba(0,0,0,0.5)',
  },
});
