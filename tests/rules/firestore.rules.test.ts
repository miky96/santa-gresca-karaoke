// Tests de les Security Rules contra l'emulador de Firestore.
// Executa'ls amb: npm run test:rules  (cal Java instal·lat per a l'emulador)
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  serverTimestamp,
  setDoc,
  updateDoc,
  type Firestore,
} from 'firebase/firestore';
import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest';

const ADMIN_UID = 'noel';
let env: RulesTestEnvironment;

beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-santa-gresca',
    firestore: { rules: readFileSync('firestore.rules', 'utf8'), host: '127.0.0.1', port: 8080 },
  });
});

afterAll(async () => {
  await env.cleanup();
});

beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore() as unknown as Firestore;
    await setDoc(doc(db, 'admins', ADMIN_UID), { email: 'noel@polnord.cat' });
    await setDoc(doc(db, 'registrations', 'existing'), {
      name: 'Marta',
      email: 'marta@exemple.cat',
      people: 2,
      songs: [{ title: 'Last Christmas', youtubeUrl: '' }],
      adjectives: ['ressacosa', 'cantaire', 'puntual'],
      createdAt: new Date(),
    });
  });
});

const anon = () => env.unauthenticatedContext().firestore() as unknown as Firestore;
const user = (uid: string) => env.authenticatedContext(uid).firestore() as unknown as Firestore;
const admin = () => user(ADMIN_UID);

function registration(overrides: Record<string, unknown> = {}) {
  return {
    name: 'Rudolf Nas-Vermell',
    email: 'rudolf@polnord.cat',
    people: 3,
    songs: [
      { title: 'Fairytale of New York', youtubeUrl: 'https://www.youtube.com/watch?v=j9jbdgZidu8' },
      { title: 'Last Christmas', youtubeUrl: '' },
    ],
    adjectives: ['vermell', 'despistat', 'entranyable'],
    createdAt: serverTimestamp(),
    ...overrides,
  };
}

describe('registrations', () => {
  it('qualsevol pot crear una inscripció vàlida', async () => {
    await assertSucceeds(addDoc(collection(anon(), 'registrations'), registration()));
  });

  it('els adjectius són opcionals (de 0 a 3)', async () => {
    await assertSucceeds(addDoc(collection(anon(), 'registrations'), registration({ adjectives: [] })));
    await assertSucceeds(addDoc(collection(anon(), 'registrations'), registration({ adjectives: ['cantaire'] })));
  });

  it('accepta de 1 a 3 cançons, amb o sense link', async () => {
    const song = { title: 'Feliz Navidad', youtubeUrl: '' };
    await assertSucceeds(addDoc(collection(anon(), 'registrations'), registration({ songs: [song] })));
    await assertSucceeds(addDoc(collection(anon(), 'registrations'), registration({ songs: [song, song, song] })));
  });

  it.each([
    ['nom massa curt', { name: 'R' }],
    ['mail invàlid', { email: 'no-es-un-mail' }],
    ['0 persones', { people: 0 }],
    ['7 persones', { people: 7 }],
    ['persones decimals', { people: 2.5 }],
    ['persones com a text', { people: '3' }],
    ['cap cançó', { songs: [] }],
    ['4 cançons', { songs: Array.from({ length: 4 }, () => ({ title: 'X', youtubeUrl: '' })) }],
    ['cançó sense títol', { songs: [{ title: '', youtubeUrl: '' }] }],
    ['cançó com a text', { songs: ['Last Christmas'] }],
    ['cançó amb camps extra', { songs: [{ title: 'X', youtubeUrl: '', extra: 1 }] }],
    ['link que no és de YouTube', { songs: [{ title: 'X', youtubeUrl: 'https://evil.example/watch?v=j9jbdgZidu8' }] }],
    ['link de YouTube sense normalitzar', { songs: [{ title: 'X', youtubeUrl: 'https://youtu.be/j9jbdgZidu8' }] }],
    ['link javascript:', { songs: [{ title: 'X', youtubeUrl: 'javascript:alert(1)' }] }],
    ['4 adjectius', { adjectives: ['un', 'dos', 'tres', 'quatre'] }],
    ['adjectius que no són una llista', { adjectives: 'cantaire' }],
    ['adjectiu massa curt', { adjectives: ['ok', 'x'] }],
    ['adjectiu massa llarg', { adjectives: ['ok', 'ok', 'a'.repeat(31)] }],
    ['data posada pel client', { createdAt: new Date('2020-01-01') }],
    ['camps extra', { admin: true }],
  ])('rebutja: %s', async (_label, overrides) => {
    await assertFails(addDoc(collection(anon(), 'registrations'), registration(overrides)));
  });

  it('rebutja inscripcions sense algun camp obligatori', async () => {
    const withoutEmail: Record<string, unknown> = registration();
    delete withoutEmail.email;
    await assertFails(addDoc(collection(anon(), 'registrations'), withoutEmail));
  });

  it('només l’admin pot llegir-les', async () => {
    await assertFails(getDocs(collection(anon(), 'registrations')));
    await assertFails(getDocs(collection(user('elf-curios'), 'registrations')));
    await assertSucceeds(getDocs(collection(admin(), 'registrations')));
  });

  it('ningú no les pot modificar; només l’admin les pot esborrar', async () => {
    await assertFails(updateDoc(doc(admin(), 'registrations', 'existing'), { people: 5 }));
    await assertFails(deleteDoc(doc(anon(), 'registrations', 'existing')));
    await assertSucceeds(deleteDoc(doc(admin(), 'registrations', 'existing')));
  });
});

describe('admins', () => {
  it('cadascú només pot llegir el seu propi document', async () => {
    await assertSucceeds(getDoc(doc(admin(), 'admins', ADMIN_UID)));
    await assertSucceeds(getDoc(doc(user('elf-curios'), 'admins', 'elf-curios')));
    await assertFails(getDoc(doc(user('elf-curios'), 'admins', ADMIN_UID)));
    await assertFails(getDoc(doc(anon(), 'admins', ADMIN_UID)));
  });

  it('ningú no es pot fer admin des del client', async () => {
    await assertFails(setDoc(doc(user('elf-curios'), 'admins', 'elf-curios'), { email: 'elf@polnord.cat' }));
    await assertFails(setDoc(doc(admin(), 'admins', 'elf-curios'), { email: 'elf@polnord.cat' }));
  });
});
