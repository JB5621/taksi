import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { Icon, type IconName } from '@/components/icon';
import { maskPhone } from '@/components/phone-input';
import { BackButton, Card, Divider, GhostButton, LangSwitch, Screen, SectionLabel, Spacer, Toggle, Txt } from '@/components/ui';
import { Accent, Ink } from '@/constants/theme';
import { fmt } from '@/lib/i18n';
import { PLACES } from '@/lib/places';
import { useColors, useStore, useT, type Appearance } from '@/lib/store';

export default function SettingsScreen() {
  const t = useT();
  const { c } = useColors();
  const { user, appearance, smsWhenOffline, update } = useStore();

  const name = [user?.firstName, user?.lastName ? `${user.lastName[0]}.` : ''].filter(Boolean).join(' ');
  const initials = `${user?.firstName?.[0] ?? ''}${user?.lastName?.[0] ?? ''}`.toUpperCase() || 'Ý';

  const modes: { id: Appearance; label: string; icon: IconName }[] = [
    { id: 'dark', label: t.dark, icon: 'moon' },
    { id: 'light', label: t.light, icon: 'sun' },
    { id: 'system', label: t.system, icon: 'device' },
  ];

  const logout = () => {
    update({ user: null });
    if (router.canDismiss()) router.dismissAll();
    router.replace('/welcome');
  };

  return (
    <Screen gap={14} style={styles.screen}>
      <View style={styles.header}>
        <BackButton label={t.back} onPress={() => router.back()} />
        <Txt display weight={600} size={22}>
          {t.settings}
        </Txt>
      </View>

      <Card style={styles.profile}>
        <View style={styles.avatar}>
          <Txt display weight={600} size={16} color={Ink}>
            {initials}
          </Txt>
        </View>
        <View style={styles.flex}>
          <Txt weight={700} size={16}>
            {name || t.profile}
          </Txt>
          <Txt size={13} color={c.muted}>
            {user ? maskPhone(user.phone) : ''}
          </Txt>
        </View>
      </Card>

      <View style={styles.gap8}>
        <SectionLabel>{t.appearance}</SectionLabel>
        <Card style={styles.segment}>
          {modes.map((m) => {
            const on = m.id === appearance;
            const fg = on ? c.onInverse : c.muted;
            return (
              <Pressable
                key={m.id}
                accessibilityRole="radio"
                accessibilityState={{ checked: on }}
                onPress={() => update({ appearance: m.id })}
                style={[styles.segBtn, on && { backgroundColor: c.inverse }]}>
                <Icon name={m.icon} color={fg} />
                <Txt weight={700} size={13} color={fg}>
                  {m.label}
                </Txt>
              </Pressable>
            );
          })}
        </Card>
      </View>

      <View style={styles.gap8}>
        <SectionLabel>{t.offlineSection}</SectionLabel>
        <Card>
          <View style={styles.row}>
            <View style={styles.flex}>
              <Txt weight={600} size={15}>
                {t.placesOnPhone}
              </Txt>
              <Txt size={12} color={c.muted}>
                {fmt(t.placesOnPhoneSub, { n: PLACES.length })}
              </Txt>
            </View>
            <Icon name="check" color={Accent} />
          </View>
          <Divider />
          <View style={styles.row}>
            <Txt weight={600} size={15} style={styles.flex}>
              {t.smsWhenOffline}
            </Txt>
            <Toggle label={t.smsWhenOffline} value={smsWhenOffline} onChange={(v) => update({ smsWhenOffline: v })} />
          </View>
        </Card>
      </View>

      <View style={styles.gap8}>
        <SectionLabel>{t.general}</SectionLabel>
        <Card>
          <View style={styles.row}>
            <Txt weight={600} size={15} style={styles.flex}>
              {t.language}
            </Txt>
            <LangSwitch />
          </View>
        </Card>
      </View>

      <Spacer />
      <GhostButton
        label={t.logout}
        icon="logout"
        height={52}
        color={c.danger}
        borderColor={c.dangerLine}
        onPress={logout}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: { paddingHorizontal: 16 },
  flex: { flex: 1 },
  gap8: { gap: 8 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  profile: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14 },
  avatar: { width: 52, height: 52, borderRadius: 999, backgroundColor: Accent, alignItems: 'center', justifyContent: 'center' },
  segment: { flexDirection: 'row', gap: 6, padding: 6 },
  segBtn: { flex: 1, height: 72, borderRadius: 20, alignItems: 'center', justifyContent: 'center', gap: 6 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 60, paddingVertical: 8, paddingLeft: 16, paddingRight: 12 },
});
