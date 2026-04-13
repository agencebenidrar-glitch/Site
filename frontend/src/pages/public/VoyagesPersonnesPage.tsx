import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getUpcomingPassengerTrips } from '../../api/passengerTrips';
import type { PassengerTrip } from '../../api/passengerTrips';
import { useAuth } from '../../context/AuthContext';

export default function VoyagesPersonnesPage() {
  const [trips, setTrips] = useState<PassengerTrip[]>([]);
  const [loading, setLoading] = useState(true);
  const [direction, setDirection] = useState<'all' | 'france_to_morocco' | 'morocco_to_france'>('all');
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    getUpcomingPassengerTrips().then(setTrips).finally(() => setLoading(false));
  }, []);

  const filtered = direction === 'all' ? trips : trips.filter(t => t.direction === direction);

  const handleBook = (trip: PassengerTrip) => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/reserver-place/${trip.id}` } });
    } else {
      navigate(`/reserver-place/${trip.id}`);
    }
  };

  return (
    <div style={{ fontFamily: 'Arial, sans-serif' }}>
      <div style={{ background: '#16a34a', padding: '60px 24px', textAlign: 'center', color: '#fff' }}>
        <div style={{ fontSize: '32px', marginBottom: '12px' }}>🚌</div>
        <h1 style={{ fontSize: '36px', fontWeight: '700', marginBottom: '12px' }}>Voyages de personnes</h1>
        <p style={{ fontSize: '16px', opacity: 0.9 }}>Réservez votre place dans nos cars France ↔ Maroc</p>
      </div>

      <div style={{ maxWidth: '900px', margin: '0 auto', padding: '48px 24px' }}>
        <div style={{ display: 'flex', gap: '8px', marginBottom: '32px', justifyContent: 'center', flexWrap: 'wrap' }}>
          {[
            { key: 'all', label: 'Tous les départs' },
            { key: 'france_to_morocco', label: '🇫🇷 → 🇲🇦 France vers Maroc' },
            { key: 'morocco_to_france', label: '🇲🇦 → 🇫🇷 Maroc vers France' },
          ].map(f => (
            <button key={f.key} onClick={() => setDirection(f.key as any)}
              style={{ padding: '9px 16px', borderRadius: '20px', border: 'none', fontSize: '13px', fontWeight: '500', cursor: 'pointer', background: direction === f.key ? '#16a34a' : '#f3f4f6', color: direction === f.key ? '#fff' : '#374151' }}>
              {f.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '4rem', color: '#9ca3af' }}>Chargement...</div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '4rem', background: '#f9fafb', borderRadius: '16px' }}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>🚌</div>
            <p style={{ color: '#374151', fontWeight: '600', marginBottom: '8px' }}>Aucun voyage disponible</p>
            <p style={{ color: '#9ca3af', fontSize: '14px', marginBottom: '16px' }}>Revenez bientôt ou contactez-nous</p>
            <Link to="/contact" style={{ color: '#16a34a', fontWeight: '600', textDecoration: 'none' }}>Nous contacter →</Link>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {filtered.map(trip => {
              const available = trip.totalSeats - trip.bookedSeats;
              const pct = Math.round(trip.bookedSeats / trip.totalSeats * 100);
              const isFull = available <= 0;
              return (
                <div key={trip.id} style={{ background: '#fff', borderRadius: '16px', border: '1px solid #e5e7eb', overflow: 'hidden' }}>
                  <div style={{ height: '4px', background: isFull ? '#ef4444' : '#16a34a' }} />
                  <div style={{ padding: '24px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                          <span style={{ fontSize: '18px' }}>{trip.direction === 'france_to_morocco' ? '🇫🇷' : '🇲🇦'}</span>
                          <h3 style={{ fontSize: '20px', fontWeight: '700', color: '#111827', margin: 0 }}>
                            {trip.departure} → {trip.destination}
                          </h3>
                          <span style={{ fontSize: '18px' }}>{trip.direction === 'france_to_morocco' ? '🇲🇦' : '🇫🇷'}</span>
                        </div>

                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', marginBottom: '12px' }}>
                          <div style={{ fontSize: '14px', color: '#6b7280' }}>
                            📅 {new Date(trip.departureDate).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                          </div>
                          <div style={{ fontSize: '14px', color: '#6b7280' }}>
                            🕐 {new Date(trip.departureDate).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                          </div>
                        </div>

                        {trip.departureAddress && (
                          <div style={{ fontSize: '13px', color: '#6b7280', marginBottom: '4px' }}>
                            📍 Départ : {trip.departureAddress}
                          </div>
                        )}
                        {trip.arrivalAddress && (
                          <div style={{ fontSize: '13px', color: '#6b7280', marginBottom: '8px' }}>
                            🏁 Arrivée : {trip.arrivalAddress}
                          </div>
                        )}
                        {trip.notes && (
                          <div style={{ fontSize: '13px', color: '#9ca3af', marginBottom: '12px' }}>📝 {trip.notes}</div>
                        )}

                        <div style={{ width: '200px' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '4px' }}>
                            <span style={{ color: '#6b7280' }}>Places disponibles</span>
                            <span style={{ fontWeight: '600', color: isFull ? '#ef4444' : available <= 3 ? '#f59e0b' : '#16a34a' }}>
                              {isFull ? 'Complet' : `${available} / ${trip.totalSeats}`}
                            </span>
                          </div>
                          <div style={{ height: '6px', background: '#f3f4f6', borderRadius: '3px', overflow: 'hidden' }}>
                            <div style={{ height: '6px', borderRadius: '3px', background: pct > 80 ? '#ef4444' : '#16a34a', width: `${pct}%` }} />
                          </div>
                        </div>
                      </div>

                      <div style={{ textAlign: 'center', minWidth: '140px' }}>
                        <div style={{ fontSize: '32px', fontWeight: '800', color: '#16a34a', marginBottom: '4px' }}>
                          {trip.pricePerSeat}€
                        </div>
                        <div style={{ fontSize: '12px', color: '#9ca3af', marginBottom: '12px' }}>par personne</div>
                        {isFull ? (
                          <div style={{ padding: '10px 20px', background: '#fee2e2', color: '#991b1b', borderRadius: '10px', fontSize: '13px', fontWeight: '600' }}>
                            Complet
                          </div>
                        ) : (
                          <button onClick={() => handleBook(trip)}
                            style={{ padding: '12px 24px', background: '#16a34a', color: '#fff', border: 'none', borderRadius: '12px', fontSize: '14px', fontWeight: '700', cursor: 'pointer', width: '100%' }}>
                            Réserver →
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}