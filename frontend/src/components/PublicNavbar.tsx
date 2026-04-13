import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function PublicNavbar() {
  const { isAuthenticated, user } = useAuth();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const links = [
    { to: '/', label: 'Accueil' },
    { to: '/voyages', label: 'Nos voyages' },
    { to: '/tarifs', label: 'Tarifs' },
    { to: '/suivi', label: 'Suivi colis' },
    { to: '/faq', label: 'FAQ' },
    { to: '/contact', label: 'Contact' },
    { to: '/voyages-personnes', label: 'Voyages' },
  ];

  const getDashboard = () => {
    if (user?.role === 'admin') return '/admin';
    if (user?.role === 'driver') return '/driver';
    return '/client';
  };

  return (
    <nav style={{ background: '#fff', borderBottom: '1px solid #e5e7eb', position: 'sticky', top: 0, zIndex: 100 }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '64px' }}>

        {/* Logo */}
        <Link to="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ width: '36px', height: '36px', background: '#16a34a', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px' }}>✈</div>
          <div>
            <div style={{ fontSize: '15px', fontWeight: '700', color: '#111827', lineHeight: '1.2' }}>Beni Drar</div>
            <div style={{ fontSize: '11px', color: '#9ca3af', lineHeight: '1.2' }}>Transport France ↔ Maroc</div>
          </div>
        </Link>

        {/* Links desktop */}
        <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }} className="desktop-nav">
          {links.map(link => (
            <Link key={link.to} to={link.to}
              style={{ padding: '6px 12px', borderRadius: '8px', fontSize: '13px', fontWeight: '500', textDecoration: 'none', color: location.pathname === link.to ? '#16a34a' : '#6b7280', background: location.pathname === link.to ? '#f0fdf4' : 'transparent', transition: 'all 0.15s' }}>
              {link.label}
            </Link>
          ))}
        </div>

        {/* CTA */}
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          {isAuthenticated ? (
            <Link to={getDashboard()}
              style={{ padding: '8px 16px', background: '#16a34a', color: '#fff', borderRadius: '10px', fontSize: '13px', fontWeight: '600', textDecoration: 'none' }}>
              Mon espace →
            </Link>
          ) : (
            <>
              <Link to="/login"
                style={{ padding: '8px 14px', background: '#fff', color: '#16a34a', border: '1.5px solid #16a34a', borderRadius: '10px', fontSize: '13px', fontWeight: '600', textDecoration: 'none' }}>
                Connexion
              </Link>









              <div style={{ position: 'relative' }} onMouseEnter={() => setMenuOpen(true)} onMouseLeave={() => setMenuOpen(false)}>
                <button style={{ padding: '8px 16px', background: '#16a34a', color: '#fff', borderRadius: '10px', fontSize: '13px', fontWeight: '600', border: 'none', cursor: 'pointer' }}>
                  Réserver ▾
                </button>
                {menuOpen && (
                  <div style={{ position: 'absolute', top: '100%', right: 0, background: '#fff', borderRadius: '12px', border: '1px solid #e5e7eb', padding: '8px', minWidth: '220px', zIndex: 100, boxShadow: '0 4px 20px rgba(0,0,0,0.1)', marginTop: '4px' }}>
                    <Link to="/register" onClick={() => setMenuOpen(false)}
                      style={{ display: 'block', padding: '10px 14px', borderRadius: '8px', textDecoration: 'none', color: '#111827', fontSize: '13px', fontWeight: '500' }}
                      onMouseEnter={e => (e.currentTarget.style.background = '#f9fafb')}
                      onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
                      <div style={{ fontWeight: '600', color: '#111827' }}>Avec un compte</div>
                      <div style={{ fontSize: '11px', color: '#9ca3af', marginTop: '2px' }}>Paiement en ligne, suivi complet</div>
                    </Link>
                    <Link to="/reserver" onClick={() => setMenuOpen(false)}
                      style={{ display: 'block', padding: '10px 14px', borderRadius: '8px', textDecoration: 'none', color: '#111827', fontSize: '13px', fontWeight: '500' }}
                      onMouseEnter={e => (e.currentTarget.style.background = '#f9fafb')}
                      onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
                      <div style={{ fontWeight: '600', color: '#111827' }}>Sans compte</div>
                      <div style={{ fontSize: '11px', color: '#9ca3af', marginTop: '2px' }}>Paiement en agence</div>
                    </Link>
                  </div>
                )}
              </div>









              






            </>
          )}
        </div>
      </div>
    </nav>
  );
}