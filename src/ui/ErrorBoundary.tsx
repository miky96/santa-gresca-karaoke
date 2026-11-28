import { Component, type ErrorInfo, type ReactNode } from 'react';

interface State {
  error: Error | null;
}

/**
 * Si alguna pantalla peta en renderitzar, React desmunta tota l'app i només
 * queda el fons negre. Això ho substitueix per un missatge amb l'error, que
 * també surt a la consola del navegador.
 */
export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('[Santa Gresca] Error de renderitzat:', error, info.componentStack);
  }

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;
    return (
      <div
        role="alert"
        style={{
          minHeight: '100vh',
          padding: '48px 24px',
          boxSizing: 'border-box',
          background: '#0f0d0e',
          color: '#f4efe9',
          fontFamily: 'system-ui, sans-serif',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 16,
          textAlign: 'center',
        }}
      >
        <h1 style={{ margin: 0, fontSize: 28 }}>Alguna cosa ha petat</h1>
        <p style={{ margin: 0, color: '#b8b0b2' }}>Torna-ho a provar. Si continua passant, envia aquest missatge a l'organització:</p>
        <pre
          style={{
            margin: 0,
            maxWidth: 720,
            whiteSpace: 'pre-wrap',
            wordBreak: 'break-word',
            border: '2px solid #e8281e',
            padding: '12px 16px',
            fontSize: 14,
          }}
        >
          {error.name}: {error.message}
        </pre>
        <button
          type="button"
          onClick={() => window.location.reload()}
          style={{
            height: 48,
            padding: '0 24px',
            background: '#e8281e',
            color: '#0f0d0e',
            border: 'none',
            fontWeight: 800,
            fontSize: 16,
            cursor: 'pointer',
          }}
        >
          Recarrega
        </button>
      </div>
    );
  }
}
