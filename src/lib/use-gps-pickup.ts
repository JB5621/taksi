import * as Location from 'expo-location';
import { useCallback, useState } from 'react';

import { nearestPlace } from '@/lib/places';
import { useStore } from '@/lib/store';

/**
 * Finds the nearest saved landmark to the phone's GPS position. GPS needs no
 * internet, so this works in SMS mode too. Falls back to the saved home.
 */
export function useGpsPickup() {
  const { setDraft, saved } = useStore();
  const [locating, setLocating] = useState(false);

  const locate = useCallback(async () => {
    setLocating(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') throw new Error('denied');
      const pos =
        (await Location.getLastKnownPositionAsync({ maxAge: 60_000 })) ??
        (await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }));
      const place = nearestPlace(pos.coords.latitude, pos.coords.longitude);
      setDraft({ fromId: place.id, fromGps: true });
    } catch {
      if (saved.home) setDraft({ fromId: saved.home, fromGps: false });
    } finally {
      setLocating(false);
    }
  }, [saved.home, setDraft]);

  return { locate, locating };
}
