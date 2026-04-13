import { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await api.post('/auth/forgot-password', { email });
      setSent(true);
    } catch {
      setError('Une erreur est survenue, réessayez.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 50%, #f0fdf4 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
      <div style={{ width: '100%', maxWidth: '420px' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{ width: '64px', height: '64px', background: '#16a34a', borderRadius: '18px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: '28px', marginBottom: '1rem', boxShadow: '0 8px 24px rgba(22,163,74,0.25)' }}>✈</div>
          <h1 style={{ fontSize: '22px', fontWeight: '600', color: '#111827', margin: '0 0 4px' }}>Beni Drar Transport</h1>
        </div>

        <div style={{ background: '#fff', borderRadius: '20px', padding: '2rem', boxShadow: '0 4px 32px rgba(0,0,0,0.08)', border: '0.5px solid #e5e7eb' }}>
          {sent ? (
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '48px', marginBottom: '16px' }}>📧</div>
              <h2 style={{ fontSize: '18px', fontWeight: '600', color: '#111827', marginBottom: '8px' }}>Email envoyé !</h2>
              <p style={{ fontSize: '14px', color: '#6b7280', marginBottom: '24px' }}>
                Si cet email existe dans notre système, vous recevrez un lien de réinitialisation dans quelques minutes.
              </p>
              <Link to="/login" style={{ color: '#16a34a', fontWeight: '500', textDecoration: 'none', fontSize: '14px' }}>
                ← Retour à la connexion
              </Link>
            </div>
          ) : (
            <>
              <h2 style={{ fontSize: '18px', fontWeight: '600', color: '#111827', margin: '0 0 6px' }}>Mot de passe oublié</h2>
              <p style={{ color: '#9ca3af', fontSize: '13px', margin: '0 0 1.5rem' }}>
                Entrez votre email pour recevoir un lien de réinitialisation
              </p>

              {error && (
                <div style={{ background: '#fef2f2', border: '0.5px solid #fecaca', color: '#b91c1c', borderRadius: '10px', padding: '10px 14px', fontSize: '13px', marginBottom: '1rem' }}>
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit}>
                <div style={{ marginBottom: '1.5rem' }}>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', color: '#374151', marginBottom: '6px' }}>
                    Adresse email
                  </label>
                  <input type="email" required value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="vous@exemple.com"
                    style={{ width: '100%', padding: '11px 14px', border: '1.5px solid #e5e7eb', borderRadius: '10px', fontSize: '14px', outline: 'none', boxSizing: 'border-box' as const }}
                    onFocus={e => e.target.style.borderColor = '#16a34a'}
                    onBlur={e => e.target.style.borderColor = '#e5e7eb'} />
                </div>

                <button type="submit" disabled={loading}
                  style={{ width: '100%', padding: '12px', background: loading ? '#86efac' : '#16a34a', color: '#fff', border: 'none', borderRadius: '10px', fontSize: '14px', fontWeight: '600', cursor: loading ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                  {loading ? (
                    <><span style={{ display: 'inline-block', width: '14px', height: '14px', border: '2px solid rgba(255,255,255,0.4)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />Envoi...</>
                  ) : 'Envoyer le lien →'}
                </button>
              </form>

              <p style={{ textAlign: 'center', marginTop: '1.25rem' }}>
                <Link to="/login" style={{ fontSize: '13px', color: '#16a34a', fontWeight: '500', textDecoration: 'none' }}>
                  ← Retour à la connexion
                </Link>
              </p>
            </>
          )}
        </div>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}