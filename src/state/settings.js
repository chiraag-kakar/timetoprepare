/** What the reader chose: language, clock and filters. */
import { stored } from '../lib/storage.js';
import { useClock } from '../lib/dates.js';

const settings = stored('settings', { language: 'js', clock: 'india' });

/** Some problems exist in one language only. Their pages use it without changing the choice. */
let onlyLanguage = null;

export const setOnlyLanguage = language => (onlyLanguage = language ?? null);
export const isLanguageFixed = () => onlyLanguage !== null;
export const currentLanguage = () => onlyLanguage ?? settings.value.language;
export const setLanguage = language => settings.update({ language });

export const currentClock = () => settings.value.clock;
export function setClock(clock) {
  settings.update({ clock });
  useClock(clock);
}

export const NO_FILTERS = { text: '', area: '', module: '', importance: '', level: '', progress: '' };
export const filters = stored('filters', NO_FILTERS, { session: true });

export const snapshotSettings = () => settings.value;
export function restoreSettings(value) {
  settings.value = value;
  useClock(value.clock);
}
export function resetSettings() {
  settings.reset();
  filters.reset();
  useClock(settings.value.clock);
}
