import { describe, expect, it } from 'vitest';
import { NORMALIZED_YOUTUBE_URL, normalizeYouTubeUrl, songKey } from './song';

const CANONICAL = 'https://www.youtube.com/watch?v=j9jbdgZidu8';

describe('normalizeYouTubeUrl', () => {
  it.each([
    'https://www.youtube.com/watch?v=j9jbdgZidu8',
    'https://youtube.com/watch?v=j9jbdgZidu8&t=42s',
    'http://m.youtube.com/watch?feature=share&v=j9jbdgZidu8',
    'https://music.youtube.com/watch?v=j9jbdgZidu8&list=RD',
    'https://youtu.be/j9jbdgZidu8?si=abc',
    'youtu.be/j9jbdgZidu8',
    'www.youtube.com/watch?v=j9jbdgZidu8',
    'https://www.youtube.com/shorts/j9jbdgZidu8',
    'https://www.youtube.com/embed/j9jbdgZidu8',
    'https://www.youtube.com/live/j9jbdgZidu8?feature=shared',
    '  https://youtu.be/j9jbdgZidu8  ',
  ])('normalitza %s', (raw) => {
    expect(normalizeYouTubeUrl(raw)).toBe(CANONICAL);
  });

  it.each([
    '',
    'hola',
    'https://vimeo.com/123456',
    'https://www.youtube.com/watch?v=curt',
    'https://www.youtube.com/@canal',
    'https://youtube.com.evil.com/watch?v=j9jbdgZidu8',
    'javascript:alert(1)',
    'ftp://youtu.be/j9jbdgZidu8',
  ])('rebutja %s', (raw) => {
    expect(normalizeYouTubeUrl(raw)).toBe(null);
  });

  it('el format normalitzat és el que accepten les Rules', () => {
    expect(NORMALIZED_YOUTUBE_URL.test(CANONICAL)).toBe(true);
  });
});

describe('songKey', () => {
  it('agrupa variants del mateix títol', () => {
    expect(songKey('  Fairytale of New York ')).toBe('fairytale of new york');
    expect(songKey('FAIRYTALE of new-york!')).toBe('fairytale of new york');
    expect(songKey('Corrén')).toBe(songKey('corren'));
  });
});
