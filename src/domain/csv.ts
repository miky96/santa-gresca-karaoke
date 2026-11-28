import type { Registration } from './registration';
import { MAX_SONGS } from './song';

const SEPARATOR = ';'; // Excel en català/castellà espera punt i coma.

function pad(n: number): string {
  return String(n).padStart(2, '0');
}

export function formatDateTime(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/**
 * Escapa un valor per a CSV. Les dades venen d'un formulari públic, així que
 * també neutralitzem fórmules (=, +, -, @) perquè Excel no les executi.
 */
export function escapeCsvValue(value: string): string {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return /["\r\n;]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}

export function registrationsToCsv(registrations: readonly Registration[]): string {
  const songHeaders = Array.from({ length: MAX_SONGS }, (_, i) => [`Cançó ${i + 1}`, `YouTube ${i + 1}`]).flat();
  const header = ['Nom', 'Mail', 'Persones', ...songHeaders, 'Adjectius', 'Data'];
  const rows = registrations.map((r) => [
    r.name,
    r.email,
    String(r.people),
    ...Array.from({ length: MAX_SONGS }, (_, i) => [r.songs[i]?.title ?? '', r.songs[i]?.youtubeUrl ?? '']).flat(),
    r.adjectives.join(', '),
    r.createdAt ? formatDateTime(r.createdAt) : '',
  ]);
  // BOM perquè Excel llegeixi bé els accents.
  return '﻿' + [header, ...rows].map((row) => row.map(escapeCsvValue).join(SEPARATOR)).join('\r\n');
}
