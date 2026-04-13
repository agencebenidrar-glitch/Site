import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getUpcomingTrips } from '../../api/trips';
import type { Trip } from '../../api/trips';

export default function VoyagesPage() {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [loading, setLoading] = useState(true);
  const [direction, setDirection] = useState<'all' | 'france_to_morocco' | 'morocco_to_france'>('all');

  useEffect(() => {
    getUpcomingTrips().then(setTrips).finally(() => setLoading(false));
  }, []);

  const filtered = direction === 'all' ? trips : trips.filter(t => t.direction === direction);

  return (
    <div style={{ fontFamily: 'Arial, sans-serif' }}>
      <div style={{ background: '#16a34a', padding: '60px 24px', textAlign: 'center', color: '#fff' }}>
        <h1 style={{ fontSize: '36px', fontWeight: '700', marginBottom: '12px' }}>Nos prochains voyages</h1>
        <p style={{ fontSize: '16px', opacity: 0.9 }}>Consultez les départs disponibles et réservez votre place</p>
      </div>

      <div style={{ maxWidth: '900px', margin: '0 auto', padding: '48px 24px' }}>
        <div style={{ display: 'flex', gap: '8px', marginBottom: '32px', justifyContent: 'center' }}>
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
            <p style={{ color: '#9ca3af', fontSize: '14px' }}>Revenez bientôt ou contactez-nous</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {filtered.map(trip => {
              const remaining = Number(trip.maxCapacity) - Number(trip.currentLoad);
              const pct = Math.round(Number(trip.currentLoad) / Number(trip.maxCapacity) * 100);
              const isFull = remaining <= 0;
              return (
                <div key={trip.id} style={{ background: '#fff', borderRadius: '16px', border: '1px solid #e5e7eb', overflow: 'hidden' }}>
                  <div style={{ height: '4px', background: isFull ? '#ef4444' : '#16a34a' }} />
                  <div style={{ padding: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                        <span style={{ fontSize: '20px' }}>{trip.direction === 'france_to_morocco' ? '🇫🇷' : '🇲🇦'}</span>
                        <div style={{ fontSize: '20px', fontWeight: '700', color: '#111827' }}>
                          {trip.departure} → {trip.destination}
                        </div>
                        <span style={{ fontSize: '20px' }}>{trip.direction === 'france_to_morocco' ? '🇲🇦' : '🇫🇷'}</span>
                      </div>
                      <div style={{ fontSize: '14px', color: '#6b7280', marginBottom: '4px' }}>
                        📅 {new Date(trip.departureDate).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })} à {new Date(trip.departureDate).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                      </div>
                      {trip.notes && <div style={{ fontSize: '13px', color: '#9ca3af' }}>📝 {trip.notes}</div>}
                      <div style={{ marginTop: '12px', width: '200px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '4px' }}>
                          <span style={{ color: '#6b7280' }}>Remplissage</span>
                          <span style={{ color: isFull ? '#ef4444' : '#16a34a', fontWeight: '600' }}>
                            {isFull ? 'Complet' : `${remaining} kg disponibles`}
                          </span>
                        </div>
                        <div style={{ height: '6px', background: '#f3f4f6', borderRadius: '3px', overflow: 'hidden' }}>
                          <div style={{ height: '6px', borderRadius: '3px', background: pct > 80 ? '#ef4444' : '#16a34a', width: `${pct}%` }} />
                        </div>
                      </div>
                    </div>
                    <div style={{ textAlign: 'center' }}>
                      {isFull ? (
                        <div style={{ padding: '10px 20px', background: '#fee2e2', color: '#991b1b', borderRadius: '10px', fontSize: '13px', fontWeight: '600' }}>
                          Complet
                        </div>
                      ) : (
                        <Link to="/register"
                          style={{ display: 'block', padding: '12px 24px', background: '#16a34a', color: '#fff', borderRadius: '12px', fontSize: '14px', fontWeight: '700', textDecoration: 'none' }}>
                          Réserver ce départ →
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div style={{ textAlign: 'center', marginTop: '48px', padding: '32px', background: '#f9fafb', borderRadius: '16px' }}>
          <p style={{ color: '#6b7280', marginBottom: '16px', fontSize: '14px' }}>Vous ne trouvez pas le départ souhaité ?</p>
          <Link to="/contact" style={{ color: '#16a34a', fontWeight: '600', textDecoration: 'none', fontSize: '14px' }}>
            Contactez-nous pour un départ sur mesure →
          </Link>
        </div>
      </div>
    </div>
  );
}