import { initializeApp } from 'firebase/app';
import {
  connectAuthEmulator,
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  type Auth,
} from 'firebase/auth';
import {
  addDoc,
  collection,
  connectFirestoreEmulator,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  getFirestore,
  orderBy,
  query,
  serverTimestamp,
  type Firestore,
  type Timestamp,
} from 'firebase/firestore';
import type { NewRegistration, Registration } from '../domain/registration';
import type { SongChoice } from '../domain/song';
import type { AdminSession, AuthService, RegistrationRepository, Services } from '../ports';

const REGISTRATIONS = 'registrations';
const ADMINS = 'admins';

function toSongs(value: unknown): SongChoice[] {
  if (!Array.isArray(value)) return [];
  return value.map((v: { title?: unknown; youtubeUrl?: unknown }) => ({
    title: String(v?.title ?? ''),
    youtubeUrl: String(v?.youtubeUrl ?? ''),
  }));
}

class FirestoreRegistrationRepository implements RegistrationRepository {
  constructor(private readonly db: Firestore) {}

  async create(registration: NewRegistration): Promise<void> {
    await addDoc(collection(this.db, REGISTRATIONS), { ...registration, createdAt: serverTimestamp() });
  }

  async listAll(): Promise<Registration[]> {
    const snap = await getDocs(query(collection(this.db, REGISTRATIONS), orderBy('createdAt', 'desc')));
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        name: String(data.name ?? ''),
        email: String(data.email ?? ''),
        people: Number(data.people ?? 0),
        songs: toSongs(data.songs),
        adjectives: Array.isArray(data.adjectives) ? data.adjectives.map(String) : [],
        createdAt: (data.createdAt as Timestamp | null | undefined)?.toDate() ?? null,
      };
    });
  }

  async remove(id: string): Promise<void> {
    await deleteDoc(doc(this.db, REGISTRATIONS, id));
  }
}

class FirebaseAuthService implements AuthService {
  constructor(
    private readonly auth: Auth,
    private readonly db: Firestore,
  ) {}

  onSessionChange(listener: (session: AdminSession | null) => void): () => void {
    return onAuthStateChanged(this.auth, async (user) => {
      if (!user) {
        listener(null);
        return;
      }
      let isAdmin = false;
      try {
        isAdmin = (await getDoc(doc(this.db, ADMINS, user.uid))).exists();
      } catch {
        isAdmin = false;
      }
      listener({ uid: user.uid, email: user.email, isAdmin });
    });
  }

  async signIn(email: string, password: string): Promise<void> {
    await signInWithEmailAndPassword(this.auth, email, password);
  }

  async signOut(): Promise<void> {
    await signOut(this.auth);
  }
}

export function createFirebaseServices(): Services {
  const env = import.meta.env;
  const app = initializeApp({
    apiKey: env.VITE_FIREBASE_API_KEY,
    authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: env.VITE_FIREBASE_PROJECT_ID,
    appId: env.VITE_FIREBASE_APP_ID,
  });
  const db = getFirestore(app);
  const auth = getAuth(app);

  if (env.VITE_USE_EMULATORS === 'true') {
    connectFirestoreEmulator(db, '127.0.0.1', 8080);
    connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
  }

  return {
    registrations: new FirestoreRegistrationRepository(db),
    auth: new FirebaseAuthService(auth, db),
  };
}
