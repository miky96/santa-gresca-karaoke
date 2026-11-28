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
      <div className="sga-page sga-center">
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
      <div className="sga-page sga-center">
        <div className="sga-card">
          <h1 className="sga-h2">Aquest compte no és admin</h1>
          <p className="sga-muted">{session.email} no té permís per veure el despatx.</p>
          <button type="button" className="sga-btn sga-btn--red" onClick={logout}>
            Sortir
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="sga-page">
      <header className="sga-header">
        <div className="sga-brand">
          <img src="/logo.png" alt="" width={44} height={44} />
          <span className="sga-brand-name">La Santa Gresca</span>
          <span className="sga-badge">ADMIN</span>
        </div>
        <div className="sga-user">
          <span>{session.email}</span>
          <button type="button" className="sga-link" onClick={logout}>
            Sortir
          </button>
        </div>
      </header>
      <main className="sga-main">
        <Outlet />
      </main>
    </div>
  );
}
