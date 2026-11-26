import { StyleSheet, TextInput, View } from 'react-native';

import { Icon } from '@/components/icon';
import { Txt } from '@/components/ui';
import { Accent, Fonts, Ink } from '@/constants/theme';
import { useColors } from '@/lib/store';

/** Formats 8 digits as "65 00 12 34". */
export function formatPhone(digits: string) {
  return digits.replace(/(\d{2})(?=\d)/g, '$1 ').trim();
}

export function maskPhone(digits: string) {
  if (digits.length < 8) return `+993 ${formatPhone(digits)}`;
  return `+993 ${digits.slice(0, 2)} •• •• ${digits.slice(6)}`;
}

type Props = {
  label: string;
  value: string;
  onChange: (digits: string) => void;
  /** Highlighted (focused-style) variant from the registration screen. */
  highlight?: boolean;
};

/** "+993" prefix plus 8-digit number, as in the design. */
export function PhoneInput({ label, value, onChange, highlight }: Props) {
  const { c } = useColors();
  const valid = value.length === 8;
  return (
    <View style={styles.wrap}>
      <Txt weight={600} size={13} color={highlight ? Accent : c.label} style={styles.label}>
        {label}
      </Txt>
      <View
        style={[
          styles.field,
          { backgroundColor: highlight ? c.raised : c.surface, borderColor: highlight ? Accent : c.line },
          highlight && styles.highlight,
        ]}>
        <View style={[styles.prefix, { backgroundColor: highlight ? c.line : c.raised }]}>
          <Txt weight={700} size={16}>
            +993
          </Txt>
        </View>
        <TextInput
          accessibilityLabel={label}
          value={formatPhone(value)}
          onChangeText={(text) => onChange(text.replace(/\D/g, '').slice(0, 8))}
          keyboardType="number-pad"
          autoComplete="tel"
          textContentType="telephoneNumber"
          placeholder="6X XX XX XX"
          placeholderTextColor={c.placeholder}
          style={[styles.input, { color: c.text }]}
        />
        {valid ? (
          <View style={styles.ok}>
            <Icon name="check" color={Ink} size={16} strokeWidth={3} />
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 8 },
  label: { paddingLeft: 4 },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    height: 60,
    padding: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  highlight: { borderWidth: 2 },
  prefix: { height: 46, paddingHorizontal: 16, borderRadius: 999, justifyContent: 'center' },
  input: {
    flex: 1,
    minWidth: 0,
    height: 46,
    paddingHorizontal: 12,
    fontFamily: Fonts.body600,
    fontSize: 17,
    letterSpacing: 0.7,
  },
  ok: {
    width: 32,
    height: 32,
    borderRadius: 999,
    backgroundColor: Accent,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 6,
  },
});
