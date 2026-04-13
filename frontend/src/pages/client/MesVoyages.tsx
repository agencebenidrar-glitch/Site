import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { getMyPassengerBookings, downloadTicket } from '../../api/passengerTrips';
import type { PassengerBooking } from '../../api/passengerTrips';

export default function MesVoyages() {
  const [bookings, setBookings] = useState<PassengerBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState<string | null>(null);
  const location = useLocation();

  useEffect(() => {
    setLoading(true);
    getMyPassengerBookings().then(setBookings).finally(() => setLoading(false));
  }, [location]);

  const handleDownloadTicket = async (bookingId: string) => {
    setDownloading(bookingId);
    try {
      await downloadTicket(bookingId);
    } finally {
      setDownloading(null);
    }
  };

  if (loading) return (
    <div style={{ textAlign: 'center', padding: '4rem 0' }}>
      <div style={{ width: '32px', height: '32px', margin: '0 auto', border: '3px solid #e5e7eb', borderTopColor: '#16a34a', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  return (
    <div>
      <div style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ fontSize: '20px', fontWeight: '700', color: '#111827', margin: '0 0 4px' }}>Mes voyages</h2>
        <p style={{ fontSize: '13px', color: '#9ca3af', margin: 0 }}>{bookings.length} réservation(s) de place</p>
      </div>

      {bookings.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '4rem', background: '#f9fafb', borderRadius: '16px' }}>
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>🚌</div>
          <p style={{ color: '#374151', fontWeight: '600', marginBottom: '8px' }}>Aucun voyage réservé</p>
          <p style={{ color: '#9ca3af', fontSize: '14px', marginBottom: '16px' }}>Réservez une place dans nos cars</p>
          <a href="/voyages-personnes" style={{ display: 'inline-block', padding: '10px 20px', background: '#16a34a', color: '#fff', borderRadius: '10px', fontSize: '14px', fontWeight: '600', textDecoration: 'none' }}>
            Voir les voyages disponibles
          </a>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {bookings.map(booking => {
            const trip = booking.trip;
            const isPaid = booking.paymentStatus === 'paid';
            const isConfirmed = booking.status === 'CONFIRMED';
            return (
              <div key={booking.id} style={{ background: '#fff', borderRadius: '16px', border: '0.5px solid #e5e7eb', overflow: 'hidden' }}>
                <div style={{ height: '3px', background: isPaid ? '#16a34a' : '#f59e0b' }} />
                <div style={{ padding: '16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                    <div>
                      <span style={{ fontSize: '10px', fontFamily: 'monospace', color: '#9ca3af', display: 'block', marginBottom: '4px' }}>
                        #{booking.id.slice(0, 8).toUpperCase()}
                      </span>
                      <div style={{ fontSize: '17px', fontWeight: '700', color: '#111827' }}>
                        {trip?.departure} → {trip?.destination}
                      </div>
                      <div style={{ fontSize: '13px', color: '#6b7280', marginTop: '4px' }}>
                        📅 {trip?.departureDate ? new Date(trip.departureDate).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : ''}
                      </div>
                      <div style={{ fontSize: '13px', color: '#6b7280' }}>
                        💺 {booking.seats} place(s) — {booking.totalPrice}€
                      </div>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px' }}>
                      <span style={{ fontSize: '11px', fontWeight: '600', padding: '4px 10px', borderRadius: '20px', background: isPaid ? '#dcfce7' : '#fef3c7', color: isPaid ? '#166534' : '#92400e' }}>
                        {isPaid ? 'Payé' : 'En attente'}
                      </span>
                      {isConfirmed && (
                        <span style={{ fontSize: '11px', fontWeight: '600', padding: '4px 10px', borderRadius: '20px', background: '#eff6ff', color: '#1e40af' }}>
                          Confirmé
                        </span>
                      )}
                    </div>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', paddingTop: '12px', borderTop: '0.5px solid #f3f4f6' }}>
                    {isPaid && (
                      <button
                        onClick={() => handleDownloadTicket(booking.id)}
                        disabled={downloading === booking.id}
                        style={{ fontSize: '12px', color: '#16a34a', background: 'none', border: '0.5px solid #bbf7d0', borderRadius: '6px', cursor: 'pointer', padding: '6px 12px', fontWeight: '600', opacity: downloading === booking.id ? 0.6 : 1 }}>
                        {downloading === booking.id ? '...' : '🎫 Télécharger billet'}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}