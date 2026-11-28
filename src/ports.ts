// Ports: el que l'app necessita del món exterior. La UI només depèn d'aquestes
// interfícies; Firebase (src/adapters/firebase.ts) i la versió en memòria
// (src/adapters/memory.ts, per als tests) en són implementacions.
import type { NewRegistration, Registration } from './domain/registration';

export interface RegistrationRepository {
  create(registration: NewRegistration): Promise<void>;
  /** Més recents primer. */
  listAll(): Promise<Registration[]>;
  remove(id: string): Promise<void>;
}

export interface AdminSession {
  uid: string;
  email: string | null;
  isAdmin: boolean;
}

export interface AuthService {
  /** Crida `listener` amb la sessió actual i cada cop que canvia. Retorna la funció per desubscriure's. */
  onSessionChange(listener: (session: AdminSession | null) => void): () => void;
  signIn(email: string, password: string): Promise<void>;
  signOut(): Promise<void>;
}

export interface Services {
  registrations: RegistrationRepository;
  auth: AuthService;
}
