import { useEffect, useState } from 'react';
import { getAllTrips, getTripBookings, downloadManifest, updateTripStatus } from '../../api/trips';
import type { Trip } from '../../api/trips';

const statusConfig = {
  PENDING: { label: 'En attente', bg: '#fef3c7', text: '#92400e', dot: '#f59e0b' },
  IN_PROGRESS: { label: 'En transit', bg: '#dbeafe', text: '#1e40af', dot: '#3b82f6' },
  DELIVERED: { label: 'Livré', bg: '#dcfce7', text: '#166534', dot: '#16a34a' },
  PLANNED: { label: 'Planifié', bg: '#dbeafe', text: '#1e40af', dot: '#3b82f6' },
  COMPLETED: { label: 'Terminé', bg: '#dcfce7', text: '#166534', dot: '#16a34a' },
  CANCELLED: { label: 'Annulé', bg: '#fee2e2', text: '#991b1b', dot: '#ef4444' },
};

export default function AdminTripDetail() {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [selectedTrip, setSelectedTrip] = useState<Trip | null>(null);
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingBookings, setLoadingBookings] = useState(false);
  const [downloadingManifest, setDownloadingManifest] = useState(false);

  useEffect(() => {
    getAllTrips().then(setTrips).finally(() => setLoading(false));
  }, []);

  const handleSelectTrip = async (trip: Trip) => {
    setSelectedTrip(trip);
    setLoadingBookings(true);
    try {
      const b = await getTripBookings(trip.id);
      setBookings(b);
    } finally {
      setLoadingBookings(false);
    }
  };

  const handleDownloadManifest = async () => {
    if (!selectedTrip) return;
    setDownloadingManifest(true);
    try {
      await downloadManifest(selectedTrip.id, `${selectedTrip.departure}-${selectedTrip.destination}`);
    } finally {
      setDownloadingManifest(false);
    }
  };

  const handleStatusChange = async (id: string, status: string) => {
    const updated = await updateTripStatus(id, status);
    setTrips(prev => prev.map(t => t.id === id ? updated : t));
    if (selectedTrip?.id === id) setSelectedTrip(updated);
  };

  if (loading) return (
    <div style={{ textAlign: 'center', padding: '4rem 0' }}>
      <div style={{ width: '32px', height: '32px', margin: '0 auto', border: '3px solid #e5e7eb', borderTopColor: '#16a34a', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  const totalWeight = bookings.reduce((s, b) => s + Number(b.weight), 0);
  const totalRevenue = bookings.reduce((s, b) => s + Number(b.price), 0);
  const paidCount = bookings.filter(b => b.paymentStatus === 'paid').length;

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: '16px', alignItems: 'start' }}>

      {/* Liste des voyages */}
      <div>
        <h2 style={{ fontSize: '18px', fontWeight: '700', color: '#111827', margin: '0 0 14px' }}>Voyages</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {trips.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem', background: '#f9fafb', borderRadius: '12px', color: '#9ca3af', fontSize: '13px' }}>
              Aucun voyage planifié
            </div>
          ) : trips.map(trip => {
            const status = statusConfig[trip.status as keyof typeof statusConfig];
            const remaining = Number(trip.maxCapacity) - Number(trip.currentLoad);
            const pct = Math.round(Number(trip.currentLoad) / Number(trip.maxCapacity) * 100);
            const isSelected = selectedTrip?.id === trip.id;
            return (
              <div key={trip.id}
                onClick={() => handleSelectTrip(trip)}
                style={{borderRadius: '12px', border: isSelected ? '2px solid #16a34a' : '0.5px solid #e5e7eb', padding: '14px', cursor: 'pointer', transition: 'all 0.2s', background: isSelected ? '#f0fdf4' : '#fff' } as any}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                  <div>
                    <div style={{ fontSize: '13px', fontWeight: '700', color: '#111827' }}>
                      {trip.departure} → {trip.destination}
                    </div>
                    <div style={{ fontSize: '11px', color: '#9ca3af', marginTop: '2px' }}>
                      {new Date(trip.departureDate).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </div>
                  </div>
                  <span style={{ fontSize: '10px', fontWeight: '600', padding: '3px 8px', borderRadius: '20px', background: status.bg, color: status.text }}>
                    {status.label}
                  </span>
                </div>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', marginBottom: '4px' }}>
                    <span style={{ color: '#6b7280' }}>{trip.currentLoad} / {trip.maxCapacity} kg</span>
                    <span style={{ color: remaining < 50 ? '#ef4444' : '#16a34a', fontWeight: '600' }}>{remaining} kg dispo</span>
                  </div>
                  <div style={{ height: '4px', background: '#f3f4f6', borderRadius: '2px', overflow: 'hidden' }}>
                    <div style={{ height: '4px', borderRadius: '2px', background: pct > 80 ? '#ef4444' : '#16a34a', width: `${pct}%` }} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Détail voyage sélectionné */}
      {selectedTrip ? (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
            <div>
              <h2 style={{ fontSize: '18px', fontWeight: '700', color: '#111827', margin: '0 0 4px' }}>
                {selectedTrip.departure} → {selectedTrip.destination}
              </h2>
              <p style={{ fontSize: '13px', color: '#9ca3af', margin: 0 }}>
                {new Date(selectedTrip.departureDate).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })} à {new Date(selectedTrip.departureDate).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <select
                value={selectedTrip.status}
                onChange={e => handleStatusChange(selectedTrip.id, e.target.value)}
                style={{ fontSize: '12px', padding: '7px 10px', border: '0.5px solid #e5e7eb', borderRadius: '8px', background: '#fff', cursor: 'pointer', outline: 'none' }}
              >
                <option value="PLANNED">Planifié</option>
                <option value="IN_PROGRESS">En cours</option>
                <option value="COMPLETED">Terminé</option>
                <option value="CANCELLED">Annulé</option>
              </select>
              <button
                onClick={handleDownloadManifest}
                disabled={downloadingManifest || bookings.length === 0}
                style={{ background: '#16a34a', color: '#fff', border: 'none', borderRadius: '8px', padding: '7px 14px', fontSize: '12px', fontWeight: '600', cursor: bookings.length === 0 ? 'not-allowed' : 'pointer', opacity: bookings.length === 0 ? 0.5 : 1, display: 'flex', alignItems: 'center', gap: '5px' }}
              >
                {downloadingManifest ? '...' : '🖨 Manifeste PDF'}
              </button>
            </div>
          </div>

          {/* Stats voyage */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px', marginBottom: '16px' }}>
            {[
              { label: 'Bagages', value: bookings.length, color: '#111827', bg: '#f9fafb' },
              { label: 'Poids total', value: `${totalWeight} kg`, color: '#2563eb', bg: '#eff6ff' },
              { label: 'CA voyage', value: `${totalRevenue}€`, color: '#16a34a', bg: '#f0fdf4' },
              { label: 'Payés', value: `${paidCount}/${bookings.length}`, color: '#d97706', bg: '#fffbeb' },
            ].map(s => (
              <div key={s.label} style={{ background: s.bg, borderRadius: '10px', padding: '12px', border: '0.5px solid #e5e7eb' }}>
                <div style={{ fontSize: '10px', color: '#9ca3af', marginBottom: '4px' }}>{s.label}</div>
                <div style={{ fontSize: '18px', fontWeight: '700', color: s.color }}>{s.value}</div>
              </div>
            ))}
          </div>

          {/* Liste bagages */}
          {loadingBookings ? (
            <div style={{ textAlign: 'center', padding: '3rem', color: '#9ca3af' }}>Chargement...</div>
          ) : bookings.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem', background: '#f9fafb', borderRadius: '12px' }}>
              <div style={{ fontSize: '32px', marginBottom: '8px' }}>📦</div>
              <p style={{ color: '#9ca3af', fontSize: '13px' }}>Aucune réservation pour ce voyage</p>
            </div>
          ) : (
            <div style={{ background: '#fff', borderRadius: '16px', border: '0.5px solid #e5e7eb', overflow: 'hidden' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '120px 1fr 70px 70px 90px 80px', padding: '10px 16px', background: '#f9fafb', borderBottom: '0.5px solid #e5e7eb' }}>
                {['Ref', 'Client', 'Poids', 'Prix', 'Livraison', 'Paiement'].map(h => (
                  <span key={h} style={{ fontSize: '11px', fontWeight: '600', color: '#9ca3af', textTransform: 'uppercase' }}>{h}</span>
                ))}
              </div>
              {bookings.map((booking: any, i) => {
                const isLast = i === bookings.length - 1;
                const isPaid = booking.paymentStatus === 'paid';
                return (
                  <div key={booking.id} style={{ display: 'grid', gridTemplateColumns: '120px 1fr 70px 70px 90px 80px', padding: '12px 16px', alignItems: 'center', borderBottom: isLast ? 'none' : '0.5px solid #f3f4f6' }}>
                    <span style={{ fontSize: '11px', fontFamily: 'monospace', color: '#9ca3af' }}>#{booking.id.slice(0, 8).toUpperCase()}</span>
                    <div>
                      <div style={{ fontSize: '13px', fontWeight: '500', color: '#111827' }}>{booking.user?.name || 'Client agence'}</div>
                      {booking.user?.phone && <div style={{ fontSize: '11px', color: '#9ca3af' }}>{booking.user.phone}</div>}
                      {booking.deliveryAddress && <div style={{ fontSize: '11px', color: '#6b7280' }}>{booking.deliveryAddress.slice(0, 30)}{booking.deliveryAddress.length > 30 ? '...' : ''}</div>}
                    </div>
                    <span style={{ fontSize: '13px', fontWeight: '600', color: '#111827' }}>{booking.weight} kg</span>
                    <span style={{ fontSize: '13px', fontWeight: '700', color: '#16a34a' }}>{booking.price}€</span>
                    <span style={{ fontSize: '11px', color: '#6b7280' }}>
                      {booking.deliveryType === 'home' ? '🏠 Domicile' : '🏢 Agence'}
                    </span>
                    <span style={{ fontSize: '11px', fontWeight: '600', color: isPaid ? '#16a34a' : '#f59e0b' }}>
                      {isPaid ? '✓ Payé' : '⏳ Attente'}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        <div style={{ textAlign: 'center', padding: '4rem', background: '#f9fafb', borderRadius: '16px' }}>
          <div style={{ fontSize: '40px', marginBottom: '12px' }}>🚌</div>
          <p style={{ color: '#374151', fontWeight: '600', marginBottom: '4px' }}>Sélectionnez un voyage</p>
          <p style={{ color: '#9ca3af', fontSize: '13px' }}>Cliquez sur un voyage pour voir ses réservations</p>
        </div>
      )}
    </div>
  );
}