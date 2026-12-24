import React from 'react';

/** Affiche un message propre au lieu d'une page blanche en cas d'erreur. */
export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(error) {
    return { error };
  }
  componentDidCatch(error) {
    console.error('InviteMe:', error);
  }
  render() {
    if (this.state.error) {
      if (this.props.fallback !== undefined) return this.props.fallback;
      return (
        <main style={{ minHeight: '60vh', display: 'grid', placeItems: 'center', padding: '2rem', fontFamily: 'Georgia, serif', textAlign: 'center' }}>
          <div>
            <h1 style={{ fontSize: '1.6rem' }}>Oups — un souci d’affichage</h1>
            <p style={{ marginTop: '0.75rem', color: '#57503f' }}>
              La page n’a pas pu se charger complètement. Rechargez-la ; si le problème continue,
              essayez un autre navigateur ou videz le cache.
            </p>
            <button
              onClick={() => window.location.reload()}
              style={{ marginTop: '1.25rem', borderRadius: '999px', background: '#e4572e', color: '#fff', padding: '0.8rem 1.6rem', fontWeight: 700, border: 0, cursor: 'pointer' }}
            >
              Recharger la page
            </button>
          </div>
        </main>
      );
    }
    return this.props.children;
  }
}
