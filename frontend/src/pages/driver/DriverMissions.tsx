import { useEffect, useState } from 'react';
import type { Booking } from '../../types';
import { getAllBookings, updateBookingStatus } from '../../api/bookings';

const statusConfig = {
  PENDING: {
    label: 'En attente',
    bg: '#fef3c7', text: '#92400e', dot: '#f59e0b',
    next: 'IN_PROGRESS', nextLabel: 'Prendre en charge',
    nextBg: '#2563eb', nextIcon: '🚚',
  },
  IN_PROGRESS: {
    label: 'En transit',
    bg: '#dbeafe', text: '#1e40af', dot: '#3b82f6',
    next: 'DELIVERED', nextLabel: 'Marquer livré',
    nextBg: '#16a34a', nextIcon: '✓',
  },
  DELIVERED: {
    label: 'Livré',
    bg: '#dcfce7', text: '#166534', dot: '#16a34a',
    next: null, nextLabel: null,
    nextBg: null, nextIcon: null,
  },
};

function MissionCard({ booking, onUpdate }: { booking: any, onUpdate: (id: string, status: string) => void }) {
  const status = statusConfig[booking.status as keyof typeof statusConfig];
  const [updating, setUpdating] = useState(false);

  const handleUpdate = async () => {
    if (!status.next) return;
    setUpdating(true);
    await onUpdate(booking.id, status.next);
    setUpdating(false);
  };

  return (
    <div style={{
      background: '#fff',
      borderRadius: '16px',
      border: '0.5px solid #e5e7eb',
      overflow: 'hidden',
      boxShadow: booking.status === 'IN_PROGRESS' ? '0 4px 20px rgba(37,99,235,0.12)' : 'none',
    }}>
      {/* Accent top bar */}
      <div style={{ height: '4px', background: status.dot }} />

      <div style={{ padding: '16px' }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '14px' }}>
          <div>
            <span style={{ fontSize: '10px', fontFamily: 'monospace', color: '#9ca3af', display: 'block', marginBottom: '4px' }}>
              #{booking.id.slice(0, 8).toUpperCase()}
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div style={{
                width: '36px', height: '36px', borderRadius: '50%',
                background: '#eff6ff', display: 'flex', alignItems: 'center',
                justifyContent: 'center', fontSize: '13px', fontWeight: '700', color: '#2563eb',
              }}>
                {(booking.user?.name || 'U').split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase()}
              </div>
              <div>
                <div style={{ fontSize: '14px', fontWeight: '600', color: '#111827' }}>
                  {booking.user?.name || 'Client'}
                </div>
                <div style={{ fontSize: '11px', color: '#9ca3af' }}>
                  {booking.user?.phone || booking.user?.email || ''}
                </div>
              </div>
            </div>
          </div>
          <span style={{
            fontSize: '11px', fontWeight: '600',
            padding: '4px 10px', borderRadius: '20px',
            background: status.bg, color: status.text,
          }}>
            {status.label}
          </span>
        </div>

        {/* Infos poids / prix */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px', marginBottom: '14px' }}>
          {[
            { icon: '⚖', label: 'Poids', value: `${booking.weight} kg` },
            { icon: '💶', label: 'Prix', value: `${booking.price}€`, green: true },
            { icon: '📅', label: 'Date', value: new Date(booking.createdAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }) },
          ].map(info => (
            <div key={info.label} style={{
              background: '#f9fafb', borderRadius: '10px',
              padding: '10px', textAlign: 'center',
            }}>
              <div style={{ fontSize: '16px', marginBottom: '2px' }}>{info.icon}</div>
              <div style={{ fontSize: '10px', color: '#9ca3af', marginBottom: '2px' }}>{info.label}</div>
              <div style={{ fontSize: '13px', fontWeight: '600', color: info.green ? '#16a34a' : '#111827' }}>
                {info.value}
              </div>
            </div>
          ))}
        </div>

        {/* Adresses */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '14px' }}>
          {booking.pickupType === 'pickup' && (
            <div style={{
              display: 'flex', gap: '10px', alignItems: 'flex-start',
              background: '#eff6ff', borderRadius: '10px', padding: '10px 12px',
              border: '0.5px solid #bfdbfe',
            }}>
              <div style={{
                width: '28px', height: '28px', borderRadius: '50%',
                background: '#2563eb', display: 'flex', alignItems: 'center',
                justifyContent: 'center', fontSize: '12px', flexShrink: 0,
              }}>📍</div>
              <div>
                <div style={{ fontSize: '10px', fontWeight: '600', color: '#1e40af', marginBottom: '2px' }}>
                  RAMASSAGE
                </div>
                <div style={{ fontSize: '13px', color: '#1e3a8a', fontWeight: '500' }}>
                  {booking.pickupAddress || 'Agence'}
                </div>
                {booking.pickupDate && (
                  <div style={{ fontSize: '11px', color: '#3b82f6', marginTop: '2px' }}>
                    📅 {new Date(booking.pickupDate).toLocaleDateString('fr-FR')}
                  </div>
                )}
              </div>
            </div>
          )}

          {booking.deliveryType === 'home' && booking.deliveryAddress && (
            <div style={{
              display: 'flex', gap: '10px', alignItems: 'flex-start',
              background: '#f0fdf4', borderRadius: '10px', padding: '10px 12px',
              border: '0.5px solid #bbf7d0',
            }}>
              <div style={{
                width: '28px', height: '28px', borderRadius: '50%',
                background: '#16a34a', display: 'flex', alignItems: 'center',
                justifyContent: 'center', fontSize: '12px', flexShrink: 0,
              }}>🏠</div>
              <div>
                <div style={{ fontSize: '10px', fontWeight: '600', color: '#166534', marginBottom: '2px' }}>
                  LIVRAISON
                </div>
                <div style={{ fontSize: '13px', color: '#14532d', fontWeight: '500' }}>
                  {booking.deliveryAddress}
                </div>
              </div>
            </div>
          )}

          {booking.pickupType === 'drop' && (
            <div style={{
              display: 'flex', gap: '10px', alignItems: 'center',
              background: '#f9fafb', borderRadius: '10px', padding: '10px 12px',
            }}>
              <span style={{ fontSize: '16px' }}>🏢</span>
              <div style={{ fontSize: '12px', color: '#6b7280' }}>Dépôt en agence</div>
            </div>
          )}

          {booking.deliveryType === 'agency' && (
            <div style={{
              display: 'flex', gap: '10px', alignItems: 'center',
              background: '#f9fafb', borderRadius: '10px', padding: '10px 12px',
            }}>
              <span style={{ fontSize: '16px' }}>🏢</span>
              <div style={{ fontSize: '12px', color: '#6b7280' }}>Récupération en agence</div>
            </div>
          )}
        </div>

        {/* Notes */}
        {booking.notes && (
          <div style={{
            background: '#fffbeb', border: '0.5px solid #fde68a',
            borderRadius: '10px', padding: '10px 12px', marginBottom: '14px',
          }}>
            <div style={{ fontSize: '10px', fontWeight: '600', color: '#92400e', marginBottom: '4px' }}>NOTE</div>
            <div style={{ fontSize: '13px', color: '#78350f' }}>{booking.notes}</div>
          </div>
        )}

        {/* Action button */}
        {status.next && (
          <button
            onClick={handleUpdate}
            disabled={updating}
            style={{
              width: '100%', padding: '13px',
              background: updating ? '#e5e7eb' : status.nextBg!,
              color: '#fff', border: 'none',
              borderRadius: '12px', fontSize: '14px',
              fontWeight: '600', cursor: updating ? 'not-allowed' : 'pointer',
              display: 'flex', alignItems: 'center',
              justifyContent: 'center', gap: '8px',
              transition: 'opacity 0.2s',
              opacity: updating ? 0.7 : 1,
            }}
          >
            {updating ? (
              <>
                <span style={{
                  display: 'inline-block', width: '14px', height: '14px',
                  border: '2px solid rgba(255,255,255,0.4)', borderTopColor: '#fff',
                  borderRadius: '50%', animation: 'spin 0.7s linear infinite',
                }} />
                Mise à jour...
              </>
            ) : (
              <>{status.nextIcon} {status.nextLabel}</>
            )}
          </button>
        )}

        {/* Livré */}
        {booking.status === 'DELIVERED' && (
          <div style={{
            textAlign: 'center', padding: '10px',
            background: '#f0fdf4', borderRadius: '12px',
            border: '0.5px solid #bbf7d0',
          }}>
            <span style={{ fontSize: '13px', fontWeight: '600', color: '#16a34a' }}>
              ✓ Mission accomplie
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

export default function DriverMissions() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'ACTIVE' | 'DELIVERED'>('ACTIVE');

  useEffect(() => {
    getAllBookings().then(setBookings).finally(() => setLoading(false));
  }, []);

  const handleUpdate = async (id: string, status: string) => {
    const updated = await updateBookingStatus(id, status);
    setBookings(prev => prev.map(b => b.id === id ? updated : b));
  };

  const active = bookings.filter(b => b.status !== 'DELIVERED');
  const delivered = bookings.filter(b => b.status === 'DELIVERED');
  const filtered = filter === 'ACTIVE' ? active : delivered;

  if (loading) return (
    <div style={{ textAlign: 'center', padding: '4rem 0' }}>
      <div style={{
        width: '32px', height: '32px', margin: '0 auto 12px',
        border: '3px solid #e5e7eb', borderTopColor: '#16a34a',
        borderRadius: '50%', animation: 'spin 0.7s linear infinite',
      }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );

  return (
    <div>
      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px', marginBottom: '1.5rem' }}>
        {[
          { label: 'En attente', value: bookings.filter(b => b.status === 'PENDING').length, color: '#d97706', bg: '#fffbeb' },
          { label: 'En transit', value: bookings.filter(b => b.status === 'IN_PROGRESS').length, color: '#2563eb', bg: '#eff6ff' },
          { label: 'Livrés', value: delivered.length, color: '#16a34a', bg: '#f0fdf4' },
        ].map(s => (
          <div key={s.label} style={{
            background: s.bg, borderRadius: '12px',
            padding: '12px', textAlign: 'center',
            border: '0.5px solid #e5e7eb',
          }}>
            <div style={{ fontSize: '24px', fontWeight: '700', color: s.color }}>{s.value}</div>
            <div style={{ fontSize: '11px', color: '#9ca3af', marginTop: '2px' }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Toggle */}
      <div style={{
        display: 'flex', background: '#f3f4f6',
        borderRadius: '12px', padding: '4px',
        marginBottom: '1.5rem',
      }}>
        {[
          { key: 'ACTIVE', label: `Missions actives`, count: active.length },
          { key: 'DELIVERED', label: `Terminées`, count: delivered.length },
        ].map(t => (
          <button
            key={t.key}
            onClick={() => setFilter(t.key as 'ACTIVE' | 'DELIVERED')}
            style={{
              flex: 1, padding: '9px 12px',
              borderRadius: '9px', border: 'none',
              fontSize: '13px', fontWeight: '500',
              cursor: 'pointer', transition: 'all 0.2s',
              background: filter === t.key ? '#fff' : 'transparent',
              color: filter === t.key ? '#111827' : '#6b7280',
              boxShadow: filter === t.key ? '0 1px 4px rgba(0,0,0,0.08)' : 'none',
            }}
          >
            {t.label}
            <span style={{
              marginLeft: '6px', fontSize: '11px',
              background: filter === t.key ? '#f3f4f6' : 'transparent',
              padding: '1px 6px', borderRadius: '10px',
              color: '#9ca3af',
            }}>
              {t.count}
            </span>
          </button>
        ))}
      </div>

      {/* Liste */}
      {filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '4rem 0' }}>
          <div style={{ fontSize: '48px', marginBottom: '1rem' }}>
            {filter === 'ACTIVE' ? '🎉' : '📦'}
          </div>
          <p style={{ color: '#374151', fontWeight: '600', marginBottom: '4px' }}>
            {filter === 'ACTIVE' ? 'Aucune mission active' : 'Aucune livraison terminée'}
          </p>
          <p style={{ color: '#9ca3af', fontSize: '14px' }}>
            {filter === 'ACTIVE' ? 'Toutes les missions sont à jour !' : 'Les livraisons terminées apparaîtront ici'}
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {filtered.map(booking => (
            <MissionCard key={booking.id} booking={booking} onUpdate={handleUpdate} />
          ))}
        </div>
      )}

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}