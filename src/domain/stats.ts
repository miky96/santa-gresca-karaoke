import type { Registration } from './registration';
import { songKey } from './song';

export interface TallyItem {
  key: string;
  label: string;
  count: number;
}

export interface RegistrationSummary {
  totalRegistrations: number;
  totalPeople: number;
  totalSongs: number;
  /** Cançons agrupades per títol (ignorant majúscules i accents), més repetides primer. */
  songs: TallyItem[];
  adjectives: TallyItem[];
}

function tally(values: Iterable<string>): TallyItem[] {
  const map = new Map<string, TallyItem>();
  for (const value of values) {
    const key = songKey(value);
    if (!key) continue;
    const item = map.get(key);
    if (item) item.count += 1;
    else map.set(key, { key, label: value, count: 1 });
  }
  return [...map.values()].sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
}

export function summarize(registrations: readonly Registration[]): RegistrationSummary {
  const songs = registrations.flatMap((r) => r.songs.map((s) => s.title));
  return {
    totalRegistrations: registrations.length,
    totalPeople: registrations.reduce((sum, r) => sum + r.people, 0),
    totalSongs: songs.length,
    songs: tally(songs),
    adjectives: tally(registrations.flatMap((r) => r.adjectives.map((a) => a.toLowerCase()))),
  };
}

/** Text de cerca d'una inscripció: nom, mail, cançons i adjectius. */
export function searchText(r: Registration): string {
  return songKey([r.name, r.email, ...r.songs.map((s) => s.title), ...r.adjectives].join(' ')) + ' ' + r.email.toLowerCase();
}
