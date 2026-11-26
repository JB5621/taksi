import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { Icon, type IconName } from '@/components/icon';
import { CtaButton, LangSwitch, Logo, Screen, Spacer, Txt } from '@/components/ui';
import { Accent, Amber, Ink } from '@/constants/theme';
import { PLACES } from '@/lib/places';
import { useColors, useT } from '@/lib/store';

export default function WelcomeScreen() {
  const t = useT();
  const { c } = useColors();

  return (
    <Screen gap={22}>
      <View style={styles.header}>
        <Logo />
        <LangSwitch />
      </View>

      <Txt display weight={600} size={38} lh={41} style={styles.hero}>
        {t.heroA}
        {'\n'}
        {t.heroB}
        <Txt display weight={600} size={38} lh={41} color={Accent}>
          {t.heroC}
        </Txt>
      </Txt>
      <Txt size={16} lh={24} color={c.muted} style={styles.sub}>
        {t.heroSub}
      </Txt>

      <View style={styles.grid}>
        <View style={[styles.tile, { backgroundColor: Accent }]}>
          <Icon name="sms" color={Ink} size={28} strokeWidth={2.2} />
          <View>
            <Txt display weight={600} size={28} lh={28} color={Ink}>
              {t.oneSms}
            </Txt>
            <Txt weight={600} size={13} color={Ink} style={styles.tileSub}>
              {t.oneSmsSub}
            </Txt>
          </View>
        </View>
        <Tile icon="noWifi" iconColor={Amber} title={t.noData} sub={t.noDataSub} />
        <Tile icon="gps" iconColor={c.text} title={t.gpsWorks} sub={t.gpsWorksSub} />
        <View style={[styles.tile, { backgroundColor: c.surface, borderColor: c.line, borderWidth: 1 }]}>
          <Txt display weight={600} size={34} lh={36} color={Accent}>
            {PLACES.length}
          </Txt>
          <View>
            <Txt display weight={600} size={18} lh={21}>
              {t.cityPlaces}
            </Txt>
            <Txt size={13} color={c.muted} style={styles.tileSub}>
              {t.cityPlacesSub}
            </Txt>
          </View>
        </View>
      </View>

      <Spacer />

      <View style={styles.bottom}>
        <CtaButton variant="inverse" label={t.getStarted} onPress={() => router.push('/register')} />
        <View style={styles.loginRow}>
          <Txt size={14} color={c.muted}>
            {t.haveAccount}
          </Txt>
          <Pressable accessibilityRole="link" onPress={() => router.push('/login')} hitSlop={12}>
            <Txt size={14} weight={700} color={Accent}>
              {t.logIn}
            </Txt>
          </Pressable>
        </View>
      </View>
    </Screen>
  );
}

function Tile({ icon, iconColor, title, sub }: { icon: IconName; iconColor: string; title: string; sub: string }) {
  const { c } = useColors();
  return (
    <View style={[styles.tile, { backgroundColor: c.surface, borderColor: c.line, borderWidth: 1 }]}>
      <Icon name={icon} color={iconColor} size={28} />
      <View>
        <Txt display weight={600} size={18} lh={21}>
          {title}
        </Txt>
        <Txt size={13} color={c.muted} style={styles.tileSub}>
          {sub}
        </Txt>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  hero: { marginTop: 8 },
  sub: { marginTop: -6 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  tile: {
    width: '48.5%',
    flexGrow: 1,
    height: 150,
    borderRadius: 26,
    padding: 18,
    justifyContent: 'space-between',
  },
  tileSub: { marginTop: 6 },
  bottom: { gap: 12 },
  loginRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', minHeight: 44 },
});
