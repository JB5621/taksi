import { router, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View, type TextInputInstance } from 'react-native';

import { Icon } from '@/components/icon';
import { BackButton, Chip, OfflineBadge, Screen, SectionLabel, Txt } from '@/components/ui';
import { Accent, Fonts } from '@/constants/theme';
import { kindLabel } from '@/lib/i18n';
import { PLACES, POPULAR_IDS, placeById, routeKm, searchPlaces, type Place } from '@/lib/places';
import { useColors, useConnection, useStore, useT } from '@/lib/store';

type Target = 'to' | 'from' | 'home' | 'work';

export default function DestinationScreen() {
  const { target: rawTarget } = useLocalSearchParams<{ target?: Target }>();
  const target: Target = rawTarget ?? 'to';
  const savingSlot = target === 'home' || target === 'work';

  const t = useT();
  const { c } = useColors();
  const conn = useConnection();
  const { draft, setDraft, saved, update } = useStore();

  const from = placeById(draft.fromId);
  const to = placeById(draft.toId);

  const [active, setActive] = useState<'from' | 'to'>(target === 'from' ? 'from' : 'to');
  const [fromText, setFromText] = useState(from?.name ?? '');
  const [toText, setToText] = useState(savingSlot ? (placeById(saved[target])?.name ?? '') : (to?.name ?? ''));
  const fromRef = useRef<TextInputInstance>(null);
  const toRef = useRef<TextInputInstance>(null);

  const query = active === 'from' ? fromText : toText;
  const selectedName = active === 'from' ? from?.name : savingSlot ? undefined : to?.name;
  const results = query && query !== selectedName ? searchPlaces(query) : [];
  const other = active === 'from' ? to : from;

  const close = () => (router.canGoBack() ? router.back() : router.replace('/'));

  const choose = (place: Place) => {
    if (savingSlot) {
      update({ saved: { ...saved, [target]: place.id } });
      close();
      return;
    }
    if (active === 'from') {
      setDraft({ fromId: place.id, fromGps: false });
      setFromText(place.name);
      if (draft.toId && draft.toId !== place.id) return router.replace('/ride');
      setActive('to');
      toRef.current?.focus();
    } else {
      setDraft({ toId: place.id });
      setToText(place.name);
      if (draft.fromId && draft.fromId !== place.id) return router.replace('/ride');
      setActive('from');
      fromRef.current?.focus();
    }
  };

  const swap = () => {
    setDraft({ fromId: draft.toId, toId: draft.fromId, fromGps: false });
    setFromText(toText);
    setToText(fromText);
  };

  const title = target === 'home' ? t.setHome : target === 'work' ? t.setWork : t.yourRoute;

  return (
    <Screen gap={16} style={styles.screen}>
      <View style={styles.header}>
        <BackButton label={t.back} onPress={close} />
        <Txt display weight={600} size={20} style={styles.flex} numberOfLines={1}>
          {title}
        </Txt>
        {conn !== 'online' ? <OfflineBadge label={t.offline} /> : null}
      </View>

      <View style={[styles.fields, { backgroundColor: c.surface, borderColor: c.line }]}>
        {!savingSlot ? (
          <Field
            inputRef={fromRef}
            label={t.from}
            value={fromText}
            placeholder={t.fromPlaceholder}
            active={active === 'from'}
            marker="dot"
            onFocus={() => setActive('from')}
            onChange={setFromText}
          />
        ) : null}
        <Field
          inputRef={toRef}
          label={savingSlot ? title : t.to}
          value={toText}
          placeholder={t.toPlaceholder}
          active={active === 'to'}
          marker="square"
          autoFocus={target !== 'from'}
          onFocus={() => setActive('to')}
          onChange={setToText}
        />
        {!savingSlot ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t.swap}
            onPress={swap}
            style={[styles.swap, { borderColor: c.surface, backgroundColor: c.inverse }]}>
            <Icon name="swap" color={c.onInverse} size={18} strokeWidth={2.2} />
          </Pressable>
        ) : null}
      </View>

      {query && query !== selectedName ? (
        <View>
          <SectionLabel>{t.foundOnPhone}</SectionLabel>
          {results.length === 0 ? (
            <Txt size={14} color={c.muted} style={styles.empty}>
              {t.nothingFound}
            </Txt>
          ) : (
            results.map((p) => (
              <Pressable
                key={p.id}
                accessibilityRole="button"
                onPress={() => choose(p)}
                style={({ pressed }) => [styles.result, pressed && styles.pressed]}>
                <View style={[styles.resultIcon, { backgroundColor: c.surface, borderColor: c.line }]}>
                  <Icon name="pin" color={Accent} />
                </View>
                <View style={styles.flex}>
                  <Txt weight={600} size={16}>
                    {p.name}
                  </Txt>
                  <Txt size={13} color={c.muted}>
                    {[p.street, kindLabel(t, p.kind)].filter(Boolean).join(' · ')}
                  </Txt>
                </View>
                {other && other.id !== p.id ? (
                  <Txt weight={600} size={13} color={c.muted}>
                    {routeKm(other, p)} km
                  </Txt>
                ) : null}
              </Pressable>
            ))
          )}
        </View>
      ) : null}

      <View style={styles.gap10}>
        <SectionLabel>{t.popular}</SectionLabel>
        <View style={styles.chips}>
          {(query && query !== selectedName ? [] : POPULAR_IDS)
            .map((id) => PLACES.find((p) => p.id === id)!)
            .filter((p) => p.id !== other?.id)
            .map((p) => (
              <Chip key={p.id} label={p.name} onPress={() => choose(p)} />
            ))}
        </View>
      </View>
    </Screen>
  );
}

