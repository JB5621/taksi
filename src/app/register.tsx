import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { Icon } from '@/components/icon';
import { PhoneInput } from '@/components/phone-input';
import { BackButton, CtaButton, LangSwitch, Screen, Spacer, Txt } from '@/components/ui';
import { Accent, Fonts, Ink } from '@/constants/theme';
import { kindLabel } from '@/lib/i18n';
import { placeById } from '@/lib/places';
import { useColors, useStore, useT } from '@/lib/store';

export default function RegisterScreen() {
  const t = useT();
  const { c } = useColors();
  const { saved } = useStore();
  const [first, setFirst] = useState('');
  const [last, setLast] = useState('');
  const [phone, setPhone] = useState('');
  const [agree, setAgree] = useState(true);
  const home = placeById(saved.home);

  const canSubmit = first.trim().length > 0 && phone.length === 8 && agree;

  return (
    <Screen gap={18}>
      <View style={styles.header}>
        <BackButton label={t.back} onPress={() => (router.canGoBack() ? router.back() : router.replace('/welcome'))} />
        <LangSwitch />
      </View>

      <View style={styles.gap8}>
        <Txt display weight={600} size={28} lh={31}>
          {t.createYour}
          {'\n'}
          <Txt display weight={600} size={28} lh={31} color={Accent}>
            {t.account}
          </Txt>
        </Txt>
        <Txt size={14} color={c.muted}>
          {t.registerSub}
        </Txt>
      </View>

      <View style={styles.row}>
        <NameField label={t.firstName} value={first} onChange={setFirst} autoComplete="given-name" />
        <NameField label={t.lastName} value={last} onChange={setLast} placeholder={t.surname} autoComplete="family-name" />
      </View>

      <PhoneInput label={t.phoneNumber} value={phone} onChange={setPhone} highlight />

      <Pressable
        accessibilityRole="button"
        onPress={() => router.push({ pathname: '/destination', params: { target: 'home' } })}
        style={({ pressed }) => [
          styles.addHome,
          { backgroundColor: c.surface, borderColor: home ? c.line : c.line2, borderStyle: home ? 'solid' : 'dashed' },
          pressed && styles.pressed,
        ]}>
        <View style={[styles.homeIcon, { backgroundColor: c.raised }]}>
          <Icon name="home" color={Accent} />
        </View>
        <View style={styles.flex}>
          <Txt weight={600} size={15}>
            {home ? home.name : t.addHome}
          </Txt>
          <Txt size={12} color={c.muted}>
            {home ? `${t.home} · ${kindLabel(t, home.kind)}` : t.addHomeSub}
          </Txt>
        </View>
        <Icon name={home ? 'edit' : 'plus'} color={c.muted} size={16} />
      </Pressable>

      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked: agree }}
        onPress={() => setAgree(!agree)}
        style={styles.agree}>
        <View style={[styles.box, { borderColor: agree ? Accent : c.line2, backgroundColor: agree ? Accent : 'transparent' }]}>
          {agree ? <Icon name="check" color={Ink} size={14} strokeWidth={3} /> : null}
        </View>
        <Txt size={13} lh={20} color={c.label} style={styles.flex}>
          {t.agree}
        </Txt>
      </Pressable>

      <Spacer />

      <View style={styles.gap14}>
        <CtaButton
          label={t.getCode}
          icon="message"
          disabled={!canSubmit}
          onPress={() =>
            router.push({ pathname: '/login', params: { phone, first: first.trim(), last: last.trim() } })
          }
        />
        <View style={styles.center}>
          <Txt size={14} color={c.muted}>
            {t.alreadyHave}
          </Txt>
          <Pressable accessibilityRole="link" onPress={() => router.replace('/login')} hitSlop={12}>
            <Txt size={14} weight={700} color={Accent}>
              {t.logIn}
            </Txt>
          </Pressable>
        </View>
      </View>
    </Screen>
  );
}

function NameField({
  label,
  value,
  onChange,
  placeholder,
  autoComplete,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  autoComplete: 'given-name' | 'family-name';
}) {
  const { c } = useColors();
  return (
    <View style={[styles.nameField, { backgroundColor: c.surface, borderColor: c.line }]}>
      <Txt weight={600} size={12} color={c.muted}>
        {label}
      </Txt>
      <TextInput
        accessibilityLabel={label}
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={c.placeholder}
        autoComplete={autoComplete}
        style={[styles.nameInput, { color: c.text }]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  gap8: { gap: 8 },
  gap14: { gap: 14 },
  row: { flexDirection: 'row', gap: 10 },
  flex: { flex: 1 },
  pressed: { opacity: 0.7 },
  nameField: { flex: 1, borderRadius: 22, borderWidth: 1, paddingVertical: 10, paddingHorizontal: 16, gap: 2 },
  nameInput: { fontFamily: Fonts.body600, fontSize: 16, padding: 0, minHeight: 24 },
  addHome: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    paddingRight: 16,
    borderRadius: 22,
    borderWidth: 1,
  },
  homeIcon: { width: 40, height: 40, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  agree: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, padding: 4 },
  box: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  center: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', minHeight: 44 },
});
