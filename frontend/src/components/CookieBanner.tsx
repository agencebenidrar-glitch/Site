import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

export default function CookieBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem('cookie_consent');
    if (!consent) setVisible(true);
  }, []);

  const accept = () => {
    localStorage.setItem('cookie_consent', 'accepted');
    localStorage.setItem('cookie_consent_date', new Date().toISOString());
    setVisible(false);
  };

  const refuse = () => {
    localStorage.setItem('cookie_consent', 'refused');
    localStorage.setItem('cookie_consent_date', new Date().toISOString());
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div style={{
      position: 'fixed', bottom: 0, left: 0, right: 0,
      background: '#1f2937', color: '#fff',
      padding: '16px 24px', zIndex: 9999,
      display: 'flex', alignItems: 'center',
      justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px',
      boxShadow: '0 -4px 20px rgba(0,0,0,0.2)',
    }}>
      <div style={{ flex: 1, minWidth: '280px' }}>
        <div style={{ fontSize: '14px', fontWeight: '600', marginBottom: '4px' }}>
          🍪 Nous utilisons des cookies
        </div>
        <div style={{ fontSize: '12px', color: '#9ca3af', lineHeight: '1.5' }}>
          Nous utilisons des cookies essentiels pour le fonctionnement du site et des cookies de paiement via Stripe.{' '}
          <Link to="/politique-confidentialite" style={{ color: '#4ade80', textDecoration: 'none' }}>
            En savoir plus
          </Link>
        </div>
      </div>
      <div style={{ display: 'flex', gap: '8px' }}>
        <button onClick={refuse}
          style={{ padding: '8px 16px', background: 'transparent', border: '1px solid #4b5563', color: '#9ca3af', borderRadius: '8px', fontSize: '13px', cursor: 'pointer', fontWeight: '500' }}>
          Refuser
        </button>
        <button onClick={accept}
          style={{ padding: '8px 20px', background: '#16a34a', border: 'none', color: '#fff', borderRadius: '8px', fontSize: '13px', cursor: 'pointer', fontWeight: '600' }}>
          Accepter
        </button>
      </div>
    </div>
  );
}