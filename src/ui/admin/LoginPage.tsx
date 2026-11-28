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
    <div className="ad-page ad-center">
      <div className="ad-login">
        <img className="ad-login-logo" src="/logo.png" alt="Logo de Santa Gresca Karaoke" width={120} height={120} />
        <div className="ad-login-head">
          <h1 className="ad-login-title">El despatx de coses serioses</h1>
          <p className="ad-muted">Aqui només poden entrar persones autoritzades.</p>
        </div>
        <form className="ad-card ad-login-form" onSubmit={onSubmit}>
          <div className="ad-field">
            <label htmlFor="ad-email">Mail</label>
            <input
              id="ad-email"
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="ad-field">
            <label htmlFor="ad-pass">Contrasenya</label>
            <input
              id="ad-pass"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          {error && (
            <p className="ad-alert" role="alert">
              {error}
            </p>
          )}
          {session && !session.isAdmin && (
            <p className="ad-alert" role="alert">
              Aquest compte no té permís d'admin.
            </p>
          )}
          <button type="submit" className="ad-btn ad-btn--red ad-btn--big" disabled={busy}>
            {busy ? 'Entrant…' : 'Entrar'}
          </button>
        </form>
      </div>
    </div>
  );
}
