import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View, type TextInputInstance } from 'react-native';

import { formatPhone, PhoneInput } from '@/components/phone-input';
import { CtaButton, Logo, Screen, Spacer, Txt } from '@/components/ui';
import { Accent, Fonts } from '@/constants/theme';
import { useColors, useStore, useT } from '@/lib/store';

const RESEND_SECONDS = 45;

export default function LoginScreen() {
  const params = useLocalSearchParams<{ phone?: string; first?: string; last?: string }>();
  const t = useT();
  const { c } = useColors();
  const { update } = useStore();

  const [phone, setPhone] = useState(params.phone ?? '');
  // Coming from registration, the code was already "sent".
  const [codeSent, setCodeSent] = useState(!!params.phone);
  const [code, setCode] = useState(['', '', '', '']);
  const [seconds, setSeconds] = useState(RESEND_SECONDS);
  const inputs = useRef<(TextInputInstance | null)[]>([]);

  useEffect(() => {
    if (!codeSent || seconds <= 0) return;
    const id = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(id);
  }, [codeSent, seconds]);

  const full = code.every((d) => d.length === 1);

  const setDigit = (i: number, text: string) => {
    const digits = text.replace(/\D/g, '');
    const next = [...code];
    if (digits.length > 1) {
      // Pasted or autofilled code.
      digits
        .slice(0, 4)
        .split('')
        .forEach((d, k) => (next[k] = d));
      setCode(next);
      inputs.current[Math.min(digits.length, 4) - 1]?.blur();
      return;
    }
    next[i] = digits;
    setCode(next);
    if (digits && i < 3) inputs.current[i + 1]?.focus();
  };

  const sendCode = () => {
    // TODO: request a real SMS code from the backend.
    setCodeSent(true);
    setSeconds(RESEND_SECONDS);
    setTimeout(() => inputs.current[0]?.focus(), 50);
  };

  const logIn = () => {
    // TODO: verify the code with the backend. The demo accepts any 4 digits.
    update({ user: { firstName: params.first ?? '', lastName: params.last ?? '', phone } });
    if (router.canDismiss()) router.dismissAll();
    router.replace('/');
  };

  return (
    <Screen gap={24}>
      <Logo />

      <View style={styles.gap10}>
        <Txt display weight={600} size={32} lh={35}>
          {t.welcome}
          {'\n'}
          <Txt display weight={600} size={32} lh={35} color={Accent}>
            {t.welcomeBack}
          </Txt>
        </Txt>
        <Txt size={15} color={c.muted}>
          {t.loginSub}
        </Txt>
      </View>

      <PhoneInput label={t.phoneNumber} value={phone} onChange={setPhone} />

      {codeSent ? (
        <View style={styles.gap10}>
          <View style={styles.between}>
            <Txt weight={600} size={13} color={c.label}>
              {t.codeFromSms}
            </Txt>
            <Txt size={13} color={c.muted}>
              {t.sentTo} +993 {formatPhone(phone)}
            </Txt>
          </View>
          <View style={styles.codeRow}>
            {code.map((d, i) => {
              const active = !full && code.findIndex((x) => !x) === i;
              return (
                <TextInput
                  key={i}
                  ref={(r) => {
                    inputs.current[i] = r;
                  }}
                  accessibilityLabel={`${t.codeFromSms} ${i + 1}`}
                  value={d}
                  onChangeText={(text) => setDigit(i, text)}
                  onKeyPress={(e) => {
                    if (e.nativeEvent.key === 'Backspace' && !d && i > 0) inputs.current[i - 1]?.focus();
                  }}
                  keyboardType="number-pad"
                  textContentType="oneTimeCode"
                  autoComplete="sms-otp"
                  maxLength={i === 0 ? 4 : 1}
                  style={[
                    styles.codeBox,
                    {
                      color: c.text,
                      backgroundColor: active ? c.raised : c.surface,
                      borderColor: active ? Accent : c.line,
                      borderWidth: active ? 2 : 1,
                    },
                  ]}
                />
              );
            })}
          </View>
          <View style={styles.between}>
            {seconds > 0 ? (
              <Txt size={13} color={c.muted}>
                {t.getCode} · 0:{String(seconds).padStart(2, '0')}
              </Txt>
            ) : (
              <Pressable accessibilityRole="button" onPress={sendCode} style={styles.resend}>
                <Txt size={13} weight={600}>
                  {t.getCode}
                </Txt>
              </Pressable>
            )}
          </View>
          <Txt size={12} color={c.faint}>
            {t.demoCode}
          </Txt>
        </View>
      ) : null}

      <Spacer />

      <View style={styles.gap14}>
        {codeSent ? (
          <CtaButton label={t.logIn} disabled={!full || phone.length !== 8} onPress={logIn} />
        ) : (
          <CtaButton label={t.getCode} icon="message" disabled={phone.length !== 8} onPress={sendCode} />
        )}
        <View style={styles.center}>
          <Txt size={14} color={c.muted}>
            {t.newHere}
          </Txt>
          <Pressable accessibilityRole="link" onPress={() => router.replace('/register')} hitSlop={12}>
            <Txt size={14} weight={700} color={Accent}>
              {t.createAccount}
            </Txt>
          </Pressable>
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  gap10: { gap: 10 },
  gap14: { gap: 14 },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 4, gap: 8 },
  codeRow: { flexDirection: 'row', gap: 10 },
  codeBox: {
    flex: 1,
    minWidth: 0,
    height: 68,
    borderRadius: 22,
    textAlign: 'center',
    fontFamily: Fonts.display600,
    fontSize: 26,
  },
  resend: { minHeight: 44, justifyContent: 'center' },
  center: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', minHeight: 44 },
});
