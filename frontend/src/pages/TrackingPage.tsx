import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

const statusConfig = {
  PENDING: { label: 'En attente', step: 0, color: '#f59e0b', bg: '#fef3c7', icon: '⏳', desc: 'Votre réservation a été enregistrée et est en attente de prise en charge.' },
  IN_PROGRESS: { label: 'En transit', step: 1, color: '#3b82f6', bg: '#dbeafe', icon: '🚚', desc: 'Votre colis est en route vers sa destination.' },
  DELIVERED: { label: 'Livré', step: 2, color: '#16a34a', bg: '#dcfce7', icon: '✅', desc: 'Votre colis a été livré avec succès !' },
};

const steps = ['Pris en charge', 'En transit', 'Livré'];

export default function TrackingPage() {
  const { id } = useParams<{ id?: string }>();
  const navigate = useNavigate();

  const [searchId, setSearchId] = useState(id || '');
  const [booking, setBooking] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchId.trim()) navigate(`/track/${searchId.trim()}`);
  };

  // ✅ Si pas d'id → afficher formulaire
  if (!id) {
    return (
      <div style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
        <div style={{ maxWidth: '500px', width: '100%', textAlign: 'center' }}>
          <div style={{ fontSize: '64px', marginBottom: '20px' }}>📦</div>
          <h1 style={{ fontSize: '28px', fontWeight: '700', color: '#111827', marginBottom: '8px' }}>
            Suivre mon colis
          </h1>
          <p style={{ fontSize: '15px', color: '#6b7280', marginBottom: '32px' }}>
            Entrez votre référence de réservation
          </p>

          <form onSubmit={handleSearch} style={{ display: 'flex', gap: '10px' }}>
            <input
              value={searchId}
              onChange={e => setSearchId(e.target.value.toUpperCase())}
              placeholder="Ex: F265DB19..."
              style={{ flex: 1, padding: '13px 16px', border: '1.5px solid #e5e7eb', borderRadius: '12px' }}
            />
            <button
              type="submit"
              style={{
                padding: '13px 20px',
                background: '#16a34a',
                color: '#fff',
                border: 'none',
                borderRadius: '12px',
                fontWeight: '700',
                cursor: 'pointer'
              }}
            >
              Rechercher
            </button>
          </form>
        </div>
      </div>
    );
  }

  // ✅ Charger les données
  useEffect(() => {
    setLoading(true);
    axios
      .get(`${import.meta.env.VITE_API_URL || 'http://localhost:3001'}/bookings/track/${id}`)
      .then(res => setBooking(res.data))
      .catch(() => setError('Réservation introuvable'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      Chargement...
    </div>
  );

  if (error || !booking) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}>
      <div>❌ {error || 'Introuvable'}</div>
    </div>
  );

  const status = statusConfig[booking.status as keyof typeof statusConfig];
  const currentStep = status.step;

  return (
    <div style={{ maxWidth: 600, margin: '0 auto', padding: '40px 20px', fontFamily: 'Arial' }}>

      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: 30 }}>
        <div style={{ fontSize: 50 }}>{status.icon}</div>
        <h2 style={{ fontSize: 24, fontWeight: 700, color: '#111827' }}>
          Suivi de votre colis
        </h2>
        <p style={{ color: '#6b7280', fontSize: 14 }}>
          Référence : <strong>{booking.trackingToken.slice(0, 10).toUpperCase()}</strong>
        </p>
      </div>

      {/* Status card */}
      <div style={{
        background: status.bg,
        borderRadius: 16,
        padding: 20,
        marginBottom: 30,
        textAlign: 'center',
        border: `1px solid ${status.color}30`
      }}>
        <div style={{ fontSize: 22, fontWeight: 700, color: status.color }}>
          {status.label}
        </div>
        <p style={{ fontSize: 13, color: '#374151', marginTop: 6 }}>
          {status.desc}
        </p>
      </div>

      {/* Timeline */}
      <div style={{ marginBottom: 30 }}>
        {steps.map((step, i) => {
          const done = i <= currentStep;

          return (
            <div key={step} style={{ display: 'flex', alignItems: 'center', marginBottom: 18 }}>
              <div style={{
                width: 16,
                height: 16,
                borderRadius: '50%',
                background: done ? status.color : '#e5e7eb',
                marginRight: 12,
                transition: '0.3s'
              }} />

              <span style={{
                fontSize: 14,
                fontWeight: done ? 600 : 400,
                color: done ? '#111827' : '#9ca3af'
              }}>
                {step}
              </span>
            </div>
          );
        })}
      </div>

      {/* Infos */}
      <div style={{
        background: '#f9fafb',
        borderRadius: 12,
        padding: 18,
        marginBottom: 20
      }}>
        <div style={{ fontSize: 13, marginBottom: 6 }}>
          <strong>Poids :</strong> {booking.weight} kg
        </div>
        <div style={{ fontSize: 13, marginBottom: 6 }}>
          <strong>Prise en charge :</strong> {booking.pickupType === 'pickup' ? 'Domicile' : 'Agence'}
        </div>
        <div style={{ fontSize: 13, marginBottom: 6 }}>
          <strong>Livraison :</strong> {booking.deliveryType === 'home' ? 'Domicile' : 'Agence'}
        </div>
        <div style={{ fontSize: 13 }}>
          <strong>Date :</strong> {new Date(booking.createdAt).toLocaleDateString('fr-FR')}
        </div>
      </div>

      {/* Actions */}
      <div style={{ display: 'flex', gap: 10 }}>
        <button
          onClick={() => {
            navigator.clipboard.writeText(window.location.href);
            alert('Lien copié 📋');
          }}
          style={{
            flex: 1,
            padding: 12,
            borderRadius: 10,
            border: '1px solid #16a34a',
            background: '#fff',
            color: '#16a34a',
            fontWeight: 600,
            cursor: 'pointer'
          }}
        >
          Copier le lien
        </button>

        <a
          href={`https://wa.me/?text=Suivi colis : ${window.location.href}`}
          target="_blank"
          style={{
            flex: 1,
            padding: 12,
            borderRadius: 10,
            background: '#16a34a',
            color: '#fff',
            fontWeight: 600,
            textAlign: 'center',
            textDecoration: 'none'
          }}
        >
          WhatsApp
        </a>
      </div>
    </div>
  );
}