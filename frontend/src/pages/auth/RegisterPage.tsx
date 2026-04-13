import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { register } from '../../api/auth';
import { useAuth } from '../../context/AuthContext';

export default function RegisterPage() {
  const navigate = useNavigate();
  const { loginUser } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [cgvAccepted, setCgvAccepted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await register(form);
      loginUser(res.user, res.access_token);
      navigate('/client');
    } catch (err: any) {
      setError(err.response?.data?.message || "Erreur lors de l'inscription");
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    width: '100%', padding: '11px 14px',
    border: '1.5px solid #e5e7eb', borderRadius: '10px',
    fontSize: '14px', outline: 'none',
    transition: 'border-color 0.2s',
    boxSizing: 'border-box' as const,
  };

  const labelStyle = {
    display: 'block', fontSize: '13px',
    fontWeight: '500', color: '#374151', marginBottom: '6px',
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 50%, #f0fdf4 100%)',
      display: 'flex', alignItems: 'center',
      justifyContent: 'center', padding: '1rem',
    }}>
      <div style={{ width: '100%', maxWidth: '420px' }}>

        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{
            width: '64px', height: '64px', background: '#16a34a',
            borderRadius: '18px', display: 'inline-flex',
            alignItems: 'center', justifyContent: 'center',
            fontSize: '28px', marginBottom: '1rem',
            boxShadow: '0 8px 24px rgba(22,163,74,0.25)',
          }}>✈</div>
          <h1 style={{ fontSize: '22px', fontWeight: '600', color: '#111827', margin: '0 0 4px' }}>
            Beni Drar Transport
          </h1>
          <p style={{ color: '#6b7280', fontSize: '14px', margin: 0 }}>
            France — Maroc, porte à porte
          </p>
        </div>

        <div style={{
          background: '#fff', borderRadius: '20px',
          padding: '2rem', boxShadow: '0 4px 32px rgba(0,0,0,0.08)',
          border: '0.5px solid #e5e7eb',
        }}>
          <h2 style={{ fontSize: '18px', fontWeight: '600', color: '#111827', margin: '0 0 6px' }}>
            Créer un compte
          </h2>
          <p style={{ color: '#9ca3af', fontSize: '13px', margin: '0 0 1.5rem' }}>
            Rejoignez Beni Drar Transport
          </p>

          {error && (
            <div style={{
              background: '#fef2f2', border: '0.5px solid #fecaca',
              color: '#b91c1c', borderRadius: '10px',
              padding: '10px 14px', fontSize: '13px', marginBottom: '1rem',
              display: 'flex', alignItems: 'center', gap: '8px',
            }}>
              <span>⚠</span> {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: '1rem' }}>
              <label style={labelStyle}>Nom complet</label>
              <input
                type="text" required value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
                placeholder="Mohammed Dupont"
                style={inputStyle}
                onFocus={e => e.target.style.borderColor = '#16a34a'}
                onBlur={e => e.target.style.borderColor = '#e5e7eb'}
              />
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <label style={labelStyle}>Email</label>
              <input
                type="email" required value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
                placeholder="vous@exemple.com"
                style={inputStyle}
                onFocus={e => e.target.style.borderColor = '#16a34a'}
                onBlur={e => e.target.style.borderColor = '#e5e7eb'}
              />
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <label style={labelStyle}>Téléphone</label>
              <input
                type="tel" value={form.phone}
                onChange={e => setForm({ ...form, phone: e.target.value })}
                placeholder="06 12 34 56 78"
                style={inputStyle}
                onFocus={e => e.target.style.borderColor = '#16a34a'}
                onBlur={e => e.target.style.borderColor = '#e5e7eb'}
              />
            </div>

            <div style={{ marginBottom: '1.5rem' }}>
              <label style={labelStyle}>Mot de passe</label>
              <input
                type="password" required minLength={6}
                value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
                placeholder="6 caractères minimum"
                style={inputStyle}
                onFocus={e => e.target.style.borderColor = '#16a34a'}
                onBlur={e => e.target.style.borderColor = '#e5e7eb'}
              />
            </div>






            <div style={{ marginBottom: '1rem', display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
              <input
                type="checkbox"
                id="cgv"
                required
                checked={cgvAccepted}
                onChange={e => setCgvAccepted(e.target.checked)}
                style={{ marginTop: '2px', flexShrink: 0, width: '16px', height: '16px', cursor: 'pointer' }}
              />
              <label htmlFor="cgv" style={{ fontSize: '12px', color: '#6b7280', lineHeight: '1.5', cursor: 'pointer' }}>
                J'accepte les{' '}
                <a href="/cgv" target="_blank" style={{ color: '#16a34a', textDecoration: 'none', fontWeight: '500' }}>
                  Conditions Générales de Vente
                </a>
                {' '}et la{' '}
                <a href="/politique-confidentialite" target="_blank" style={{ color: '#16a34a', textDecoration: 'none', fontWeight: '500' }}>
                  Politique de confidentialité
                </a>
                {' '}de BENI DRAR SARL *
              </label>
            </div>










            <button
              type="submit"
              disabled={loading}
              style={{
                width: '100%', padding: '12px',
                background: loading ? '#86efac' : '#16a34a',
                color: '#fff', border: 'none',
                borderRadius: '10px', fontSize: '14px',
                fontWeight: '600', cursor: loading ? 'not-allowed' : 'pointer',
                transition: 'background 0.2s',
                display: 'flex', alignItems: 'center',
                justifyContent: 'center', gap: '8px',
              }}
              onMouseEnter={e => { if (!loading) (e.target as HTMLButtonElement).style.background = '#15803d' }}
              onMouseLeave={e => { if (!loading) (e.target as HTMLButtonElement).style.background = '#16a34a' }}
            >
              {loading ? (
                <>
                  <span style={{ display: 'inline-block', width: '14px', height: '14px', border: '2px solid rgba(255,255,255,0.4)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
                  Création...
                </>
              ) : 'Créer mon compte →'}
            </button>
          </form>

          <div style={{ textAlign: 'center', marginTop: '1.25rem' }}>
            <span style={{ fontSize: '13px', color: '#9ca3af' }}>Déjà un compte ? </span>
            <Link to="/login" style={{ fontSize: '13px', color: '#16a34a', fontWeight: '500', textDecoration: 'none' }}>
              Se connecter
            </Link>
          </div>
        </div>

        <p style={{ textAlign: 'center', fontSize: '12px', color: '#9ca3af', marginTop: '1.5rem' }}>
          Transport sécurisé France ↔ Maroc
        </p>
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}