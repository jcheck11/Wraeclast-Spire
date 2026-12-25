import React from 'react';

interface Props {
  children: React.ReactNode;
}

interface State {
  error: Error | null;
}

export class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('App crashed:', error, info);
  }

  render() {
    if (this.state.error) {
      return (
        <div style={{
          height: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#0a0a0f',
          color: '#e0e0e8',
          fontFamily: 'monospace',
          padding: 24,
        }}>
          <div style={{ maxWidth: 640 }}>
            <h1 style={{ color: '#d64545' }}>Something went wrong</h1>
            <p style={{ opacity: 0.8 }}>The app hit an unexpected error:</p>
            <pre style={{
              background: '#15151d',
              border: '1px solid #2a2a3a',
              borderRadius: 8,
              padding: 16,
              overflow: 'auto',
              fontSize: 12,
              color: '#d64545',
              whiteSpace: 'pre-wrap',
            }}>
              {this.state.error.message}
              {'\n\n'}
              {this.state.error.stack}
            </pre>
            <button
              onClick={() => {
                try {
                  localStorage.removeItem('wraeclast_spire_run_v1');
                } catch { /* ignore */ }
                window.location.reload();
              }}
              style={{
                marginTop: 16,
                padding: '10px 20px',
                background: '#c99a3b',
                color: '#000',
                border: 'none',
                borderRadius: 4,
                cursor: 'pointer',
                fontWeight: 'bold',
              }}
            >
              Clear save & reload
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
