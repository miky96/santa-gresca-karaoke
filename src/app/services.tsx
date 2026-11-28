import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { AdminSession, Services } from '../ports';

const ServicesContext = createContext<Services | null>(null);

export function ServicesProvider({ services, children }: { services: Services; children: ReactNode }) {
  return <ServicesContext.Provider value={services}>{children}</ServicesContext.Provider>;
}

export function useServices(): Services {
  const services = useContext(ServicesContext);
  if (!services) throw new Error('useServices s’ha de fer servir dins de <ServicesProvider>.');
  return services;
}

/** `undefined` mentre es comprova la sessió; `null` si no hi ha ningú connectat. */
export function useSession(): AdminSession | null | undefined {
  const { auth } = useServices();
  const [session, setSession] = useState<AdminSession | null | undefined>(undefined);
  useEffect(() => auth.onSessionChange(setSession), [auth]);
  return session;
}
