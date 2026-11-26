import { Redirect, router } from 'expo-router';
import { TabList, TabSlot, TabTrigger, Tabs, type TabTriggerSlotProps } from 'expo-router/ui';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon, type IconName } from '@/components/icon';
import { Txt } from '@/components/ui';
import { Accent, Ink } from '@/constants/theme';
import { useColors, useStore, useT } from '@/lib/store';

export default function TabsLayout() {
  const { user } = useStore();
  const t = useT();
  const { c, mode } = useColors();
  const insets = useSafeAreaInsets();

  if (!user) return <Redirect href="/welcome" />;

  return (
    <Tabs>
      <TabSlot />
      <TabList asChild>
        <View
          accessibilityRole="tablist"
          style={StyleSheet.flatten([
            styles.nav,
            {
              bottom: insets.bottom + 16,
              backgroundColor: mode === 'dark' ? 'rgba(20,26,24,0.94)' : 'rgba(255,255,255,0.96)',
              borderColor: c.line,
            },
          ])}>
          <TabTrigger name="index" href="/" asChild>
            <NavButton icon="car" label={t.navRide} />
          </TabTrigger>
          <TabTrigger name="trips" href="/trips" asChild>
            <NavButton icon="clock" label={t.trips} />
          </TabTrigger>
          <TabTrigger name="saved" href="/saved" asChild>
            <NavButton icon="pin" label={t.saved} />
          </TabTrigger>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t.settings}
            onPress={() => router.push('/settings')}
            style={styles.item}>
            <Icon name="sliders" color={c.muted} size={22} />
          </Pressable>
        </View>
      </TabList>
    </Tabs>
  );
}

function NavButton({ icon, label, isFocused, ref, ...props }: TabTriggerSlotProps & { icon: IconName; label: string }) {
  const { c } = useColors();
  return (
    <Pressable
      {...props}
      ref={ref as unknown as React.Ref<React.ComponentRef<typeof Pressable>>}
      accessibilityRole="tab"
      accessibilityLabel={label}
      accessibilityState={{ selected: isFocused }}
      style={[styles.item, isFocused && styles.active]}>
      <Icon name={icon} color={isFocused ? Ink : c.muted} size={isFocused ? 20 : 22} strokeWidth={isFocused ? 2.2 : 2} />
      {isFocused ? (
        <Txt weight={700} size={13} color={Ink} numberOfLines={1} style={styles.label}>
          {label}
        </Txt>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  nav: {
    position: 'absolute',
    left: 12,
    right: 12,
    height: 68,
    borderRadius: 999,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    gap: 4,
    maxWidth: 496,
    alignSelf: 'center',
  },
  item: {
    flex: 1,
    height: 48,
    borderRadius: 999,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  active: { flex: 1.6, backgroundColor: Accent, paddingHorizontal: 10 },
  label: { flexShrink: 1 },
});
