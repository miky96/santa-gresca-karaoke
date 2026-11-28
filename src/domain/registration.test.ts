import { describe, expect, it } from 'vitest';
import { PEOPLE_MAX, validateRegistration, type RegistrationInput } from './registration';

const valid: RegistrationInput = {
  name: '  Marta   Puig ',
  email: ' Marta@Exemple.CAT ',
  people: 3,
  songs: [
    { title: ' Fairytale of New York ', youtubeUrl: 'https://youtu.be/j9jbdgZidu8' },
    { title: '', youtubeUrl: '' },
  ],
  adjectives: [' ressacosa ', 'cantaire', 'puntual'],
};

describe('validateRegistration', () => {
  it('normalitza les dades, ignora files buides i canonitza el link', () => {
    expect(validateRegistration(valid)).toEqual({
      ok: true,
      value: {
        name: 'Marta Puig',
        email: 'marta@exemple.cat',
        people: 3,
        songs: [{ title: 'Fairytale of New York', youtubeUrl: 'https://www.youtube.com/watch?v=j9jbdgZidu8' }],
        adjectives: ['ressacosa', 'cantaire', 'puntual'],
      },
    });
  });

  it('el link de YouTube és opcional', () => {
    const result = validateRegistration({ ...valid, songs: [{ title: 'Last Christmas', youtubeUrl: '' }] });
    expect(result.ok).toBe(true);
  });

  it('accepta fins a 3 cançons però no més', () => {
    const song = { title: 'X', youtubeUrl: '' };
    expect(validateRegistration({ ...valid, songs: [song, song, song] }).ok).toBe(true);
    const four = validateRegistration({ ...valid, songs: [song, song, song, song] });
    expect(four.ok).toBe(false);
  });

  it('retorna tots els errors alhora', () => {
    const result = validateRegistration({
      name: 'M',
      email: 'no-mail',
      people: 0,
      songs: [{ title: '', youtubeUrl: '' }],
      adjectives: ['', 'a', 'ok'],
    });
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(Object.keys(result.errors).sort()).toEqual(['adjectives', 'email', 'name', 'people', 'songs']);
    expect(result.errors.adjectives).toBe('Cada adjectiu ha de tenir de 2 a 30 lletres.');
  });

  it('marca la fila amb link però sense nom, i els links que no són de YouTube', () => {
    const result = validateRegistration({
      ...valid,
      songs: [
        { title: 'Bona', youtubeUrl: 'https://vimeo.com/1' },
        { title: '', youtubeUrl: 'https://youtu.be/j9jbdgZidu8' },
      ],
    });
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.errors.songRows?.[0].youtubeUrl).toBeTruthy();
    expect(result.errors.songRows?.[1].title).toBeTruthy();
    expect(result.errors.songs).toBe(undefined);
  });

  it.each([0, -1, 2.5, PEOPLE_MAX + 1, Number.NaN])('rebutja %s persones', (people) => {
    expect(validateRegistration({ ...valid, people }).ok).toBe(false);
  });

  it('accepta els límits de persones', () => {
    expect(validateRegistration({ ...valid, people: 1 }).ok).toBe(true);
    expect(validateRegistration({ ...valid, people: PEOPLE_MAX }).ok).toBe(true);
  });

  it('els adjectius són opcionals i les caselles buides s\u2019ignoren', () => {
    const none = validateRegistration({ ...valid, adjectives: ['', ' ', ''] });
    expect(none.ok && none.value.adjectives).toEqual([]);
    const some = validateRegistration({ ...valid, adjectives: ['', 'cantaire', ''] });
    expect(some.ok && some.value.adjectives).toEqual(['cantaire']);
  });

  it('els adjectius que s\u2019omplen han de tenir de 2 a 30 caràcters, i com a màxim 3', () => {
    expect(validateRegistration({ ...valid, adjectives: ['ok', 'x', ''] }).ok).toBe(false);
    expect(validateRegistration({ ...valid, adjectives: ['a'.repeat(31)] }).ok).toBe(false);
    expect(validateRegistration({ ...valid, adjectives: ['un', 'dos', 'tres', 'quatre'] }).ok).toBe(false);
  });
});
