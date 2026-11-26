import { router } from 'expo-router';
import { useEffect, useRef } from 'react';
import { ActivityIndicator, Linking, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon, type IconName } from '@/components/icon';
import { MapArt } from '@/components/map-art';
import { Chip, ConnectionPill, RoundButton, Sheet, Txt } from '@/components/ui';
import { Accent, Amber, Ink, NAV_SPACE } from '@/constants/theme';
import { fmt } from '@/lib/i18n';
import { CAR_CLASSES, DISPATCH_CALL_NUMBER, placeById, type Place } from '@/lib/places';
import { useColors, useConnection, useStore, useT } from '@/lib/store';
import { useGpsPickup } from '@/lib/use-gps-pickup';

export default function HomeScreen() {
  const t = useT();
  const { c, mode } = useColors();
  const insets = useSafeAreaInsets();
  const conn = useConnection();
  const { user, saved, draft, setDraft, forceSms, setForceSms } = useStore();
  const { locate, locating } = useGpsPickup();
  const online = conn === 'online';

  // Find the pickup by GPS once, when the screen first opens.
  const askedGps = useRef(false);
  useEffect(() => {
    if (askedGps.current || draft.fromId) return;
    askedGps.current = true;
    locate();
  }, [draft.fromId, locate]);

  const initials =
    `${user?.firstName?.[0] ?? ''}${user?.lastName?.[0] ?? ''}`.toUpperCase() || (user?.phone.slice(-2) ?? '');
  const pickup = placeById(draft.fromId);
  const home = placeById(saved.home);
  const work = placeById(saved.work);
  const minFare = Math.min(...CAR_CLASSES.map((x) => x.min));

  const goTo = (place: Place) => {
    setDraft({ toId: place.id });
    router.push(draft.fromId ? '/ride' : { pathname: '/destination', params: { target: 'from' } });
  };

  // Quick picks in SMS mode: saved places first, then popular landmarks.
  const quick = [home, work, placeById('teke'), placeById('railway')]
    .filter((p): p is Place => !!p && p.id !== draft.fromId)
    .filter((p, i, arr) => arr.findIndex((x) => x.id === p.id) === i)
    .slice(0, 2);

  const pillLabel = online ? t.online : t.smsMode;
  const togglePill = () => setForceSms(!forceSms);

  return (
    <View style={[styles.flex, { backgroundColor: c.mapBg }]}>
      <MapArt variant="home" height={2000} cars={online} />

      <View style={[styles.topBar, { top: insets.top + 8 }]}>
        <RoundButton glass label={t.profile} onPress={() => router.push('/settings')}>
          <Txt weight={700} size={15}>
            {initials}
          </Txt>
        </RoundButton>
        <ConnectionPill mode={conn} label={pillLabel} onPress={togglePill} />
        <RoundButton glass label={t.findMe} onPress={locate}>
          {locating ? <ActivityIndicator color={c.text} /> : <Icon name="gps" color={c.text} />}
        </RoundButton>
      </View>

      {!online ? (
        <View style={[styles.mapNote, { top: insets.top + 236 }]}>
          <View
            style={[
              styles.mapNoteInner,
              { backgroundColor: mode === 'dark' ? 'rgba(20,26,24,0.85)' : 'rgba(255,255,255,0.9)', borderColor: c.line },
            ]}>
            <Txt weight={600} size={12} color={c.muted}>
              {t.savedMap}
            </Txt>
          </View>
        </View>
      ) : null}

      <Sheet style={[styles.sheet, { bottom: insets.bottom + NAV_SPACE }]}>
        {online ? (
          <>
            <Txt display weight={600} size={22}>
              {t.whereToday}
            </Txt>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push({ pathname: '/destination', params: { target: 'to' } })}
              style={({ pressed }) => [styles.search, { backgroundColor: c.raised }, pressed && styles.pressed]}>
              <Icon name="search" color={c.muted} />
              <Txt size={16} color={c.muted} style={styles.flex} numberOfLines={1}>
                {t.searchPlaceholder}
              </Txt>
              <View style={styles.accentCircle}>
                <Icon name="arrowRight" color={Ink} size={18} strokeWidth={2.4} />
              </View>
            </Pressable>
            <View style={styles.row10}>
              <SavedTile icon="home" label={t.home} place={home} slot="home" onGo={goTo} />
              <SavedTile icon="school" label={t.work} place={work} slot="work" onGo={goTo} />
            </View>
            <View style={styles.footer}>
              <View style={styles.dot} />
              <Txt size={13} color={c.muted} style={styles.flex} numberOfLines={1}>
                {t.fromFare}
                {pickup ? ` · ${pickup.name}` : ''}
              </Txt>
              <Txt size={13} weight={700}>
                {fmt(t.fromPrice, { n: minFare })}
              </Txt>
            </View>
          </>
        ) : (
          <>
            <View style={[styles.banner, { backgroundColor: c.amberBg }]}>
              <View style={styles.bannerIcon}>
                <Icon name="noWifi" color={Ink} size={20} strokeWidth={2.2} />
              </View>
              <View style={styles.flex}>
                <Txt weight={700} size={15} color={c.amberText}>
                  {t.noInternet}
                </Txt>
                <Txt size={13} lh={18} color={c.amberSub}>
                  {conn === 'sms' ? t.noInternetSub : t.callDispatcher}
                </Txt>
              </View>
            </View>

            <View style={[styles.route, { backgroundColor: c.raised }]}>
              <View style={styles.routeRow}>
                <View style={[styles.pinDot, { backgroundColor: Accent }]} />
                <View style={styles.flex}>
                  <Txt size={12} color={c.muted}>
                    {draft.fromGps ? t.pickupGps : t.pickup}
                  </Txt>
                  <Txt weight={700} size={15} numberOfLines={1}>
                    {locating ? t.locating : (pickup?.name ?? t.choosePickup)}
                  </Txt>
                </View>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`${t.edit}: ${t.pickup}`}
                  onPress={() => router.push({ pathname: '/destination', params: { target: 'from' } })}
                  style={[styles.editBtn, { borderColor: c.line2 }]}>
                  <Txt weight={600} size={13}>
                    {t.edit}
                  </Txt>
                </Pressable>
              </View>
              <View style={[styles.innerDivider, { backgroundColor: c.line }]} />
              <Pressable
                accessibilityRole="button"
                onPress={() => router.push({ pathname: '/destination', params: { target: 'to' } })}
                style={({ pressed }) => [styles.routeRow, pressed && styles.pressed]}>
                <View style={[styles.pinSquare, { backgroundColor: c.text }]} />
                <Txt size={16} color={c.muted} style={styles.flex}>
                  {t.whereTo}
                </Txt>
                <View style={styles.accentCircle}>
                  <Icon name="arrowRight" color={Ink} size={18} strokeWidth={2.4} />
                </View>
              </Pressable>
            </View>

            <View style={styles.chips}>
              {quick.map((p) => (
                <Chip key={p.id} label={p.name} onPress={() => goTo(p)} />
              ))}
              <Pressable
                accessibilityRole="button"
                onPress={() => Linking.openURL(`tel:${DISPATCH_CALL_NUMBER}`)}
                style={styles.callBtn}>
                <Icon name="phone" color={c.text} size={16} />
                <Txt weight={700} size={13}>
                  {t.call}
                </Txt>
              </Pressable>
            </View>
          </>
        )}
      </Sheet>
    </View>
  );
}

