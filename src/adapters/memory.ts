// Adaptadors en memòria: per als tests i per provar la UI sense Firebase.
import type { NewRegistration, Registration } from '../domain/registration';
import type { AdminSession, AuthService, RegistrationRepository, Services } from '../ports';

export class InMemoryRegistrationRepository implements RegistrationRepository {
  readonly items: Registration[];
  private seq = 0;

  constructor(initial: readonly Registration[] = []) {
    this.items = initial.map((r) => ({ ...r, songs: r.songs.map((x) => ({ ...x })), adjectives: [...r.adjectives] }));
  }

  async create(registration: NewRegistration): Promise<void> {
    this.items.push({ ...registration, id: `reg-new-${++this.seq}`, createdAt: new Date() });
  }

  async listAll(): Promise<Registration[]> {
    return [...this.items].sort((a, b) => (b.createdAt?.getTime() ?? 0) - (a.createdAt?.getTime() ?? 0));
  }

  async remove(id: string): Promise<void> {
    const i = this.items.findIndex((r) => r.id === id);
    if (i >= 0) this.items.splice(i, 1);
  }
}

interface MemoryAccount {
  password: string;
  isAdmin: boolean;
}

export class InMemoryAuthService implements AuthService {
  private session: AdminSession | null = null;
  private readonly listeners = new Set<(s: AdminSession | null) => void>();
  private readonly accounts: Record<string, MemoryAccount>;

  constructor(accounts: Record<string, MemoryAccount> = {}) {
    this.accounts = accounts;
  }

  onSessionChange(listener: (s: AdminSession | null) => void): () => void {
    this.listeners.add(listener);
    listener(this.session);
    return () => {
      this.listeners.delete(listener);
    };
  }

  async signIn(email: string, password: string): Promise<void> {
    const account = this.accounts[email];
    if (!account || account.password !== password) throw new Error('auth/invalid-credential');
    this.emit({ uid: email, email, isAdmin: account.isAdmin });
  }

  async signOut(): Promise<void> {
    this.emit(null);
  }

  private emit(session: AdminSession | null): void {
    this.session = session;
    this.listeners.forEach((l) => l(session));
  }
}

export function createMemoryServices(opts: {
  registrations?: readonly Registration[];
  accounts?: Record<string, MemoryAccount>;
} = {}): Services & { registrations: InMemoryRegistrationRepository } {
  return {
    registrations: new InMemoryRegistrationRepository(opts.registrations),
    auth: new InMemoryAuthService(opts.accounts),
  };
}
