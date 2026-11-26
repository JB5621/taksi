import * as SMS from 'expo-sms';
import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { Alert, Linking, StyleSheet, View } from 'react-native';

import { BackButton, Card, CtaButton, GhostButton, InfoTile, OfflineBadge, Screen, Spacer, Txt } from '@/components/ui';
import { Accent, Ink } from '@/constants/theme';
import {
  DISPATCH_CALL_NUMBER,
  DISPATCH_SMS_NUMBER,
  fareFor,
  orderSms,
  placeById,
  rideMinutes,
  routeKm,
} from '@/lib/places';
import { useColors, useStore, useT } from '@/lib/store';

export default function SmsOrderScreen() {
  const t = useT();
  const { c } = useColors();
  const { draft, startRide } = useStore();
  const [sending, setSending] = useState(false);

  const from = placeById(draft.fromId);
  const to = placeById(draft.toId);
  if (!from || !to) return <Redirect href="/" />;

  const km = routeKm(from, to);
  const fare = fareFor(draft.classId, km);
  const body = orderSms(from, to, draft.classId, fare, draft.note);

  const send = async () => {
    setSending(true);
    try {
      if (!(await SMS.isAvailableAsync())) {
        Alert.alert(t.smsMode, t.smsUnavailable, [
          { text: t.callDispatcher, onPress: () => Linking.openURL(`tel:${DISPATCH_CALL_NUMBER}`) },
          { text: 'OK', style: 'cancel' },
        ]);
        return;
      }
      const { result } = await SMS.sendSMSAsync([DISPATCH_SMS_NUMBER], body);
      // Android always reports "unknown", so only an explicit cancel keeps us here.
      if (result === 'cancelled') return;
      startRide({
        mode: 'sms',
        fromId: from.id,
        toId: to.id,
        classId: draft.classId,
        fare,
        km,
        minutes: rideMinutes(km),
      });
      router.replace('/driver');
    } finally {
      setSending(false);
    }
  };

  const steps = [
    { title: t.stepSend, sub: t.stepSendSub, on: true },
    { title: t.stepReply, sub: t.stepReplySub, on: false },
    { title: t.stepRide, sub: t.stepRideSub, on: false },
  ];

  return (
    <Screen gap={20}>
      <View style={styles.header}>
        <BackButton label={t.back} onPress={() => router.back()} />
        <OfflineBadge label={t.noInternetShort} />
      </View>

      <Txt display weight={600} size={30} lh={34}>
        {t.oneTap}
        {'\n'}
        {t.one}
        <Txt display weight={600} size={30} lh={34} color={Accent}>
          {t.smsWord}
        </Txt>
      </Txt>

      <Card radius={32} style={styles.card}>
        <View style={styles.dispatchRow}>
          <View style={styles.avatar}>
            <Txt display weight={600} size={15} color={Ink}>
              Ý
            </Txt>
          </View>
          <View style={styles.flex}>
            <Txt weight={700} size={14}>
              {t.dispatch}
            </Txt>
            <Txt size={12} color={c.muted}>
              {t.dispatchSub}
            </Txt>
          </View>
          <Txt size={12} color={c.faint}>
            {t.now}
          </Txt>
        </View>
        <View style={styles.bubble} accessibilityLabel={body}>
          <Txt mono size={15} lh={22} color={Ink}>
            {body}
          </Txt>
        </View>
        <View style={styles.tiles}>
          <View style={styles.tileRow}>
            <InfoTile label={t.pickup} value={from.name} />
            <InfoTile label={t.dropoff} value={to.name} />
          </View>
          <View style={styles.tileRow}>
            <InfoTile label={t.car} value={t[draft.classId]} />
            <InfoTile label={t.fare} value={`${fare} TMT · ${t.cashLower}`} />
          </View>
        </View>
      </Card>

      <View style={styles.steps}>
        {steps.map((s) => (
          <View key={s.title} style={styles.step}>
            <View style={[styles.stepBar, { backgroundColor: s.on ? Accent : c.line2 }]} />
            <Txt size={12} lh={17} color={c.label}>
              <Txt weight={700} size={12} lh={17}>
                {s.title}
              </Txt>
              {s.sub}
            </Txt>
          </View>
        ))}
      </View>

      <Spacer />

      <View style={styles.gap8}>
        <CtaButton label={t.openSms} icon="send" disabled={sending} onPress={send} />
        <GhostButton
          label={t.callDispatcher}
          icon="phone"
          outline={false}
          height={52}
          onPress={() => Linking.openURL(`tel:${DISPATCH_CALL_NUMBER}`)}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  gap8: { gap: 8 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  card: { padding: 18, gap: 16 },
  dispatchRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 999,
    backgroundColor: Accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bubble: {
    alignSelf: 'flex-end',
    maxWidth: '85%',
    backgroundColor: Accent,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 6,
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  tiles: { gap: 8 },
  tileRow: { flexDirection: 'row', gap: 8 },
  steps: { flexDirection: 'row', gap: 8 },
  step: { flex: 1, gap: 8 },
  stepBar: { height: 4, borderRadius: 999 },
});
