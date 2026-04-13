import { useState } from 'react';
import api from '../../api/axios';

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' });
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await api.post('/contact', form);
      setSent(true);
    } catch {
      setError('Une erreur est survenue. Réessayez ou contactez-nous directement par email.');
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    width: '100%', padding: '12px 14px',
    border: '1.5px solid #e5e7eb', borderRadius: '10px',
    fontSize: '14px', outline: 'none',
    boxSizing: 'border-box' as const, transition: 'border-color 0.2s',
  };

  return (
    <div style={{ fontFamily: 'Arial, sans-serif' }}>
      <div style={{ background: '#16a34a', padding: '60px 24px', textAlign: 'center', color: '#fff' }}>
        <h1 style={{ fontSize: '36px', fontWeight: '700', marginBottom: '12px' }}>Contactez-nous</h1>
        <p style={{ fontSize: '16px', opacity: 0.9 }}>Notre équipe vous répond dans les plus brefs délais</p>
      </div>

      <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '48px 24px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: '40px', alignItems: 'start' }}>

          {/* Coordonnées */}
          <div>
            <h2 style={{ fontSize: '22px', fontWeight: '700', color: '#111827', marginBottom: '24px' }}>Nos coordonnées</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {[
                { icon: '📍', label: 'Adresse', value: '37 Boulevard Voltaire\n92600 Asnières-sur-Seine' },
                { icon: '📧', label: 'Email', value: 'agencebenidrar@gmail.com' },
                { icon: '🕒', label: 'Horaires', value: 'Lun–Sam : 9h–18h\nDimanche : Sur rendez-vous' },
              ].map(info => (
                <div key={info.label} style={{ display: 'flex', gap: '14px', padding: '16px', background: '#f9fafb', borderRadius: '12px', border: '1px solid #e5e7eb' }}>
                  <span style={{ fontSize: '24px', flexShrink: 0 }}>{info.icon}</span>
                  <div>
                    <div style={{ fontSize: '12px', fontWeight: '600', color: '#16a34a', marginBottom: '4px', textTransform: 'uppercase' }}>{info.label}</div>
                    <div style={{ fontSize: '14px', color: '#374151', whiteSpace: 'pre-line', lineHeight: '1.5' }}>{info.value}</div>
                  </div>
                </div>
              ))}
            </div>

            <div style={{ marginTop: '24px', padding: '20px', background: '#f0fdf4', borderRadius: '12px', border: '1px solid #bbf7d0' }}>
              <div style={{ fontSize: '14px', fontWeight: '700', color: '#166534', marginBottom: '8px' }}>Agence principale</div>
              <div style={{ fontSize: '13px', color: '#166534', lineHeight: '1.6' }}>
                BENI DRAR SARL<br />
                SIRET : 444 406 797 00019<br />
                Transport routier de voyageurs
              </div>
            </div>
          </div>

          {/* Formulaire */}
          <div style={{ background: '#fff', borderRadius: '20px', padding: '32px', border: '1px solid #e5e7eb' }}>
            {sent ? (
              <div style={{ textAlign: 'center', padding: '32px 0' }}>
                <div style={{ fontSize: '64px', marginBottom: '16px' }}>✅</div>
                <h3 style={{ fontSize: '20px', fontWeight: '700', color: '#111827', marginBottom: '8px' }}>Message envoyé !</h3>
                <p style={{ fontSize: '14px', color: '#6b7280' }}>Nous vous répondrons dans les plus brefs délais.</p>
              </div>
            ) : (
              <>
                <h2 style={{ fontSize: '20px', fontWeight: '700', color: '#111827', marginBottom: '24px' }}>Envoyer un message</h2>
                {error && (
                  <div style={{ background: '#fef2f2', border: '1px solid #fecaca', color: '#b91c1c', borderRadius: '10px', padding: '12px', fontSize: '13px', marginBottom: '16px' }}>
                    {error}
                  </div>
                )}
                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div>
                      <label style={{ fontSize: '13px', fontWeight: '500', color: '#374151', display: 'block', marginBottom: '5px' }}>Nom *</label>
                      <input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
                        placeholder="Votre nom" style={inputStyle}
                        onFocus={e => e.target.style.borderColor = '#16a34a'}
                        onBlur={e => e.target.style.borderColor = '#e5e7eb'} />
                    </div>
                    <div>
                      <label style={{ fontSize: '13px', fontWeight: '500', color: '#374151', display: 'block', marginBottom: '5px' }}>Email *</label>
                      <input required type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}
                        placeholder="votre@email.com" style={inputStyle}
                        onFocus={e => e.target.style.borderColor = '#16a34a'}
                        onBlur={e => e.target.style.borderColor = '#e5e7eb'} />
                    </div>
                  </div>
                  <div>
                    <label style={{ fontSize: '13px', fontWeight: '500', color: '#374151', display: 'block', marginBottom: '5px' }}>Téléphone</label>
                    <input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })}
                      placeholder="06 12 34 56 78" style={inputStyle}
                      onFocus={e => e.target.style.borderColor = '#16a34a'}
                      onBlur={e => e.target.style.borderColor = '#e5e7eb'} />
                  </div>
                  <div>
                    <label style={{ fontSize: '13px', fontWeight: '500', color: '#374151', display: 'block', marginBottom: '5px' }}>Sujet *</label>
                    <select required value={form.subject} onChange={e => setForm({ ...form, subject: e.target.value })} style={inputStyle}>
                      <option value="">Choisissez un sujet</option>
                      <option value="reservation">Demande de réservation</option>
                      <option value="suivi">Suivi de colis</option>
                      <option value="tarif">Renseignement tarif</option>
                      <option value="reclamation">Réclamation</option>
                      <option value="autre">Autre</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ fontSize: '13px', fontWeight: '500', color: '#374151', display: 'block', marginBottom: '5px' }}>Message *</label>
                    <textarea required value={form.message} onChange={e => setForm({ ...form, message: e.target.value })}
                      placeholder="Décrivez votre demande..." rows={5}
                      style={{ ...inputStyle, resize: 'none' as const }}
                      onFocus={e => e.target.style.borderColor = '#16a34a'}
                      onBlur={e => e.target.style.borderColor = '#e5e7eb'} />
                  </div>
                  <button type="submit" disabled={loading}
                    style={{ padding: '13px', background: loading ? '#86efac' : '#16a34a', color: '#fff', border: 'none', borderRadius: '12px', fontSize: '15px', fontWeight: '700', cursor: loading ? 'not-allowed' : 'pointer' }}>
                    {loading ? 'Envoi...' : 'Envoyer le message →'}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}