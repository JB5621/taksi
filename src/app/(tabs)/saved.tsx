import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon, type IconName } from '@/components/icon';
import { Card, Divider, Screen, Txt } from '@/components/ui';
import { Accent, NAV_SPACE } from '@/constants/theme';
import { kindLabel } from '@/lib/i18n';
import { placeById } from '@/lib/places';
import { useColors, useStore, useT } from '@/lib/store';

export default function SavedScreen() {
  const t = useT();
  const { saved } = useStore();
  const { c } = useColors();
  const insets = useSafeAreaInsets();

  return (
    <Screen gap={12} style={{ paddingBottom: insets.bottom + NAV_SPACE + 8 }}>
      <Txt display weight={600} size={26}>
        {t.saved}
      </Txt>
      <Txt size={14} color={c.muted}>
        {t.savedSub}
      </Txt>
      <Card>
        <Slot slot="home" icon="home" label={t.home} placeId={saved.home} />
        <Divider />
        <Slot slot="work" icon="school" label={t.work} placeId={saved.work} />
      </Card>
    </Screen>
  );
}

function Slot({ slot, icon, label, placeId }: { slot: 'home' | 'work'; icon: IconName; label: string; placeId?: string }) {
  const t = useT();
  const { c } = useColors();
  const place = placeById(placeId);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityHint={t.change}
      onPress={() => router.push({ pathname: '/destination', params: { target: slot } })}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      <View style={[styles.icon, { backgroundColor: c.raised }]}>
        <Icon name={icon} color={Accent} />
      </View>
      <View style={styles.flex}>
        <Txt weight={700} size={15}>
          {label}
        </Txt>
        <Txt size={13} color={c.muted} numberOfLines={1}>
          {place ? `${place.name} · ${kindLabel(t, place.kind)}` : t.notSet}
        </Txt>
      </View>
      <Icon name={place ? 'edit' : 'plus'} color={c.muted} size={18} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  pressed: { opacity: 0.7 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, paddingRight: 18 },
  icon: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
});
