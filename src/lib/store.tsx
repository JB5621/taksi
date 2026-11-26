import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNetworkState } from 'expo-network';
import { createContext, use, useEffect, useState, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';

import { Palettes } from '@/constants/theme';
import { STRINGS, type Lang } from '@/lib/i18n';
import type { CarClassId } from '@/lib/places';

export type Appearance = 'dark' | 'light' | 'system';

export type User = { firstName: string; lastName: string; phone: string };

export type Driver = { name: string; initials: string; car: string; plate: string; rating: number };

export type Trip = {
  id: string;
  date: number;
  fromId: string;
  toId: string;
  classId: CarClassId;
  fare: number;
  km: number;
  minutes: number;
  mode: 'sms' | 'online';
  status: 'completed' | 'cancelled';
  driver?: Driver;
  rating?: number;
  tags?: string[];
};

export type Draft = {
  fromId?: string;
  toId?: string;
  /** True when the pickup came from GPS rather than a manual pick. */
  fromGps: boolean;
  classId: CarClassId;
  note: string;
};

export type ActiveRide = {
  mode: 'sms' | 'online';
  fromId: string;
  toId: string;
  classId: CarClassId;
  fare: number;
  km: number;
  minutes: number;
  sentAt: number;
  driver?: Driver;
  assignedAt?: number;
  etaMin?: number;
};

type Persisted = {
  lang: Lang;
  appearance: Appearance;
  smsWhenOffline: boolean;
  user: User | null;
  saved: { home?: string; work?: string };
  trips: Trip[];
};

const DEFAULTS: Persisted = {
  lang: 'en',
  appearance: 'dark',
  smsWhenOffline: true,
  user: null,
  saved: {},
  trips: [],
};

const STORAGE_KEY = 'yoldas:v1';

type Store = Persisted & {
  hydrated: boolean;
  update: (patch: Partial<Persisted>) => void;
  draft: Draft;
  setDraft: (patch: Partial<Draft>) => void;
  ride: ActiveRide | null;
  setRide: (ride: ActiveRide | null) => void;
  /** Starts a ride, stamping the time the order went out. */
  startRide: (ride: Omit<ActiveRide, 'sentAt'>) => void;
  /** Lets the user switch to SMS mode by hand, even with internet. */
  forceSms: boolean;
  setForceSms: (v: boolean) => void;
  addTrip: (trip: Omit<Trip, 'id' | 'date'>) => void;
};

const StoreContext = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<Persisted>(DEFAULTS);
  const [hydrated, setHydrated] = useState(false);
  const [draft, setDraftState] = useState<Draft>({ fromGps: false, classId: 'eco', note: '' });
  const [ride, setRide] = useState<ActiveRide | null>(null);
  const [forceSms, setForceSms] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (raw) setData({ ...DEFAULTS, ...JSON.parse(raw) });
      })
      .catch(() => {})
      .finally(() => setHydrated(true));
  }, []);

  useEffect(() => {
    if (hydrated) AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data)).catch(() => {});
  }, [data, hydrated]);

  const store: Store = {
    ...data,
    hydrated,
    update: (patch) => setData((d) => ({ ...d, ...patch })),
    draft,
    setDraft: (patch) => setDraftState((d) => ({ ...d, ...patch })),
    ride,
    setRide,
    startRide: (r) => setRide({ ...r, sentAt: Date.now() }),
    forceSms,
    setForceSms,
    addTrip: (trip) => {
      const now = Date.now();
      setData((d) => ({ ...d, trips: [{ ...trip, id: String(now), date: now }, ...d.trips] }));
    },
  };

  return <StoreContext value={store}>{children}</StoreContext>;
}

export function useStore() {
  const ctx = use(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}

export function useT() {
  return STRINGS[useStore().lang];
}

export function useColors() {
  const { appearance } = useStore();
  const scheme = useColorScheme();
  const mode = appearance === 'system' ? (scheme === 'light' ? 'light' : 'dark') : appearance;
  return { c: Palettes[mode], mode };
}

/**
 * online: internet reachable. sms: no internet, orders go out as one SMS.
 * call: no internet and SMS ordering is turned off, so only a call works.
 */
export function useConnection(): 'online' | 'sms' | 'call' {
  const net = useNetworkState();
  const { forceSms, smsWhenOffline } = useStore();
  // Unknown (undefined) counts as online until the check finishes.
  const hasInternet = net.isInternetReachable !== false && net.isConnected !== false;
  if (hasInternet && !forceSms) return 'online';
  return smsWhenOffline ? 'sms' : 'call';
}
