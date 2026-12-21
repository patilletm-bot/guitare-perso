import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../data/db';
import { DEFAULT_SETTINGS } from '../data/settings';
import type { Settings } from '../data/types';

export function useSettings(): Settings {
  return useLiveQuery(() => db.settings.get('settings'), []) ?? DEFAULT_SETTINGS;
}
