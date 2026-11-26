import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/icon';
import { Card, Screen, Txt } from '@/components/ui';
import { Accent, Amber, NAV_SPACE } from '@/constants/theme';
import { placeById } from '@/lib/places';
import { useColors, useStore, useT } from '@/lib/store';

export default function TripsScreen() {
  const t = useT();
  const { c } = useColors();
  const { trips, lang } = useStore();
  const insets = useSafeAreaInsets();
  const locale = lang === 'ru' ? 'ru-RU' : lang === 'tm' ? 'tk-TM' : 'en-GB';

  return (
    <Screen gap={12} style={{ paddingBottom: insets.bottom + NAV_SPACE + 8 }}>
      <Txt display weight={600} size={26}>
        {t.trips}
      </Txt>

      {trips.length === 0 ? (
        <Card radius={32} style={styles.empty}>
          <Icon name="clock" color={c.muted} size={32} />
          <Txt weight={700} size={16}>
            {t.noTrips}
          </Txt>
          <Txt size={14} color={c.muted} style={styles.center}>
            {t.noTripsSub}
          </Txt>
        </Card>
      ) : (
        trips.map((trip) => {
          const done = trip.status === 'completed';
          return (
            <Card key={trip.id} style={styles.trip}>
              <View style={styles.between}>
                <Txt size={12} color={c.muted}>
                  {new Date(trip.date).toLocaleString(locale, {
                    day: 'numeric',
                    month: 'short',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                  {trip.mode === 'sms' ? ` · ${t.bySms}` : ''}
                </Txt>
                <Txt weight={700} size={12} color={done ? Accent : c.danger}>
                  {done ? t.completed : t.cancelled}
                </Txt>
              </View>
              <View style={styles.route}>
                <View style={styles.routeRow}>
                  <View style={[styles.dot, { backgroundColor: Accent }]} />
                  <Txt weight={600} size={15} numberOfLines={1} style={styles.flex}>
                    {placeById(trip.fromId)?.name}
                  </Txt>
                </View>
                <View style={styles.routeRow}>
                  <View style={[styles.square, { backgroundColor: c.text }]} />
                  <Txt weight={600} size={15} numberOfLines={1} style={styles.flex}>
                    {placeById(trip.toId)?.name}
                  </Txt>
                </View>
              </View>
              <View style={styles.between}>
                <Txt size={13} color={c.muted} numberOfLines={1} style={styles.flex}>
                  {t[trip.classId]} · {trip.km} km{trip.driver ? ` · ${trip.driver.name}` : ''}
                </Txt>
                {trip.rating ? (
                  <View style={styles.rating}>
                    <Icon name="star" color={Amber} fill={Amber} size={14} />
                    <Txt weight={700} size={13}>
                      {trip.rating}
                    </Txt>
                  </View>
                ) : null}
                <Txt display weight={600} size={15}>
                  {done ? `${trip.fare} TMT` : '—'}
                </Txt>
              </View>
            </Card>
          );
        })
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  center: { textAlign: 'center' },
  empty: { alignItems: 'center', padding: 32, gap: 8 },
  trip: { padding: 16, gap: 12 },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  route: { gap: 8 },
  routeRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  dot: { width: 10, height: 10, borderRadius: 999 },
  square: { width: 10, height: 10, borderRadius: 3 },
  rating: { flexDirection: 'row', alignItems: 'center', gap: 4 },
});
