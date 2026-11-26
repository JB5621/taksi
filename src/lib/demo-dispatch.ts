import type { CarClassId } from '@/lib/places';
import type { Driver } from '@/lib/store';

// DEMO ONLY. Stands in for the dispatcher's reply until a real backend exists
// (and, in SMS mode, until the app can read the reply SMS). These are made-up
// drivers and plates.
const DEMO_DRIVERS: Record<CarClassId, Driver[]> = {
  eco: [
    { name: 'Merdan A.', initials: 'MA', car: 'White Camry', plate: 'AG 4782', rating: 4.9 },
    { name: 'Serdar B.', initials: 'SB', car: 'Silver Corolla', plate: 'AG 1187', rating: 4.8 },
  ],
  comfort: [
    { name: 'Batyr K.', initials: 'BK', car: 'Black Kia K5', plate: 'AG 7710', rating: 4.9 },
    { name: 'Döwlet M.', initials: 'DM', car: 'White Elantra', plate: 'AG 3302', rating: 4.8 },
  ],
  van: [{ name: 'Atajan G.', initials: 'AG', car: 'Grey Sienna', plate: 'AG 2045', rating: 4.8 }],
};

/** Milliseconds before the demo "reply" arrives. */
export const DEMO_REPLY_DELAY = 4000;
/** Demo speed: one ETA minute passes every this many milliseconds. */
export const DEMO_MINUTE_MS = 5000;

export function demoAssign(classId: CarClassId) {
  const pool = DEMO_DRIVERS[classId];
  const driver = pool[Math.floor(Math.random() * pool.length)];
  const etaMin = 3 + Math.floor(Math.random() * 4);
  return { driver, etaMin };
}
