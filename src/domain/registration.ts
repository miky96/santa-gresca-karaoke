import { MAX_SONGS, normalizeYouTubeUrl, SONG_TITLE_MAX, type SongChoice } from './song';

// Mateixos límits que a firestore.rules: si en canvies un, canvia l'altre.
export const NAME_MIN = 2;
export const NAME_MAX = 100;
export const EMAIL_MAX = 200;
export const PEOPLE_MIN = 1;
export const PEOPLE_MAX = 6;
/** Adjectius opcionals: de 0 a 3. */
export const ADJECTIVES_MAX_COUNT = 3;
export const ADJECTIVE_MIN = 2;
export const ADJECTIVE_MAX = 30;
export const EMAIL_PATTERN = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export interface SongInput {
  title: string;
  youtubeUrl: string;
}

export interface RegistrationInput {
  name: string;
  email: string;
  people: number;
  songs: SongInput[];
  adjectives: string[];
}

export interface NewRegistration {
  name: string;
  email: string;
  people: number;
  songs: SongChoice[];
  adjectives: string[];
}

export interface Registration extends NewRegistration {
  id: string;
  createdAt: Date | null;
}

export interface SongRowErrors {
  title?: string;
  youtubeUrl?: string;
}

export interface RegistrationErrors {
  name?: string;
  email?: string;
  people?: string;
  /** Error general de cançons (cap cançó, massa cançons). */
  songs?: string;
  /** Errors per fila, mateixa posició que `input.songs`. */
  songRows?: SongRowErrors[];
  adjectives?: string;
}

export type ValidationResult =
  | { ok: true; value: NewRegistration }
  | { ok: false; errors: RegistrationErrors };

const clean = (s: string) => s.trim().replace(/\s+/g, ' ');

function validateSongs(rows: readonly SongInput[], errors: RegistrationErrors): SongChoice[] {
  const songs: SongChoice[] = [];
  const rowErrors: SongRowErrors[] = rows.map(() => ({}));
  let hasRowErrors = false;

  rows.forEach((row, i) => {
    const title = clean(row.title);
    const rawUrl = row.youtubeUrl.trim();
    if (!title && !rawUrl) return; // fila buida: s'ignora

    if (!title) {
      rowErrors[i].title = 'Posa el nom de la cançó.';
      hasRowErrors = true;
    } else if (title.length > SONG_TITLE_MAX) {
      rowErrors[i].title = `Màxim ${SONG_TITLE_MAX} caràcters.`;
      hasRowErrors = true;
    }

    let youtubeUrl = '';
    if (rawUrl) {
      const normalized = normalizeYouTubeUrl(rawUrl);
      if (normalized) {
        youtubeUrl = normalized;
      } else {
        rowErrors[i].youtubeUrl = 'Això no és un link de YouTube. Pots deixar-ho buit.';
        hasRowErrors = true;
      }
    }

    songs.push({ title, youtubeUrl });
  });

  if (hasRowErrors) errors.songRows = rowErrors;
  if (songs.length === 0) errors.songs = 'Digues almenys una cançó.';
  else if (songs.length > MAX_SONGS) errors.songs = `Com a màxim ${MAX_SONGS} cançons.`;
  return songs;
}

export function validateRegistration(input: RegistrationInput): ValidationResult {
  const errors: RegistrationErrors = {};
  const name = clean(input.name);
  const email = input.email.trim().toLowerCase();

  if (name.length < NAME_MIN) {
    errors.name = 'Com et dius? Encara que sigui de memòria.';
  } else if (name.length > NAME_MAX) {
    errors.name = `Màxim ${NAME_MAX} caràcters. Ni el Pare Noel té tants cognoms.`;
  }

  if (email.length > EMAIL_MAX || !EMAIL_PATTERN.test(email)) {
    errors.email = 'Aquest mail no sembla bo. Revisa-ho amb un ull obert.';
  }

  if (!Number.isInteger(input.people) || input.people < PEOPLE_MIN || input.people > PEOPLE_MAX) {
    errors.people = `Heu de ser entre ${PEOPLE_MIN} i ${PEOPLE_MAX} persones.`;
  }

  const songs = validateSongs(input.songs, errors);

  // Opcionals: les caselles buides s'ignoren; les omplertes han de ser raonables.
  const adjectives = input.adjectives.map(clean).filter(Boolean);
  if (adjectives.length > ADJECTIVES_MAX_COUNT) {
    errors.adjectives = `Com a màxim ${ADJECTIVES_MAX_COUNT} adjectius.`;
  } else if (adjectives.some((a) => a.length < ADJECTIVE_MIN || a.length > ADJECTIVE_MAX)) {
    errors.adjectives = `Cada adjectiu ha de tenir de ${ADJECTIVE_MIN} a ${ADJECTIVE_MAX} lletres.`;
  }

  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return { ok: true, value: { name, email, people: input.people, songs, adjectives } };
}
