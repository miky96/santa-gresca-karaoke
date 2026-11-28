import { describe, expect, it } from 'vitest';
import { makeRegistration } from '../test/fixtures';
import { escapeCsvValue, registrationsToCsv } from './csv';
import { searchText, summarize } from './stats';

describe('CSV', () => {
  it('escapa separadors, cometes i salts de línia', () => {
    expect(escapeCsvValue('simple')).toBe('simple');
    expect(escapeCsvValue('a;b')).toBe('"a;b"');
    expect(escapeCsvValue('di "hola"')).toBe('"di ""hola"""');
    expect(escapeCsvValue('dues\nlínies')).toBe('"dues\nlínies"');
  });

  it('neutralitza fórmules perquè Excel no les executi', () => {
    expect(escapeCsvValue('=HYPERLINK("x")')).toBe('"\'=HYPERLINK(""x"")"');
    expect(escapeCsvValue('+34 600')).toBe("'+34 600");
    expect(escapeCsvValue('@mail')).toBe("'@mail");
  });

  it('una columna per cançó i link, i els adjectius junts', () => {
    const csv = registrationsToCsv([makeRegistration()]);
    expect(csv.startsWith('﻿')).toBe(true);
    const lines = csv.slice(1).split('\r\n');
    expect(lines[0]).toBe('Nom;Mail;Persones;Cançó 1;YouTube 1;Cançó 2;YouTube 2;Cançó 3;YouTube 3;Adjectius;Data');
    expect(lines[1]).toBe(
      'Marta Puig;marta@exemple.cat;3;Fairytale of New York;https://www.youtube.com/watch?v=j9jbdgZidu8;Last Christmas;;;;ressacosa, cantaire, puntual;2026-12-20 22:14',
    );
  });
});

describe('summarize', () => {
  it('compta inscripcions, persones, cançons i repeticions', () => {
    const regs = [
      makeRegistration({ id: 'a', people: 3 }),
      makeRegistration({
        id: 'b',
        people: 1,
        songs: [{ title: 'FAIRYTALE of New York', youtubeUrl: '' }],
        adjectives: ['Cantaire', 'trist', 'alegre'],
      }),
    ];
    const summary = summarize(regs);
    expect(summary.totalRegistrations).toBe(2);
    expect(summary.totalPeople).toBe(4);
    expect(summary.totalSongs).toBe(3);
    expect(summary.songs.map((s) => [s.label, s.count])).toEqual([
      ['Fairytale of New York', 2],
      ['Last Christmas', 1],
    ]);
    expect(summary.adjectives[0]).toEqual({ key: 'cantaire', label: 'cantaire', count: 2 });
  });

  it('funciona sense inscripcions', () => {
    expect(summarize([])).toEqual({ totalRegistrations: 0, totalPeople: 0, totalSongs: 0, songs: [], adjectives: [] });
  });

  it('el text de cerca inclou nom, mail, cançons i adjectius', () => {
    const text = searchText(makeRegistration());
    expect(text.includes('marta puig')).toBe(true);
    expect(text.includes('marta@exemple.cat')).toBe(true);
    expect(text.includes('fairytale of new york')).toBe(true);
    expect(text.includes('cantaire')).toBe(true);
  });
});
