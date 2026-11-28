import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { useServices, useSession } from '../../app/services';
import './admin.css';

export function LoginPage() {
  const { auth } = useServices();
  const session = useSession();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (session?.isAdmin) navigate('/admin', { replace: true });
  }, [session, navigate]);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await auth.signIn(email.trim(), password);
    } catch {
      setError("Mail o contrasenya incorrectes. Potser l'has apuntat en un tovalló d'ahir?");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="sga-page sga-center">
      <div className="sga-login">
        <img className="sga-login-logo" src="/logo.png" alt="Logo de Santa Gresca Karaoke" width={120} height={120} />
        <div className="sga-login-head">
          <h1 className="sga-login-title">El despatx de coses serioses</h1>
          <p className="sga-muted">Aqui només poden entrar persones autoritzades.</p>
        </div>
        <form className="sga-card sga-login-form" onSubmit={onSubmit}>
          <div className="sga-field">
            <label htmlFor="sga-email">Mail</label>
            <input
              id="sga-email"
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="sga-field">
            <label htmlFor="sga-pass">Contrasenya</label>
            <input
              id="sga-pass"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          {error && (
            <p className="sga-alert" role="alert">
              {error}
            </p>
          )}
          {session && !session.isAdmin && (
            <p className="sga-alert" role="alert">
              Aquest compte no té permís d'admin.
            </p>
          )}
          <button type="submit" className="sga-btn sga-btn--red sga-btn--big" disabled={busy}>
            {busy ? 'Entrant…' : 'Entrar'}
          </button>
        </form>
      </div>
    </div>
  );
}
