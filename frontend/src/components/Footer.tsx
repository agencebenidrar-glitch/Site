import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer style={{
      background: '#1f2937', color: '#9ca3af',
      padding: '24px', marginTop: '40px',
    }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
        <div style={{ fontSize: '13px' }}>
          © {new Date().getFullYear()} <span style={{ color: '#fff', fontWeight: '600' }}>BENI DRAR SARL</span> — SIRET 444 406 797 00019
        </div>
        <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
          {[
            { to: '/mentions-legales', label: 'Mentions légales' },
            { to: '/politique-confidentialite', label: 'Confidentialité' },
            { to: '/cgv', label: 'CGV' },
          ].map(link => (
            <Link key={link.to} to={link.to}
              style={{ color: '#9ca3af', textDecoration: 'none', fontSize: '12px', transition: 'color 0.2s' }}
              onMouseEnter={e => (e.currentTarget.style.color = '#fff')}
              onMouseLeave={e => (e.currentTarget.style.color = '#9ca3af')}>
              {link.label}
            </Link>
          ))}
        </div>
      </div>
    </footer>
  );
}