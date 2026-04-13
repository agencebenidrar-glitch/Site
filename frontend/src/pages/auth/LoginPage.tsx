import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { login } from '../../api/auth';
import { useAuth } from '../../context/AuthContext';

export default function LoginPage() {
  const navigate = useNavigate();
  const { loginUser } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await login(form);
      loginUser(res.user, res.access_token);
      if (res.user.role === 'admin') navigate('/admin');
      else if (res.user.role === 'driver') navigate('/driver');
      else navigate('/client');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Email ou mot de passe incorrect');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 50%, #f0fdf4 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '1rem',
    }}>
      <div style={{ width: '100%', maxWidth: '420px' }}>

        {/* Logo card */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{
            width: '64px', height: '64px',
            background: '#16a34a',
            borderRadius: '18px',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '28px',
            marginBottom: '1rem',
            boxShadow: '0 8px 24px rgba(22,163,74,0.25)',
          }}>✈</div>
          <h1 style={{ fontSize: '22px', fontWeight: '600', color: '#111827', margin: '0 0 4px' }}>
            Beni Drar Transport
          </h1>
          <p style={{ color: '#6b7280', fontSize: '14px', margin: 0 }}>
            France — Maroc, porte à porte
          </p>
        </div>

        {/* Form card */}
        <div style={{
          background: '#fff',
          borderRadius: '20px',
          padding: '2rem',
          boxShadow: '0 4px 32px rgba(0,0,0,0.08)',
          border: '0.5px solid #e5e7eb',
        }}>
          <h2 style={{ fontSize: '18px', fontWeight: '600', color: '#111827', margin: '0 0 6px' }}>
            Connexion
          </h2>
          <p style={{ color: '#9ca3af', fontSize: '13px', margin: '0 0 1.5rem' }}>
            Accédez à votre espace personnel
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
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', color: '#374151', marginBottom: '6px' }}>
                Adresse email
              </label>
              <input
                type="email"
                required
                value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
                placeholder="vous@exemple.com"
                style={{
                  width: '100%', padding: '11px 14px',
                  border: '1.5px solid #e5e7eb', borderRadius: '10px',
                  fontSize: '14px', outline: 'none',
                  transition: 'border-color 0.2s',
                  boxSizing: 'border-box',
                }}
                onFocus={e => e.target.style.borderColor = '#16a34a'}
                onBlur={e => e.target.style.borderColor = '#e5e7eb'}
              />
            </div>

            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', color: '#374151', marginBottom: '6px' }}>
                Mot de passe
              </label>
              <input
                type="password"
                required
                value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
                placeholder="••••••••"
                style={{
                  width: '100%', padding: '11px 14px',
                  border: '1.5px solid #e5e7eb', borderRadius: '10px',
                  fontSize: '14px', outline: 'none',
                  transition: 'border-color 0.2s',
                  boxSizing: 'border-box',
                }}
                onFocus={e => e.target.style.borderColor = '#16a34a'}
                onBlur={e => e.target.style.borderColor = '#e5e7eb'}
              />
            </div>

            <div style={{ textAlign: 'right', marginTop: '-8px', marginBottom: '1rem' }}>
              <Link to="/forgot-password" style={{ fontSize: '12px', color: '#16a34a', textDecoration: 'none' }}>
                Mot de passe oublié ?
              </Link>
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
                transition: 'background 0.2s, transform 0.1s',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
              }}
              onMouseEnter={e => { if (!loading) (e.target as HTMLButtonElement).style.background = '#15803d' }}
              onMouseLeave={e => { if (!loading) (e.target as HTMLButtonElement).style.background = '#16a34a' }}
            >
              {loading ? (
                <>
                  <span style={{ display: 'inline-block', width: '14px', height: '14px', border: '2px solid rgba(255,255,255,0.4)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
                  Connexion...
                </>
              ) : 'Se connecter →'}
            </button>
          </form>

          <div style={{ textAlign: 'center', marginTop: '1.25rem' }}>
            <span style={{ fontSize: '13px', color: '#9ca3af' }}>Pas encore de compte ? </span>
            <Link to="/register" style={{ fontSize: '13px', color: '#16a34a', fontWeight: '500', textDecoration: 'none' }}>
              Créer un compte
            </Link>
          </div>
        </div>

        {/* Footer */}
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