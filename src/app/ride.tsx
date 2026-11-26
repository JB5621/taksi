import { Redirect, router } from 'expo-router';
import { Linking, Pressable, StyleSheet, TextInput, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/icon';
import { MapArt } from '@/components/map-art';
import { BackButton, ConnectionPill, CtaButton, Sheet, Txt } from '@/components/ui';
import { Accent, Fonts, Ink } from '@/constants/theme';
import { fmt } from '@/lib/i18n';
import { CAR_CLASSES, DISPATCH_CALL_NUMBER, fareFor, placeById, rideMinutes, routeKm } from '@/lib/places';
import { useColors, useConnection, useStore, useT } from '@/lib/store';

/** The sheet needs about this much room; the map gets the rest, up to the design's 340 px. */
const SHEET_MIN = 520;

export default function RideScreen() {
  const t = useT();
  const { c } = useColors();
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const conn = useConnection();
  const { draft, setDraft, startRide } = useStore();
  const MAP_H = Math.max(140, Math.min(340, height - insets.top - insets.bottom - SHEET_MIN));

  const from = placeById(draft.fromId);
  const to = placeById(draft.toId);
  if (!from || !to || from.id === to.id) return <Redirect href="/" />;

  const km = routeKm(from, to);
  const minutes = rideMinutes(km);
  const fare = fareFor(draft.classId, km);

  const order = () => {
    if (conn === 'sms') return router.push('/sms-order');
    if (conn === 'call') return Linking.openURL(`tel:${DISPATCH_CALL_NUMBER}`);
    startRide({ mode: 'online', fromId: from.id, toId: to.id, classId: draft.classId, fare, km, minutes });
    router.push('/driver');
  };

  return (
    <View style={[styles.flex, { backgroundColor: c.bg }]}>
      <View style={{ height: MAP_H + insets.top }}>
        <MapArt variant="route" height={MAP_H + insets.top} />
        <View style={[styles.mapLabel, { top: insets.top + Math.min(96, MAP_H - 80) }]}>
          <Txt weight={700} size={12} color={Ink} numberOfLines={1}>
            {to.name} · {minutes} {t.min}
          </Txt>
        </View>
      </View>

      <View style={[styles.topBar, { top: insets.top + 8 }]}>
        <BackButton glass label={t.back} onPress={() => router.back()} />
        <ConnectionPill mode={conn} label={conn === 'online' ? t.online : t.smsMode} />
      </View>

      <Sheet style={[styles.sheet, { top: insets.top + MAP_H - 24, bottom: insets.bottom + 16 }]}>
        <View style={styles.titleRow}>
          <View style={styles.flex}>
            <Txt display weight={600} size={20}>
              {t.chooseCar}
            </Txt>
            <Txt size={13} color={c.muted} style={styles.mt4}>
              {fmt(t.kmFixed, { km })}
            </Txt>
          </View>
          <View style={[styles.cashBadge, { backgroundColor: c.raised }]}>
            <Icon name="cash" color={c.text} size={16} />
            <Txt weight={600} size={12}>
              {t.cash}
            </Txt>
          </View>
        </View>

        <View accessibilityRole="radiogroup" style={styles.options}>
          {CAR_CLASSES.map((cls) => {
            const on = cls.id === draft.classId;
            const fg = on ? c.onInverse : c.text;
            return (
              <Pressable
                key={cls.id}
                accessibilityRole="radio"
                accessibilityState={{ checked: on }}
                onPress={() => setDraft({ classId: cls.id })}
                style={[styles.option, { backgroundColor: on ? c.inverse : c.raised }]}>
                <View style={[styles.optionIcon, { backgroundColor: on ? Accent : c.line }]}>
                  <Icon name="car" color={on ? Ink : c.text} size={24} />
                </View>
                <View style={styles.flex}>
                  <Txt weight={700} size={16} color={fg}>
                    {t[cls.id]}
                  </Txt>
                  <Txt size={13} color={on ? (c.onInverse === Ink ? '#3C4743' : '#C9CFC6') : c.muted}>
                    {t[`${cls.id}Sub` as const]}
                  </Txt>
                </View>
                <Txt display weight={600} size={17} color={fg}>
                  {fareFor(cls.id, km)}
                  <Txt weight={600} size={11} color={fg}>
                    {' '}
                    TMT
                  </Txt>
                </Txt>
              </Pressable>
            );
          })}
        </View>

        <View style={[styles.note, { borderColor: c.line2 }]}>
          <Icon name="edit" color={c.muted} size={18} />
          <TextInput
            accessibilityLabel={t.notePlaceholder}
            value={draft.note}
            onChangeText={(note) => setDraft({ note })}
            placeholder={t.notePlaceholder}
            placeholderTextColor={c.placeholder}
            maxLength={40}
            style={[styles.noteInput, { color: c.text }]}
          />
        </View>

        <View style={styles.flex} />
        {conn === 'call' ? (
          <CtaButton variant="inverse" icon="phone" label={t.callDispatcher} onPress={order} />
        ) : (
          <CtaButton
            label={fmt(conn === 'sms' ? t.orderSms : t.orderNow, { n: fare })}
            icon={conn === 'sms' ? 'send' : 'arrowRight'}
            onPress={order}
          />
        )}
      </Sheet>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  mt4: { marginTop: 4 },
  mapLabel: {
    position: 'absolute',
    right: 24,
    maxWidth: 220,
    height: 30,
    paddingHorizontal: 12,
    borderRadius: 999,
    backgroundColor: '#F2F5F3',
    justifyContent: 'center',
  },
  topBar: {
    position: 'absolute',
    left: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sheet: { position: 'absolute', left: 12, right: 12, maxWidth: 496, alignSelf: 'center' },
  titleRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 12 },
  cashBadge: { height: 32, paddingHorizontal: 12, borderRadius: 999, flexDirection: 'row', alignItems: 'center', gap: 6 },
  options: { gap: 8 },
  option: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 12, paddingRight: 16, borderRadius: 22 },
  optionIcon: { width: 52, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  note: { flexDirection: 'row', alignItems: 'center', gap: 12, height: 52, paddingHorizontal: 16, borderRadius: 999, borderWidth: 1 },
  noteInput: { flex: 1, fontFamily: Fonts.body500, fontSize: 14, padding: 0 },
});
