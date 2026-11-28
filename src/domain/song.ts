// Cançons proposades per cada grup: text lliure + link opcional de YouTube.

export const MAX_SONGS = 3;
export const SONG_TITLE_MAX = 150;

export interface SongChoice {
  title: string;
  /** URL normalitzada (https://www.youtube.com/watch?v=ID) o cadena buida. */
  youtubeUrl: string;
}

const YOUTUBE_ID = /^[A-Za-z0-9_-]{11}$/;
const YOUTUBE_HOSTS = new Set(['youtube.com', 'www.youtube.com', 'm.youtube.com', 'music.youtube.com']);

/** Format exacte que guardem i que també exigeixen les Security Rules. */
export const NORMALIZED_YOUTUBE_URL = /^https:\/\/www\.youtube\.com\/watch\?v=[A-Za-z0-9_-]{11}$/;

/**
 * Accepta els formats habituals de link de YouTube (watch, youtu.be, shorts,
 * embed, live, música, mòbil) i retorna una URL canònica i segura, o `null`
 * si no és un vídeo de YouTube.
 */
export function normalizeYouTubeUrl(raw: string): string | null {
  const text = raw.trim();
  if (!text) return null;

  let url: URL;
  try {
    url = new URL(/^https?:\/\//i.test(text) ? text : `https://${text}`);
  } catch {
    return null;
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') return null;

  const host = url.hostname.toLowerCase();
  let id: string | null = null;

  if (host === 'youtu.be' || host === 'www.youtu.be') {
    id = url.pathname.split('/')[1] ?? null;
  } else if (YOUTUBE_HOSTS.has(host)) {
    const [, first, second] = url.pathname.split('/');
    if (first === 'watch') id = url.searchParams.get('v');
    else if (first === 'shorts' || first === 'embed' || first === 'live') id = second ?? null;
  }

  return id && YOUTUBE_ID.test(id) ? `https://www.youtube.com/watch?v=${id}` : null;
}

/** Clau per agrupar cançons repetides: minúscules, sense accents ni espais de més. */
export function songKey(title: string): string {
  return title
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}
