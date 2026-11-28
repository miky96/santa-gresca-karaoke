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

  it('el link de YouTube és obligatori', () => {
    const result = validateRegistration({ ...valid, songs: [{ title: 'Last Christmas', youtubeUrl: '' }] });
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.errors.songRows?.[0].youtubeUrl).toBe('Falta el link de YouTube.');
  });

  it('accepta fins a 3 cançons però no més', () => {
    const song = { title: 'X', youtubeUrl: 'https://youtu.be/j9jbdgZidu8' };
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
    expect(result.errors.adjectives).toBe('Necessitem 3 adjectius (de 2 a 30 lletres cadascun).');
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

  it('demana exactament 3 adjectius de 2 a 30 caràcters', () => {
    expect(validateRegistration({ ...valid, adjectives: ['', '', ''] }).ok).toBe(false);
    expect(validateRegistration({ ...valid, adjectives: ['un', 'dos'] }).ok).toBe(false);
    expect(validateRegistration({ ...valid, adjectives: ['ok', 'ok', 'x'] }).ok).toBe(false);
    expect(validateRegistration({ ...valid, adjectives: ['ok', 'ok', 'a'.repeat(31)] }).ok).toBe(false);
    expect(validateRegistration({ ...valid, adjectives: ['un', 'dos', 'tres', 'quatre'] }).ok).toBe(false);
  });
});
