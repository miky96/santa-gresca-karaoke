import { Navigate, Outlet, useNavigate } from 'react-router';
import { useServices, useSession } from '../../app/services';
import './admin.css';

/** Protegeix les rutes d'admin: cal sessió i que l'usuari sigui a la col·lecció `admins`. */
export function AdminLayout() {
  const session = useSession();
  const { auth } = useServices();
  const navigate = useNavigate();

  if (session === undefined) {
    return (
      <div className="ad-page ad-center">
        <p role="status">Buscant les claus del despatx…</p>
      </div>
    );
  }
  if (session === null) return <Navigate to="/admin/login" replace />;

  async function logout() {
    await auth.signOut();
    navigate('/admin/login', { replace: true });
  }

  if (!session.isAdmin) {
    return (
      <div className="ad-page ad-center">
        <div className="ad-card">
          <h1 className="ad-h2">Aquest compte no és admin</h1>
          <p className="ad-muted">{session.email} no té permís per veure el despatx.</p>
          <button type="button" className="ad-btn ad-btn--red" onClick={logout}>
            Sortir
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="ad-page">
      <header className="ad-header">
        <div className="ad-brand">
          <img src="/logo.png" alt="" width={44} height={44} />
          <span className="ad-brand-name">La Santa Gresca</span>
          <span className="ad-badge">ADMIN</span>
        </div>
        <div className="ad-user">
          <span>{session.email}</span>
          <button type="button" className="ad-link" onClick={logout}>
            Sortir
          </button>
        </div>
      </header>
      <main className="ad-main">
        <Outlet />
      </main>
    </div>
  );
}
