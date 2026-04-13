import { useEffect, useState } from 'react';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import { getUpcomingTrips } from '../../api/trips';
import type { Trip } from '../../api/trips';

export default function ClientCalendar() {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getUpcomingTrips().then(setTrips).finally(() => setLoading(false));
  }, []);

  const tripsOnDate = (date: Date) =>
    trips.filter(t => {
      const d = new Date(t.departureDate);
      return d.getFullYear() === date.getFullYear() &&
        d.getMonth() === date.getMonth() &&
        d.getDate() === date.getDate();
    });

  const selectedTrips = tripsOnDate(selectedDate);

  const tileContent = ({ date }: { date: Date }) => {
    const dayTrips = tripsOnDate(date);
    if (dayTrips.length === 0) return null;
    return (
      <div style={{ display: 'flex', justifyContent: 'center', marginTop: '2px' }}>
        <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#16a34a' }} />
      </div>
    );
  };

  const tileClassName = ({ date }: { date: Date }) => {
    return tripsOnDate(date).length > 0 ? 'has-trip' : '';
  };

  if (loading) return (
    <div style={{ textAlign: 'center', padding: '4rem 0' }}>
      <div style={{ width: '32px', height: '32px', margin: '0 auto', border: '3px solid #e5e7eb', borderTopColor: '#16a34a', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  const nextTrip = trips[0];

  return (
    <div>
      <h2 style={{ fontSize: '20px', fontWeight: '700', color: '#111827', margin: '0 0 6px' }}>
        Prochains départs
      </h2>
      <p style={{ fontSize: '13px', color: '#9ca3af', margin: '0 0 1.5rem' }}>
        Consultez les dates de départ disponibles
      </p>

      {/* Prochain départ */}
      {nextTrip && (
        <div style={{
          background: 'linear-gradient(135deg, #16a34a, #15803d)',
          borderRadius: '16px', padding: '20px',
          marginBottom: '1.5rem', color: '#fff',
        }}>
          <div style={{ fontSize: '11px', opacity: 0.8, marginBottom: '6px', fontWeight: '600', letterSpacing: '0.05em' }}>
            PROCHAIN DÉPART
          </div>
          <div style={{ fontSize: '22px', fontWeight: '700', marginBottom: '4px' }}>
            {nextTrip.departure} → {nextTrip.destination}
          </div>
          <div style={{ fontSize: '14px', opacity: 0.9, marginBottom: '12px' }}>
            {new Date(nextTrip.departureDate).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
            {' à '}
            {new Date(nextTrip.departureDate).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
          </div>
          <div style={{ display: 'flex', gap: '16px' }}>
            <div style={{ background: 'rgba(255,255,255,0.2)', borderRadius: '10px', padding: '8px 14px' }}>
              <div style={{ fontSize: '10px', opacity: 0.8 }}>Capacité restante</div>
              <div style={{ fontSize: '16px', fontWeight: '700' }}>
                {Number(nextTrip.maxCapacity) - Number(nextTrip.currentLoad)} kg
              </div>
            </div>
            {nextTrip.notes && (
              <div style={{ background: 'rgba(255,255,255,0.2)', borderRadius: '10px', padding: '8px 14px' }}>
                <div style={{ fontSize: '10px', opacity: 0.8 }}>Info</div>
                <div style={{ fontSize: '13px', fontWeight: '500' }}>{nextTrip.notes}</div>
              </div>
            )}
          </div>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', alignItems: 'start' }}>
        {/* Calendrier */}
        <div style={{ background: '#fff', borderRadius: '16px', border: '0.5px solid #e5e7eb', padding: '16px' }}>
          <style>{`
            .react-calendar { width: 100%; border: none; font-family: var(--font-sans); }
            .react-calendar__tile { border-radius: 8px; padding: 8px 4px; font-size: 13px; }
            .react-calendar__tile--active { background: #16a34a !important; color: white !important; }
            .react-calendar__tile--now { background: #f0fdf4; color: #16a34a; font-weight: 600; }
            .react-calendar__tile:hover { background: #f3f4f6; }
            .react-calendar__tile.has-trip { font-weight: 600; color: #16a34a; }
            .react-calendar__navigation button { font-size: 14px; font-weight: 600; border-radius: 8px; }
            .react-calendar__navigation button:hover { background: #f3f4f6; }
            .react-calendar__month-view__weekdays { font-size: 11px; color: #9ca3af; }
            @keyframes spin{to{transform:rotate(360deg)}}
          `}</style>
          <Calendar
            onChange={(val) => setSelectedDate(val as Date)}
            value={selectedDate}
            tileContent={tileContent}
            tileClassName={tileClassName}
            locale="fr-FR"
          />
        </div>

        {/* Voyages du jour */}
        <div>
          <div style={{ fontSize: '14px', fontWeight: '600', color: '#111827', marginBottom: '12px' }}>
            {selectedDate.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}
          </div>

          {selectedTrips.length === 0 ? (
            <div style={{ background: '#f9fafb', borderRadius: '12px', padding: '2rem', textAlign: 'center' }}>
              <div style={{ fontSize: '32px', marginBottom: '8px' }}>📅</div>
              <p style={{ color: '#9ca3af', fontSize: '13px' }}>Pas de départ ce jour</p>
              <p style={{ color: '#d1d5db', fontSize: '12px', marginTop: '4px' }}>Sélectionnez une date avec un point vert</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {selectedTrips.map(trip => {
                const remaining = Number(trip.maxCapacity) - Number(trip.currentLoad);
                const pct = Math.round(Number(trip.currentLoad) / Number(trip.maxCapacity) * 100);
                return (
                  <div key={trip.id} style={{
                    background: '#fff', borderRadius: '14px',
                    border: '0.5px solid #e5e7eb', padding: '16px',
                    borderLeft: '4px solid #16a34a',
                  }}>
                    <div style={{ fontSize: '16px', fontWeight: '700', color: '#111827', marginBottom: '4px' }}>
                      {trip.departure} → {trip.destination}
                    </div>
                    <div style={{ fontSize: '13px', color: '#6b7280', marginBottom: '12px' }}>
                      Départ à {new Date(trip.departureDate).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                    </div>

                    <div style={{ marginBottom: '10px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#6b7280', marginBottom: '5px' }}>
                        <span>Remplissage</span>
                        <span style={{ fontWeight: '600', color: remaining < 50 ? '#ef4444' : '#16a34a' }}>
                          {remaining} kg disponibles
                        </span>
                      </div>
                      <div style={{ height: '6px', background: '#f3f4f6', borderRadius: '3px', overflow: 'hidden' }}>
                        <div style={{
                          height: '6px', borderRadius: '3px',
                          background: pct > 80 ? '#ef4444' : pct > 50 ? '#f59e0b' : '#16a34a',
                          width: `${pct}%`,
                        }} />
                      </div>
                    </div>

                    {trip.notes && (
                      <div style={{ fontSize: '12px', color: '#6b7280', fontStyle: 'italic' }}>
                        📝 {trip.notes}
                      </div>
                    )}

                    {remaining <= 0 && (
                      <div style={{
                        marginTop: '10px', padding: '8px 12px',
                        background: '#fee2e2', borderRadius: '8px',
                        fontSize: '12px', fontWeight: '600', color: '#991b1b', textAlign: 'center',
                      }}>
                        Complet — prochain voyage disponible bientôt
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}