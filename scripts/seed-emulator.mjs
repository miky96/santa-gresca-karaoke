// Omple els emuladors amb un admin i unes quantes inscripcions d'exemple per provar en local.
// Ús (amb `npm run emulators` engegat en una altra terminal):  npm run seed
// Només parla amb els emuladors locals: no toca mai el projecte real.

const PROJECT_ID = 'demo-santa-gresca';
const AUTH = 'http://127.0.0.1:9099';
const FIRESTORE = `http://127.0.0.1:8080/v1/projects/${PROJECT_ID}/databases/(default)/documents`;
const ADMIN = { email: 'noel@santagresca.cat', password: 'ressaca123' };
const YT = (id) => `https://www.youtube.com/watch?v=${id}`;

const SAMPLE_REGISTRATIONS = [
  {
    name: 'Marta Puig Soler',
    email: 'marta.puig@exemple.cat',
    people: 3,
    songs: [
      { title: 'Fairytale of New York', youtubeUrl: YT('j9jbdgZidu8') },
      { title: 'Last Christmas', youtubeUrl: YT('exemple0001') },
    ],
    adjectives: ['ressacosa', 'cantaire', 'puntual'],
  },
  {
    name: 'Jordi Casals',
    email: 'jcasals@exemple.cat',
    people: 1,
    songs: [{ title: 'All I Want for Christmas Is You', youtubeUrl: YT('exemple0002') }],
    adjectives: ['desafinat', 'valent', 'insistent'],
  },
  {
    name: 'Colla del Taller',
    email: 'taller@exemple.cat',
    people: 7,
    songs: [
      { title: 'fairytale of new york', youtubeUrl: YT('j9jbdgZidu8') },
      { title: 'Feliz Navidad', youtubeUrl: YT('exemple0003') },
      { title: 'Corren', youtubeUrl: YT('exemple0004') },
    ],
    adjectives: ['sorollosos', 'cantaires', 'entranyables'],
  },
];

// "Bearer owner" fa que l'emulador de Firestore se salti les Security Rules.
const ownerHeaders = { 'Content-Type': 'application/json', Authorization: 'Bearer owner' };

async function request(url, init) {
  const res = await fetch(url, init);
  if (!res.ok) throw new Error(`${init.method} ${url} → ${res.status} ${await res.text()}`);
  return res.json();
}

async function createAdmin() {
  const signUp = `${AUTH}/identitytoolkit.googleapis.com/v1/accounts:signUp?key=fake-api-key`;
  const signIn = `${AUTH}/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=fake-api-key`;
  const body = JSON.stringify({ ...ADMIN, returnSecureToken: true });
  try {
    return (await request(signUp, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body })).localId;
  } catch {
    // Ja existia: recuperem el seu uid.
    return (await request(signIn, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body })).localId;
  }
}

const str = (v) => ({ stringValue: v });
const toFields = (r, i) => ({
  name: str(r.name),
  email: str(r.email),
  people: { integerValue: String(r.people) },
  songs: {
    arrayValue: {
      values: r.songs.map((s) => ({ mapValue: { fields: { title: str(s.title), youtubeUrl: str(s.youtubeUrl) } } })),
    },
  },
  adjectives: { arrayValue: { values: r.adjectives.map(str) } },
  createdAt: { timestampValue: new Date(Date.now() - i * 3_600_000).toISOString() },
});

async function main() {
  const uid = await createAdmin();
  await request(`${FIRESTORE}/admins/${uid}`, {
    method: 'PATCH',
    headers: ownerHeaders,
    body: JSON.stringify({ fields: { email: str(ADMIN.email) } }),
  });

  const existing = await request(`${FIRESTORE}/registrations`, { method: 'GET', headers: ownerHeaders });
  if (existing.documents?.length) {
    console.log(`Ja hi ha ${existing.documents.length} inscripcions: no n'afegeixo més.`);
  } else {
    for (const [i, r] of SAMPLE_REGISTRATIONS.entries()) {
      await request(`${FIRESTORE}/registrations`, {
        method: 'POST',
        headers: ownerHeaders,
        body: JSON.stringify({ fields: toFields(r, i) }),
      });
    }
    console.log(`Afegides ${SAMPLE_REGISTRATIONS.length} inscripcions d'exemple.`);
  }

  console.log(`Admin llest: ${ADMIN.email} / ${ADMIN.password}`);
}

main().catch((err) => {
  console.error("No s'ha pogut omplir l'emulador. Està engegat? (npm run emulators)");
  console.error(err.message);
  process.exit(1);
});