function Field({
  inputRef,
  label,
  value,
  placeholder,
  active,
  marker,
  autoFocus,
  onFocus,
  onChange,
}: {
  inputRef: React.RefObject<TextInputInstance | null>;
  label: string;
  value: string;
  placeholder: string;
  active: boolean;
  marker: 'dot' | 'square';
  autoFocus?: boolean;
  onFocus: () => void;
  onChange: (v: string) => void;
}) {
  const { c } = useColors();
  return (
    <Pressable
      onPress={() => inputRef.current?.focus()}
      style={[
        styles.field,
        { backgroundColor: c.raised, borderColor: active ? Accent : 'transparent' },
      ]}>
      <View
        style={[
          marker === 'dot' ? styles.dot : styles.square,
          { backgroundColor: marker === 'dot' ? Accent : c.text },
        ]}
      />
      <View style={styles.flex}>
        <Txt weight={600} size={11} color={active ? Accent : c.muted} upper>
          {label}
        </Txt>
        <TextInput
          ref={inputRef}
          accessibilityLabel={label}
          value={value}
          onChangeText={onChange}
          onFocus={onFocus}
          autoFocus={autoFocus}
          selectTextOnFocus
          placeholder={placeholder}
          placeholderTextColor={c.placeholder}
          autoCorrect={false}
          style={[styles.input, { color: c.text }]}
        />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { paddingHorizontal: 16 },
  flex: { flex: 1 },
  pressed: { opacity: 0.7 },
  gap10: { gap: 10 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  fields: { padding: 6, gap: 6, borderRadius: 28, borderWidth: 1 },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    height: 60,
    paddingLeft: 16,
    paddingRight: 60,
    borderRadius: 22,
    borderWidth: 2,
  },
  dot: { width: 10, height: 10, borderRadius: 999 },
  square: { width: 10, height: 10, borderRadius: 3 },
  input: { fontFamily: Fonts.body600, fontSize: 16, padding: 0 },
  swap: {
    position: 'absolute',
    right: 18,
    top: 46,
    width: 44,
    height: 44,
    borderRadius: 999,
    borderWidth: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  empty: { padding: 4 },
  result: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 10, paddingHorizontal: 4 },
  resultIcon: { width: 44, height: 44, borderRadius: 16, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
