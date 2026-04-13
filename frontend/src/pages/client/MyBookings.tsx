import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import type { Booking } from '../../types';
import { getMyBookings } from '../../api/bookings';
import api from '../../api/axios';
import { getMyLoyalty } from '../../api/loyalty';
import type { LoyaltyData } from '../../api/loyalty';

const statusConfig = {
  PENDING: { label: 'En attente', step: 0, color: '#f59e0b', bg: '#fef3c7', text: '#92400e' },
  IN_PROGRESS: { label: 'En transit', step: 1, color: '#3b82f6', bg: '#dbeafe', text: '#1e40af' },
  DELIVERED: { label: 'Livre', step: 2, color: '#16a34a', bg: '#dcfce7', text: '#166534' },
};

const steps = ['Pris en charge', 'En transit', 'Livre'];

function Timeline({ status }: { status: 'PENDING' | 'IN_PROGRESS' | 'DELIVERED' }) {
  const currentStep = statusConfig[status].step;
  return (
    <div style={{ margin: '14px 0 8px' }}>
      <div style={{ display: 'flex', alignItems: 'center' }}>
        {steps.map((step, i) => {
          const done = i <= currentStep;
          const active = i === currentStep;
          return (
            <div key={step} style={{ display: 'flex', alignItems: 'center', flex: i < steps.length - 1 ? 1 : 'none' }}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
                <div style={{
                  width: '22px', height: '22px', borderRadius: '50%',
                  background: done ? statusConfig[status].color : '#e5e7eb',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  border: active ? `3px solid ${statusConfig[status].color}` : 'none',
                  boxShadow: active ? `0 0 0 4px ${statusConfig[status].bg}` : 'none',
                  flexShrink: 0,
                }}>
                  {done && (
                    <svg width="10" height="10" viewBox="0 0 10 10">
                      <polyline points="1.5,5 4,7.5 8.5,2" stroke="#fff" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </div>
              </div>
              {i < steps.length - 1 && (
                <div style={{ flex: 1, height: '3px', margin: '0 4px', background: i < currentStep ? statusConfig[status].color : '#e5e7eb', borderRadius: '2px' }} />
              )}
            </div>
          );
        })}
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '6px' }}>
        {steps.map((step, i) => (
          <span key={step} style={{
            fontSize: '10px',
            color: i <= currentStep ? statusConfig[status].color : '#9ca3af',
            fontWeight: i === currentStep ? '600' : '400',
            flex: i < steps.length - 1 ? 1 : 'none',
            textAlign: i === 0 ? 'left' : i === steps.length - 1 ? 'right' : 'center',
          }}>
            {step}
          </span>
        ))}
      </div>
    </div>
  );
}

