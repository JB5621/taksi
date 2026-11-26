import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/icon';
import { Card, Chip, GhostButton, Screen, Spacer, Txt } from '@/components/ui';
import { Accent, Amber, Ink } from '@/constants/theme';
import { fmt, type Strings } from '@/lib/i18n';
import { placeById } from '@/lib/places';
import { useColors, useStore, useT } from '@/lib/store';

const TAGS = ['tagClean', 'tagPolite', 'tagSafe', 'tagWay'] as const satisfies readonly (keyof Strings)[];

export default function TripDoneScreen() {
  const t = useT();
  const { c } = useColors();
  const { ride, setRide, addTrip, setDraft } = useStore();
  const [rating, setRating] = useState(5);
  const [tags, setTags] = useState<string[]>([]);

  if (!ride) return <Redirect href="/" />;
  const to = placeById(ride.toId);
  const driverFirst = ride.driver?.name.split(' ')[0] ?? '';

  const finish = () => {
    addTrip({
      fromId: ride.fromId,
      toId: ride.toId,
      classId: ride.classId,
      fare: ride.fare,
      km: ride.km,
      minutes: ride.minutes,
      mode: ride.mode,
      status: 'completed',
      driver: ride.driver,
      rating,
      tags,
    });
    setRide(null);
    setDraft({ toId: undefined, note: '' });
    router.dismissTo('/');
  };

  return (
    <Screen gap={16}>
      <View style={styles.header}>
        <View style={styles.check}>
          <Icon name="check" color={Ink} strokeWidth={2.6} />
        </View>
        <Txt weight={600} size={15} color={c.label}>
          {fmt(t.arrivedAt, { place: to?.name ?? '' })}
        </Txt>
      </View>

      <View style={styles.payCard}>
        <Txt weight={700} size={13} color={Ink} upper>
          {t.payCash}
        </Txt>
        <Txt display weight={700} size={64} lh={66} color={Ink}>
          {ride.fare}
          <Txt display weight={700} size={22} color={Ink}>
            {' '}
            TMT
          </Txt>
        </Txt>
      </View>

      <View style={styles.stats}>
        <Stat label={t.classLabel} value={t[ride.classId]} />
        <Stat label={t.distance} value={`${ride.km} km`} />
        <Stat label={t.time} value={`${ride.minutes} ${t.min}`} />
      </View>

      {ride.driver ? (
        <Card radius={32} style={styles.rateCard}>
          <Txt weight={700} size={16}>
            {fmt(t.rate, { name: driverFirst })}
          </Txt>
          <View accessibilityRole="radiogroup" style={styles.stars}>
            {[1, 2, 3, 4, 5].map((n) => (
              <Pressable
                key={n}
                accessibilityRole="radio"
                accessibilityLabel={`${n}`}
                accessibilityState={{ checked: n === rating }}
                onPress={() => setRating(n)}
                style={styles.star}>
                <Icon name="star" size={32} color={n <= rating ? Amber : c.faint} fill={n <= rating ? Amber : 'none'} />
              </Pressable>
            ))}
          </View>
          <View style={styles.tags}>
            {TAGS.map((k) => (
              <Chip
                key={k}
                label={t[k]}
                selected={tags.includes(k)}
                onPress={() => setTags((cur) => (cur.includes(k) ? cur.filter((x) => x !== k) : [...cur, k]))}
              />
            ))}
          </View>
        </Card>
      ) : null}

      <Spacer />

      <View style={styles.gap10}>
        <GhostButton label={t.done} height={64} fill={c.inverse} color={c.onInverse} onPress={finish} />
        <Txt size={12} color={c.faint} style={styles.center}>
          {t.receiptSaved}
        </Txt>
      </View>
    </Screen>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  const { c } = useColors();
  return (
    <View style={[styles.stat, { backgroundColor: c.surface, borderColor: c.line }]}>
      <Txt weight={600} size={11} color={c.muted} upper>
        {label}
      </Txt>
      <Txt display weight={600} size={14} numberOfLines={1}>
        {value}
      </Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 12 },
  check: { width: 44, height: 44, borderRadius: 999, backgroundColor: Accent, alignItems: 'center', justifyContent: 'center' },
  payCard: { backgroundColor: Accent, borderRadius: 32, padding: 24, gap: 6 },
  stats: { flexDirection: 'row', gap: 8 },
  stat: { flex: 1, padding: 14, borderRadius: 22, borderWidth: 1, gap: 4 },
  rateCard: { padding: 20, alignItems: 'center', gap: 14 },
  stars: { flexDirection: 'row', gap: 4 },
  star: { width: 52, height: 52, alignItems: 'center', justifyContent: 'center' },
  tags: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8 },
  gap10: { gap: 10 },
  center: { textAlign: 'center' },
});
