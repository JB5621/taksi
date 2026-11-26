import { Redirect, router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Linking, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/icon';
import { MapArt } from '@/components/map-art';
import { ConnectionPill, GhostButton, Sheet, Txt } from '@/components/ui';
import { Accent, Amber, Ink } from '@/constants/theme';
import { DEMO_MINUTE_MS, DEMO_REPLY_DELAY, demoAssign } from '@/lib/demo-dispatch';
import { DISPATCH_CALL_NUMBER, DISPATCH_SMS_NUMBER } from '@/lib/places';
import { useColors, useStore, useT } from '@/lib/store';

function clock(ms: number) {
  const d = new Date(ms);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export default function DriverScreen() {
  const t = useT();
  const { c } = useColors();
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const { ride, setRide, addTrip } = useStore();
  const [now, setNow] = useState(() => Date.now());
  const mapH = Math.max(120, Math.min(320, height - insets.top - insets.bottom - 540));

  // Demo dispatcher: assigns a driver a few seconds after the order goes out.
  useEffect(() => {
    if (!ride || ride.driver) return;
    const id = setTimeout(() => {
      const { driver, etaMin } = demoAssign(ride.classId);
      setRide({ ...ride, driver, etaMin, assignedAt: Date.now() });
    }, DEMO_REPLY_DELAY);
    return () => clearTimeout(id);
  }, [ride, setRide]);

  // Tick so the ETA counts down.
  useEffect(() => {
    if (!ride?.driver) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [ride?.driver]);

  if (!ride) return <Redirect href="/" />;

  const sms = ride.mode === 'sms';
  const eta =
    ride.driver && ride.assignedAt && ride.etaMin
      ? Math.max(0, ride.etaMin - Math.floor((now - ride.assignedAt) / DEMO_MINUTE_MS))
      : null;

  const cancel = () => {
    if (ride.driver) {
      addTrip({
        fromId: ride.fromId,
        toId: ride.toId,
        classId: ride.classId,
        fare: ride.fare,
        km: ride.km,
        minutes: ride.minutes,
        mode: ride.mode,
        status: 'cancelled',
        driver: ride.driver,
      });
    }
    setRide(null);
    router.dismissTo('/');
  };

  const steps = [
    { label: sms ? t.sentBySms : t.sentOnline, time: clock(ride.sentAt), done: true },
    { label: t.replyReceived, time: ride.assignedAt ? clock(ride.assignedAt) : '', done: !!ride.driver },
    {
      label: t.atEntrance,
      time: ride.assignedAt && ride.etaMin ? `~${clock(ride.assignedAt + ride.etaMin * 60_000)}` : '',
      done: eta === 0,
    },
  ];

  return (
    <View style={[styles.flex, { backgroundColor: c.bg }]}>
      <View style={{ height: mapH + insets.top }}>
        <MapArt variant="driver" height={mapH + insets.top} />
      </View>

      <View style={[styles.topBar, { top: insets.top + 8 }]}>
        {sms ? (
          <View style={styles.amberPill}>
            <Txt weight={700} size={14} color={Ink}>
              {t.updatesBySms}
            </Txt>
          </View>
        ) : (
          <ConnectionPill mode="online" label={t.online} />
        )}
      </View>

      <Sheet style={[styles.sheet, { top: insets.top + mapH - 32, bottom: insets.bottom + 16 }]}>
        <View style={styles.titleRow}>
          <View style={styles.gap4}>
            <Txt weight={600} size={13} color={ride.driver ? Accent : c.muted}>
              {ride.driver ? t.driverAccepted : sms ? t.waitingReply : t.findingDriver}
            </Txt>
            <Txt display weight={600} size={22}>
              {t.onTheWay}
            </Txt>
          </View>
          <View style={styles.eta} accessibilityLabel={eta !== null ? `${eta} ${t.min}` : undefined}>
            {eta !== null ? (
              <>
                <Txt display weight={700} size={24} lh={26} color={Ink}>
                  {eta}
                </Txt>
                <Txt weight={700} size={11} color={Ink}>
                  {t.min}
                </Txt>
              </>
            ) : (
              <ActivityIndicator color={Ink} />
            )}
          </View>
        </View>

        {ride.driver ? (
          <View style={[styles.driverCard, { backgroundColor: c.raised }]}>
            <View style={[styles.avatar, { backgroundColor: c.line2 }]}>
              <Txt weight={700} size={16}>
                {ride.driver.initials}
              </Txt>
            </View>
            <View style={styles.flex}>
              <Txt weight={700} size={16}>
                {ride.driver.name}
              </Txt>
              <View style={styles.ratingRow}>
                <Icon name="star" color={Amber} fill={Amber} size={14} />
                <Txt size={13} color={c.muted}>
                  {ride.driver.rating.toFixed(1)} · {ride.driver.car}
                </Txt>
              </View>
            </View>
            <View style={styles.plate}>
              <Txt weight={800} size={14} color={Ink} style={styles.plateText}>
                {ride.driver.plate}
              </Txt>
            </View>
          </View>
        ) : null}

        <View style={styles.actions}>
          <Pressable
            accessibilityRole="button"
            disabled={!ride.driver}
            onPress={() => Linking.openURL(`tel:${DISPATCH_CALL_NUMBER}`)}
            style={({ pressed }) => [
              styles.callBtn,
              { backgroundColor: c.inverse, opacity: !ride.driver ? 0.4 : pressed ? 0.8 : 1 },
            ]}>
            <Icon name="phone" color={c.onInverse} size={18} />
            <Txt weight={700} size={15} color={c.onInverse}>
              {ride.driver ? t.callDriver : t.call}
            </Txt>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t.messageDriver}
            onPress={() => Linking.openURL(`sms:${DISPATCH_SMS_NUMBER}`)}
            style={[styles.iconBtn, { borderColor: c.line2 }]}>
            <Icon name="message" color={c.text} />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t.cancelRide}
            onPress={cancel}
            style={[styles.iconBtn, { borderColor: c.dangerLine }]}>
            <Icon name="close" color={c.danger} />
          </Pressable>
        </View>

        <View accessibilityRole="list" style={styles.timeline}>
          {steps.map((s, i) => (
            <View key={s.label} style={styles.stepRow}>
              <View style={styles.stepRail}>
                <View
                  style={[
                    styles.stepDot,
                    s.done ? { backgroundColor: Accent } : { borderWidth: 2, borderColor: c.faint },
                  ]}
                />
                {i < steps.length - 1 ? (
                  <View style={[styles.stepLine, { backgroundColor: steps[i + 1].done ? Accent : c.line2 }]} />
                ) : null}
              </View>
              <Txt weight={500} size={14} color={s.done ? c.text : c.muted} style={styles.flex}>
                {s.label}
              </Txt>
              <Txt size={13} color={c.muted}>
                {s.time}
              </Txt>
            </View>
          ))}
        </View>

        <View style={styles.flex} />
        <GhostButton
          label={ride.driver ? t.inCar : t.cancelRide}
          onPress={ride.driver ? () => router.replace('/trip-done') : cancel}
        />
      </Sheet>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  gap4: { gap: 4, flex: 1 },
  topBar: { position: 'absolute', left: 16, right: 16, flexDirection: 'row', justifyContent: 'flex-end' },
  amberPill: { height: 40, paddingHorizontal: 16, borderRadius: 999, backgroundColor: Amber, justifyContent: 'center' },
  sheet: { position: 'absolute', left: 12, right: 12, maxWidth: 496, alignSelf: 'center' },
  titleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  eta: {
    width: 76,
    height: 76,
    borderRadius: 999,
    backgroundColor: Accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  driverCard: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14, borderRadius: 24 },
  avatar: { width: 52, height: 52, borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  plate: { paddingVertical: 8, paddingHorizontal: 10, borderRadius: 10, backgroundColor: '#F2F5F3' },
  plateText: { letterSpacing: 0.6 },
  actions: { flexDirection: 'row', gap: 10 },
  callBtn: {
    flex: 1,
    height: 56,
    borderRadius: 999,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  iconBtn: { width: 56, height: 56, borderRadius: 999, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  timeline: { paddingHorizontal: 4, paddingTop: 4 },
  stepRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  stepRail: { width: 14, alignItems: 'center' },
  stepDot: { width: 10, height: 10, borderRadius: 999, marginTop: 5 },
  stepLine: { width: 2, height: 20 },
});