function BookingCard({ booking }: { booking: any }) {
  const navigate = useNavigate();
  const status = statusConfig[booking.status as keyof typeof statusConfig];
  const [expanded, setExpanded] = useState(false);

  const handleDownloadPdf = async () => {
    try {
      const response = await api.get(`/bookings/${booking.id}/pdf`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `recu-${booking.id.slice(0, 8).toUpperCase()}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Erreur telechargement PDF', err);
    }
  };

  const isPaid = booking.paymentStatus === 'paid';
  const isAgencyOnly = booking.pickupType === 'drop' && booking.deliveryType === 'agency';

  return (
    <div style={{
      background: '#fff', borderRadius: '16px',
      border: '0.5px solid #e5e7eb', overflow: 'hidden',
      boxShadow: expanded ? '0 4px 20px rgba(0,0,0,0.08)' : 'none',
    }}>
      <div style={{ height: '3px', background: status.color }} />
      <div style={{ padding: '16px' }}>

        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
          <div>
            <span style={{ fontSize: '10px', fontFamily: 'monospace', color: '#9ca3af', display: 'block', marginBottom: '4px' }}>
              #{booking.id.slice(0, 8).toUpperCase()}
            </span>
            <span style={{ fontSize: '17px', fontWeight: '600', color: '#111827' }}>
              {booking.weight} kg
            </span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px' }}>
            <span style={{ fontSize: '11px', fontWeight: '600', padding: '4px 10px', borderRadius: '20px', background: status.bg, color: status.text }}>
              {status.label}
            </span>
            {isPaid && (
              <span style={{ fontSize: '10px', fontWeight: '600', padding: '3px 8px', borderRadius: '20px', background: '#dcfce7', color: '#166534' }}>
                Paye en ligne
              </span>
            )}
            {isAgencyOnly && !isPaid && (
              <span style={{ fontSize: '10px', fontWeight: '600', padding: '3px 8px', borderRadius: '20px', background: '#f3f4f6', color: '#6b7280' }}>
                Paiement en agence possible
              </span>
            )}
          </div>
        </div>

        {/* Route */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: '#f9fafb', borderRadius: '10px', padding: '10px 12px', marginBottom: '12px' }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: '10px', color: '#9ca3af', marginBottom: '2px' }}>Depart</div>
            <div style={{ fontSize: '12px', fontWeight: '500', color: '#374151' }}>
              {booking.pickupType === 'pickup' ? 'Domicile' : 'Agence'}
            </div>
            {booking.pickupAddress && <div style={{ fontSize: '11px', color: '#6b7280', marginTop: '2px' }}>{booking.pickupAddress}</div>}
          </div>
          <div style={{ color: '#d1d5db', fontSize: '18px' }}>→</div>
          <div style={{ flex: 1, textAlign: 'right' }}>
            <div style={{ fontSize: '10px', color: '#9ca3af', marginBottom: '2px' }}>Arrivee</div>
            <div style={{ fontSize: '12px', fontWeight: '500', color: '#374151' }}>
              {booking.deliveryType === 'home' ? 'Domicile' : 'Agence'}
            </div>
            {booking.deliveryAddress && <div style={{ fontSize: '11px', color: '#6b7280', marginTop: '2px' }}>{booking.deliveryAddress}</div>}
          </div>
        </div>

        {/* Timeline */}
        <Timeline status={booking.status} />

        {/* Info paiement agence */}
        {isAgencyOnly && !isPaid && (
          <div style={{ marginTop: '10px', padding: '10px 12px', background: '#f9fafb', borderRadius: '10px', border: '0.5px solid #e5e7eb', fontSize: '12px', color: '#6b7280', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span>Depot et recuperation en agence — paiement en ligne ou sur place</span>
          </div>
        )}

        {/* Footer */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '12px', paddingTop: '12px', borderTop: '0.5px solid #f3f4f6' }}>
          <span style={{ fontSize: '12px', color: '#9ca3af' }}>
            {new Date(booking.createdAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button onClick={() => setExpanded(!expanded)}
              style={{ fontSize: '12px', color: '#6b7280', background: 'none', border: 'none', cursor: 'pointer', padding: '0' }}>
              {expanded ? 'Moins' : 'Details'}
            </button>
            <button onClick={handleDownloadPdf}
              style={{ fontSize: '12px', color: '#16a34a', background: 'none', border: '0.5px solid #bbf7d0', borderRadius: '6px', cursor: 'pointer', padding: '4px 8px' }}>
              PDF
            </button>
            {!isPaid && (
              <button onClick={() => navigate(`/client/payment/${booking.id}`)}
                style={{ fontSize: '12px', color: '#fff', background: '#16a34a', border: 'none', borderRadius: '6px', cursor: 'pointer', padding: '4px 10px', fontWeight: '600' }}>
                Payer
              </button>
            )}
            <span style={{ fontSize: '18px', fontWeight: '700', color: '#16a34a' }}>{booking.price}€</span>
          </div>
        </div>

        {/* Details etendus */}
        {expanded && (
          <div style={{ marginTop: '12px', paddingTop: '12px', borderTop: '0.5px solid #f3f4f6' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
              <div style={{ background: '#f9fafb', borderRadius: '8px', padding: '10px' }}>
                <div style={{ fontSize: '10px', color: '#9ca3af', marginBottom: '2px' }}>Poids</div>
                <div style={{ fontSize: '13px', fontWeight: '500', color: '#374151' }}>{booking.weight} kg</div>
              </div>
              <div style={{ background: '#f9fafb', borderRadius: '8px', padding: '10px' }}>
                <div style={{ fontSize: '10px', color: '#9ca3af', marginBottom: '2px' }}>Prix</div>
                <div style={{ fontSize: '13px', fontWeight: '500', color: '#16a34a' }}>{booking.price}€</div>
              </div>
              {booking.discountAmount > 0 && (
                <div style={{ background: '#f0fdf4', borderRadius: '8px', padding: '10px', border: '0.5px solid #bbf7d0', gridColumn: '1 / -1' }}>
                  <div style={{ fontSize: '10px', color: '#166634', marginBottom: '2px' }}>Reduction</div>
                  <div style={{ fontSize: '13px', fontWeight: '500', color: '#16a34a' }}>-{booking.discountAmount}€ {booking.promoCode && `(${booking.promoCode})`}</div>
                </div>
              )}
              {booking.pickupDate && (
                <div style={{ background: '#f9fafb', borderRadius: '8px', padding: '10px', gridColumn: '1 / -1' }}>
                  <div style={{ fontSize: '10px', color: '#9ca3af', marginBottom: '2px' }}>Date de ramassage</div>
                  <div style={{ fontSize: '13px', fontWeight: '500', color: '#374151' }}>
                    {new Date(booking.pickupDate).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
                  </div>
                </div>
              )}
              {booking.notes && (
                <div style={{ background: '#fffbeb', borderRadius: '8px', padding: '10px', gridColumn: '1 / -1', border: '0.5px solid #fde68a' }}>
                  <div style={{ fontSize: '10px', color: '#92400e', marginBottom: '2px' }}>Notes</div>
                  <div style={{ fontSize: '13px', color: '#78350f' }}>{booking.notes}</div>
                </div>
              )}
              <div style={{ background: '#f9fafb', borderRadius: '8px', padding: '10px', gridColumn: '1 / -1' }}>
                <div style={{ fontSize: '10px', color: '#9ca3af', marginBottom: '2px' }}>Paiement</div>
                <div style={{ fontSize: '13px', fontWeight: '500', color: isPaid ? '#16a34a' : '#f59e0b' }}>
                  {isPaid ? 'Paye en ligne' : isAgencyOnly ? 'En ligne ou en agence' : 'En attente de paiement'}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function MyBookings() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');
  const navigate = useNavigate();
  const location = useLocation();
  const [loyalty, setLoyalty] = useState<LoyaltyData | null>(null);

  useEffect(() => {
    setLoading(true);
    getMyLoyalty().then(setLoyalty).catch(() => {});
    getMyBookings()
      .then(setBookings)
      .finally(() => setLoading(false));
  }, [location]);

  const filtered = filter === 'ALL' ? bookings : bookings.filter(b => b.status === filter);

  const counts = {
    ALL: bookings.length,
    PENDING: bookings.filter(b => b.status === 'PENDING').length,
    IN_PROGRESS: bookings.filter(b => b.status === 'IN_PROGRESS').length,
    DELIVERED: bookings.filter(b => b.status === 'DELIVERED').length,
  };

  if (loading) return (
    <div style={{ textAlign: 'center', padding: '4rem 0' }}>
      <div style={{ width: '32px', height: '32px', margin: '0 auto 12px', border: '3px solid #e5e7eb', borderTopColor: '#16a34a', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
      <p style={{ color: '#9ca3af', fontSize: '14px' }}>Chargement...</p>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div>
          <h2 style={{ fontSize: '20px', fontWeight: '700', color: '#111827', margin: '0 0 2px' }}>Mes bagages</h2>
          <p style={{ fontSize: '13px', color: '#9ca3af', margin: 0 }}>{bookings.length} reservation{bookings.length !== 1 ? 's' : ''}</p>
        </div>
        <button onClick={() => navigate('/client')}
          style={{ background: '#16a34a', color: '#fff', border: 'none', borderRadius: '10px', padding: '9px 16px', fontSize: '13px', fontWeight: '600', cursor: 'pointer' }}>
          + Nouvelle
        </button>
      </div>






      {loyalty && (
        <div style={{ background: loyalty.levelInfo.color, borderRadius: '12px', padding: '12px 16px', marginBottom: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}
          onClick={() => navigate('/client/fidelite')}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '20px' }}>{loyalty.levelInfo.icon}</span>
            <div>
              <div style={{ fontSize: '13px', fontWeight: '700', color: '#fff' }}>
                Niveau {loyalty.levelInfo.level} — {loyalty.balance} points
              </div>
              <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.8)' }}>
                {Math.floor(loyalty.balance / loyalty.config.pointsForDiscount) * loyalty.config.discountValue}€ de réduction disponibles · Voir mes avantages →
              </div>
            </div>
          </div>
          <div style={{ fontSize: '20px' }}>🎁</div>
        </div>
      )}











      <div style={{ display: 'flex', gap: '8px', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        {[
          { key: 'ALL', label: 'Tous' },
          { key: 'PENDING', label: 'En attente' },
          { key: 'IN_PROGRESS', label: 'En transit' },
          { key: 'DELIVERED', label: 'Livres' },
        ].map(f => (
          <button key={f.key} onClick={() => setFilter(f.key)}
            style={{ padding: '7px 14px', borderRadius: '20px', fontSize: '12px', fontWeight: '500', cursor: 'pointer', border: filter === f.key ? 'none' : '0.5px solid #e5e7eb', background: filter === f.key ? '#16a34a' : '#fff', color: filter === f.key ? '#fff' : '#6b7280', transition: 'all 0.2s' }}>
            {f.label}
            <span style={{ marginLeft: '6px', fontSize: '11px', background: filter === f.key ? 'rgba(255,255,255,0.25)' : '#f3f4f6', color: filter === f.key ? '#fff' : '#9ca3af', padding: '1px 6px', borderRadius: '10px' }}>
              {counts[f.key as keyof typeof counts]}
            </span>
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '4rem 0' }}>
          <div style={{ fontSize: '48px', marginBottom: '1rem' }}>📦</div>
          <p style={{ color: '#374151', fontWeight: '600', marginBottom: '4px' }}>Aucune reservation</p>
          <p style={{ color: '#9ca3af', fontSize: '14px', marginBottom: '1.5rem' }}>Creez votre premiere reservation</p>
          <button onClick={() => navigate('/client')}
            style={{ background: '#16a34a', color: '#fff', border: 'none', borderRadius: '10px', padding: '10px 20px', fontSize: '14px', fontWeight: '600', cursor: 'pointer' }}>
            Reserver maintenant
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {filtered.map(booking => (
            <BookingCard key={booking.id} booking={booking} />
          ))}
        </div>
      )}

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}