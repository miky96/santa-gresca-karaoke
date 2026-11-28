import type { Registration } from '../domain/registration';

export function makeRegistration(overrides: Partial<Registration> = {}): Registration {
  return {
    id: 'r1',
    name: 'Marta Puig',
    email: 'marta@exemple.cat',
    people: 3,
    songs: [
      { title: 'Fairytale of New York', youtubeUrl: 'https://www.youtube.com/watch?v=j9jbdgZidu8' },
      { title: 'Last Christmas', youtubeUrl: '' },
    ],
    adjectives: ['ressacosa', 'cantaire', 'puntual'],
    createdAt: new Date(2026, 11, 20, 22, 14),
    ...overrides,
  };
}
