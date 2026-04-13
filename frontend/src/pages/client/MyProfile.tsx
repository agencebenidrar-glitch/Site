import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';

export default function MyProfile() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [deleting, setDeleting] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);

  const handleExportData = async () => {
    setExporting(true);
    try {
      const res = await api.get('/users/me/export');
      const blob = new Blob([JSON.stringify(res.data, null, 2)], { type: 'application/json' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `mes-donnees-benidrar-${new Date().toLocaleDateString('fr-FR').replace(/\//g, '-')}.json`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Erreur export', err);
    } finally {
      setExporting(false);
    }
  };

  const handleDeleteAccount = async () => {
    setDeleting(true);
    try {
      await api.delete('/users/me');
      logout();
      navigate('/login');
    } catch (err) {
      console.error('Erreur suppression', err);
      setDeleting(false);
    }
  };

  return (
    <div style={{ maxWidth: '560px', margin: '0 auto' }}>
      <h2 style={{ fontSize: '20px', fontWeight: '700', color: '#111827', margin: '0 0 1.5rem' }}>Mon profil</h2>

      {/* Infos */}
      <div style={{ background: '#fff', borderRadius: '16px', border: '0.5px solid #e5e7eb', padding: '20px', marginBottom: '12px' }}>
        <div style={{ fontSize: '14px', fontWeight: '600', color: '#111827', marginBottom: '14px' }}>Informations personnelles</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {[
            { label: 'Nom', value: user?.name },
            { label: 'Email', value: user?.email },
            { label: 'Rôle', value: user?.role },
          ].map(item => (
            <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 12px', background: '#f9fafb', borderRadius: '8px' }}>
              <span style={{ fontSize: '12px', color: '#6b7280' }}>{item.label}</span>
              <span style={{ fontSize: '12px', fontWeight: '500', color: '#111827' }}>{item.value}</span>
            </div>
          ))}
        </div>
      </div>

      {/* RGPD */}
      <div style={{ background: '#fff', borderRadius: '16px', border: '0.5px solid #e5e7eb', padding: '20px', marginBottom: '12px' }}>
        <div style={{ fontSize: '14px', fontWeight: '600', color: '#111827', marginBottom: '6px' }}>Mes droits RGPD</div>
        <div style={{ fontSize: '12px', color: '#9ca3af', marginBottom: '16px' }}>
          Conformément au RGPD, vous pouvez accéder, télécharger ou supprimer vos données personnelles.
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 14px', background: '#f0fdf4', borderRadius: '10px', border: '0.5px solid #bbf7d0' }}>
            <div>
              <div style={{ fontSize: '13px', fontWeight: '600', color: '#166534' }}>Télécharger mes données</div>
              <div style={{ fontSize: '11px', color: '#16a34a', marginTop: '2px' }}>Format JSON — Art. 20 RGPD</div>
            </div>
            <button onClick={handleExportData} disabled={exporting}
              style={{ padding: '7px 14px', background: '#16a34a', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '12px', fontWeight: '600', cursor: 'pointer', opacity: exporting ? 0.6 : 1 }}>
              {exporting ? '...' : '↓ Exporter'}
            </button>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 14px', background: '#fef2f2', borderRadius: '10px', border: '0.5px solid #fecaca' }}>
            <div>
              <div style={{ fontSize: '13px', fontWeight: '600', color: '#b91c1c' }}>Supprimer mon compte</div>
              <div style={{ fontSize: '11px', color: '#ef4444', marginTop: '2px' }}>Action irréversible — Art. 17 RGPD</div>
            </div>
            <button onClick={() => setShowConfirmDelete(true)}
              style={{ padding: '7px 14px', background: '#ef4444', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '12px', fontWeight: '600', cursor: 'pointer' }}>
              Supprimer
            </button>
          </div>
        </div>
      </div>

      {/* Liens légaux */}
      <div style={{ background: '#f9fafb', borderRadius: '12px', padding: '14px 16px', display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
        {[
          { href: '/politique-confidentialite', label: 'Politique de confidentialité' },
          { href: '/cgv', label: 'CGV' },
          { href: '/mentions-legales', label: 'Mentions légales' },
        ].map(link => (
          <a key={link.href} href={link.href} target="_blank"
            style={{ fontSize: '12px', color: '#16a34a', textDecoration: 'none', fontWeight: '500' }}>
            {link.label} →
          </a>
        ))}
      </div>

      {/* Modal confirmation suppression */}
      {showConfirmDelete && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '16px' }}>
          <div style={{ background: '#fff', borderRadius: '16px', padding: '24px', maxWidth: '400px', width: '100%' }}>
            <div style={{ fontSize: '48px', textAlign: 'center', marginBottom: '12px' }}>⚠️</div>
            <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#111827', textAlign: 'center', marginBottom: '8px' }}>
              Supprimer mon compte
            </h3>
            <p style={{ fontSize: '13px', color: '#6b7280', textAlign: 'center', marginBottom: '20px', lineHeight: '1.6' }}>
              Cette action est <strong>irréversible</strong>. Votre compte sera supprimé. Vos réservations seront anonymisées conformément à nos obligations légales (5 ans).
            </p>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button onClick={() => setShowConfirmDelete(false)}
                style={{ flex: 1, padding: '11px', background: '#f3f4f6', border: 'none', borderRadius: '10px', fontSize: '13px', fontWeight: '600', cursor: 'pointer', color: '#374151' }}>
                Annuler
              </button>
              <button onClick={handleDeleteAccount} disabled={deleting}
                style={{ flex: 1, padding: '11px', background: '#ef4444', border: 'none', borderRadius: '10px', fontSize: '13px', fontWeight: '600', cursor: 'pointer', color: '#fff', opacity: deleting ? 0.6 : 1 }}>
                {deleting ? 'Suppression...' : 'Confirmer la suppression'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}