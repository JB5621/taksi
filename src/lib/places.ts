// Ashgabat landmarks stored on the phone, so search and fares work offline.
// Coordinates are approximate and only used to estimate distance.

export type PlaceKind = 'market' | 'airport' | 'station' | 'district' | 'university' | 'landmark' | 'mall' | 'park';

export type Place = {
  id: string;
  name: string;
  street?: string;
  kind: PlaceKind;
  /** Short code used in the order SMS. */
  code: string;
  lat: number;
  lon: number;
};

export const PLACES: Place[] = [
  { id: 'teke', name: 'Teke bazar', street: 'Görogly köçesi', kind: 'market', code: 'TEKE-BZR', lat: 37.9372, lon: 58.3571 },
  { id: 'altyn-asyr', name: 'Altyn Asyr bazar', kind: 'market', code: 'ALTYN-BZR', lat: 37.9002, lon: 58.4986 },
  { id: 'gulistan', name: 'Gülistan bazar', kind: 'market', code: 'GULIS-BZR', lat: 37.9418, lon: 58.3873 },
  { id: 'airport', name: 'Aşgabat airport', kind: 'airport', code: 'AIRPORT', lat: 37.9868, lon: 58.361 },
  { id: 'railway', name: 'Railway station', kind: 'station', code: 'RAIL-ST', lat: 37.9445, lon: 58.3835 },
  { id: 'berkarar', name: 'Berkarar', kind: 'mall', code: 'BERKARAR', lat: 37.9196, lon: 58.3725 },
  { id: 'alem', name: 'Älem', kind: 'landmark', code: 'ALEM', lat: 37.8869, lon: 58.3921 },
  { id: 'oguzhan', name: 'Oguzhan university', kind: 'university', code: 'OGUZHAN-UNI', lat: 37.8931, lon: 58.3712 },
  { id: 'bitaraplyk', name: 'Bitaraplyk binasy', kind: 'landmark', code: 'BITARAP', lat: 37.8862, lon: 58.3791 },
  { id: 'olympic', name: 'Olimpiýa şäherçesi', kind: 'landmark', code: 'OLIMP', lat: 37.8941, lon: 58.3725 },
  { id: 'ylham', name: 'Ylham seýilgähi', kind: 'park', code: 'YLHAM-PRK', lat: 37.9372, lon: 58.3885 },
  { id: 'parahat7', name: 'Parahat 7', kind: 'district', code: 'P7', lat: 37.9017, lon: 58.4002 },
  { id: 'parahat2', name: 'Parahat 2', kind: 'district', code: 'P2', lat: 37.9135, lon: 58.4105 },
  { id: 'mir7', name: 'Mir 7 (Hitrowka)', kind: 'district', code: 'MIR7', lat: 37.9637, lon: 58.3245 },
  { id: 'gorogly', name: 'Görogly köçesi', kind: 'district', code: 'GOROGLY', lat: 37.9401, lon: 58.3602 },
];

/** Shown as chips under "Popular in Ashgabat". */
export const POPULAR_IDS = ['altyn-asyr', 'airport', 'railway', 'gulistan', 'alem', 'berkarar', 'oguzhan', 'bitaraplyk'];

export function placeById(id: string | undefined | null) {
  return PLACES.find((p) => p.id === id);
}

/** Accent- and case-insensitive search over names and streets. */
export function searchPlaces(query: string) {
  const norm = (s: string) =>
    s
      .toLowerCase()
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/ý/g, 'y');
  const q = norm(query.trim());
  if (!q) return [];
  return PLACES.filter((p) => norm(`${p.name} ${p.street ?? ''} ${p.code}`).includes(q));
}

function straightKm(aLat: number, aLon: number, bLat: number, bLon: number) {
  const R = 6371;
  const rad = (d: number) => (d * Math.PI) / 180;
  const h =
    Math.sin(rad(bLat - aLat) / 2) ** 2 +
    Math.cos(rad(aLat)) * Math.cos(rad(bLat)) * Math.sin(rad(bLon - aLon) / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** Road distance estimate: straight line × 1.3, one decimal. */
export function routeKm(a: Place, b: Place) {
  return Math.max(1, Math.round(straightKm(a.lat, a.lon, b.lat, b.lon) * 1.3 * 10) / 10);
}

export function nearestPlace(lat: number, lon: number) {
  let best = PLACES[0];
  let bestKm = Infinity;
  for (const p of PLACES) {
    const km = straightKm(lat, lon, p.lat, p.lon);
    if (km < bestKm) {
      best = p;
      bestKm = km;
    }
  }
  return best;
}

/** Minutes at ~28 km/h average city speed. */
export function rideMinutes(km: number) {
  return Math.max(4, Math.round((km / 28) * 60));
}

export type CarClassId = 'eco' | 'comfort' | 'van';

// Fixed city tariff in manat (TMT). Placeholder rates: replace with real ones.
export const CAR_CLASSES: { id: CarClassId; letter: string; base: number; perKm: number; min: number; seats: number }[] = [
  { id: 'eco', letter: 'E', base: 5, perKm: 2, min: 10, seats: 4 },
  { id: 'comfort', letter: 'K', base: 8, perKm: 2.65, min: 15, seats: 4 },
  { id: 'van', letter: 'M', base: 12, perKm: 3.6, min: 20, seats: 6 },
];

export function fareFor(classId: CarClassId, km: number) {
  const c = CAR_CLASSES.find((x) => x.id === classId)!;
  return Math.max(c.min, Math.round(c.base + c.perKm * km));
}

/**
 * Packs an order into one short SMS, e.g.
 *   YT P7 > TEKE-BZR
 *   E 18 CASH #ENT2
 */
export function orderSms(from: Place, to: Place, classId: CarClassId, fare: number, note: string) {
  const letter = CAR_CLASSES.find((x) => x.id === classId)!.letter;
  const noteCode = note
    .toUpperCase()
    .normalize('NFD')
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 10);
  return `YT ${from.code} > ${to.code}\n${letter} ${fare} CASH${noteCode ? ` #${noteCode}` : ''}`;
}

// Placeholder numbers: replace with the real dispatch line before release.
export const DISPATCH_SMS_NUMBER = '+99312000000';
export const DISPATCH_CALL_NUMBER = '+99312000000';