function SavedTile({
  icon,
  label,
  place,
  slot,
  onGo,
}: {
  icon: IconName;
  label: string;
  place?: Place;
  slot: 'home' | 'work';
  onGo: (p: Place) => void;
}) {
  const { c } = useColors();
  const t = useT();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => (place ? onGo(place) : router.push({ pathname: '/destination', params: { target: slot } }))}
      style={({ pressed }) => [styles.tile, { backgroundColor: c.raised }, pressed && styles.pressed]}>
      <Icon name={icon} color={Accent} />
      <View>
        <Txt weight={700} size={15}>
          {label}
        </Txt>
        <Txt size={12} color={c.muted} numberOfLines={1}>
          {place?.name ?? t.tapToSet}
        </Txt>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  pressed: { opacity: 0.75 },
  row10: { flexDirection: 'row', gap: 10 },
  topBar: {
    position: 'absolute',
    left: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  mapNote: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  mapNoteInner: { height: 32, paddingHorizontal: 14, borderRadius: 999, borderWidth: 1, justifyContent: 'center' },
  sheet: { position: 'absolute', left: 12, right: 12, maxWidth: 496, alignSelf: 'center' },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    height: 56,
    paddingLeft: 18,
    paddingRight: 8,
    borderRadius: 999,
  },
  accentCircle: {
    width: 40,
    height: 40,
    borderRadius: 999,
    backgroundColor: Accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tile: { flex: 1, gap: 10, padding: 14, borderRadius: 22 },
  footer: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 4, paddingTop: 2 },
  dot: { width: 8, height: 8, borderRadius: 999, backgroundColor: Accent },
  banner: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 22 },
  bannerIcon: {
    width: 40,
    height: 40,
    borderRadius: 999,
    backgroundColor: Amber,
    alignItems: 'center',
    justifyContent: 'center',
  },
  route: { borderRadius: 22 },
  routeRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, paddingLeft: 16, paddingRight: 8 },
  pinDot: { width: 10, height: 10, borderRadius: 999 },
  pinSquare: { width: 10, height: 10, borderRadius: 3 },
  innerDivider: { height: 1, marginHorizontal: 16 },
  editBtn: { height: 40, paddingHorizontal: 14, borderRadius: 999, borderWidth: 1, justifyContent: 'center' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' },
  callBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 40, paddingHorizontal: 14, marginLeft: 'auto' },
});
