import { useEffect, useState } from 'react';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import { getAllTrips, createTrip, updateTripStatus } from '../../api/trips';
import type { Trip } from '../../api/trips';

const statusConfig = {
  PLANNED: { label: 'Planifié', bg: '#dbeafe', text: '#1e40af', dot: '#3b82f6' },
  IN_PROGRESS: { label: 'En cours', bg: '#fef3c7', text: '#92400e', dot: '#f59e0b' },
  COMPLETED: { label: 'Terminé', bg: '#dcfce7', text: '#166534', dot: '#16a34a' },
  CANCELLED: { label: 'Annulé', bg: '#fee2e2', text: '#991b1b', dot: '#ef4444' },
};

export default function AdminCalendar() {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    departure: '', destination: '',
    departureDate: '', maxCapacity: '',
    notes: '', direction: 'france_to_morocco',
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getAllTrips().then(setTrips).finally(() => setLoading(false));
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
      <div style={{ display: 'flex', justifyContent: 'center', gap: '2px', marginTop: '2px', flexWrap: 'wrap' }}>
        {dayTrips.slice(0, 3).map(t => (
          <div key={t.id} style={{
            width: '6px', height: '6px', borderRadius: '50%',
            background: statusConfig[t.status].dot,
          }} />
        ))}
      </div>
    );
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const newTrip = await createTrip({
        departure: form.departure,
        destination: form.destination,
        direction: form.direction,
        departureDate: new Date(form.departureDate).toISOString(),
        maxCapacity: Number(form.maxCapacity),
        notes: form.notes || undefined,
      });
      setTrips(prev => [...prev, newTrip]);
      setShowForm(false);
      setForm({ departure: '', destination: '', departureDate: '', maxCapacity: '', notes: '', direction: 'france_to_morocco' });
      setSelectedDate(new Date(newTrip.departureDate));
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (id: string, status: string) => {
    const updated = await updateTripStatus(id, status);
    setTrips(prev => prev.map(t => t.id === id ? updated : t));
  };

  const inputStyle = {
    width: '100%', padding: '9px 12px',
    border: '1.5px solid #e5e7eb', borderRadius: '8px',
    fontSize: '13px', outline: 'none', boxSizing: 'border-box' as const,
  };

  if (loading) return (
    <div style={{ textAlign: 'center', padding: '4rem 0' }}>
      <div style={{ width: '32px', height: '32px', margin: '0 auto', border: '3px solid #e5e7eb', borderTopColor: '#16a34a', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div>
          <h2 style={{ fontSize: '20px', fontWeight: '700', color: '#111827', margin: '0 0 2px' }}>Calendrier des voyages</h2>
          <p style={{ fontSize: '13px', color: '#9ca3af', margin: 0 }}>{trips.length} voyage(s) planifié(s)</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          style={{
            background: '#16a34a', color: '#fff', border: 'none',
            borderRadius: '10px', padding: '9px 16px',
            fontSize: '13px', fontWeight: '600', cursor: 'pointer',
          }}
        >
          + Nouveau voyage
        </button>
      </div>

      {/* Formulaire création */}
      {showForm && (
        <div style={{
          background: '#fff', borderRadius: '16px',
          border: '0.5px solid #e5e7eb', padding: '20px', marginBottom: '16px',
          animation: 'fadeIn 0.2s ease',
        }}>
          <div style={{ fontSize: '15px', fontWeight: '600', color: '#111827', marginBottom: '16px' }}>
            Nouveau voyage
          </div>
          <form onSubmit={handleCreate}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '10px' }}>
              <div>
                <label style={{ fontSize: '12px', fontWeight: '500', color: '#374151', display: 'block', marginBottom: '4px' }}>Départ</label>
                <input value={form.departure} onChange={e => setForm({ ...form, departure: e.target.value })}
                  placeholder="Paris" required style={inputStyle}
                  onFocus={e => e.target.style.borderColor = '#16a34a'}
                  onBlur={e => e.target.style.borderColor = '#e5e7eb'} />
              </div>
              <div>
                <label style={{ fontSize: '12px', fontWeight: '500', color: '#374151', display: 'block', marginBottom: '4px' }}>Destination</label>
                <input value={form.destination} onChange={e => setForm({ ...form, destination: e.target.value })}
                  placeholder="Oujda" required style={inputStyle}
                  onFocus={e => e.target.style.borderColor = '#16a34a'}
                  onBlur={e => e.target.style.borderColor = '#e5e7eb'} />
              </div>



              <div>
                <label style={{ fontSize: '12px', fontWeight: '500', color: '#374151', display: 'block', marginBottom: '4px' }}>Direction</label>
                <select value={form.direction} onChange={e => setForm({ ...form, direction: e.target.value })}
                  style={{ ...inputStyle }}>
                  <option value="france_to_morocco">France → Maroc</option>
                  <option value="morocco_to_france">Maroc → France</option>
                </select>
              </div>




              <div>
                <label style={{ fontSize: '12px', fontWeight: '500', color: '#374151', display: 'block', marginBottom: '4px' }}>Date de départ</label>
                <input type="datetime-local" value={form.departureDate}
                  onChange={e => setForm({ ...form, departureDate: e.target.value })}
                  required style={inputStyle}
                  onFocus={e => e.target.style.borderColor = '#16a34a'}
                  onBlur={e => e.target.style.borderColor = '#e5e7eb'} />
              </div>
              <div>
                <label style={{ fontSize: '12px', fontWeight: '500', color: '#374151', display: 'block', marginBottom: '4px' }}>Capacité max (kg)</label>
                <input type="number" min="1" value={form.maxCapacity}
                  onChange={e => setForm({ ...form, maxCapacity: e.target.value })}
                  placeholder="500" required style={inputStyle}
                  onFocus={e => e.target.style.borderColor = '#16a34a'}
                  onBlur={e => e.target.style.borderColor = '#e5e7eb'} />
              </div>
            </div>
            <div style={{ marginBottom: '12px' }}>
              <label style={{ fontSize: '12px', fontWeight: '500', color: '#374151', display: 'block', marginBottom: '4px' }}>Notes (optionnel)</label>
              <input value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })}
                placeholder="Départ Gare du Nord..." style={inputStyle}
                onFocus={e => e.target.style.borderColor = '#16a34a'}
                onBlur={e => e.target.style.borderColor = '#e5e7eb'} />
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button type="button" onClick={() => setShowForm(false)}
                style={{ flex: 1, padding: '9px', background: '#f3f4f6', color: '#374151', border: 'none', borderRadius: '8px', fontSize: '13px', fontWeight: '600', cursor: 'pointer' }}>
                Annuler
              </button>
              <button type="submit" disabled={saving}
                style={{ flex: 2, padding: '9px', background: saving ? '#86efac' : '#16a34a', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '13px', fontWeight: '600', cursor: 'pointer' }}>
                {saving ? 'Création...' : 'Créer le voyage'}
              </button>
            </div>
          </form>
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
            .react-calendar__navigation button { font-size: 14px; font-weight: 600; border-radius: 8px; }
            .react-calendar__navigation button:hover { background: #f3f4f6; }
            .react-calendar__month-view__weekdays { font-size: 11px; color: #9ca3af; }
            @keyframes fadeIn { from{opacity:0;transform:translateY(4px)} to{opacity:1;transform:translateY(0)} }
            @keyframes spin { to{transform:rotate(360deg)} }
          `}</style>
          <Calendar
            onChange={(val) => setSelectedDate(val as Date)}
            value={selectedDate}
            tileContent={tileContent}
            locale="fr-FR"
          />
          {/* Légende */}
          <div style={{ display: 'flex', gap: '12px', marginTop: '12px', paddingTop: '12px', borderTop: '0.5px solid #f3f4f6', flexWrap: 'wrap' }}>
            {Object.entries(statusConfig).map(([key, cfg]) => (
              <div key={key} style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: cfg.dot }} />
                <span style={{ fontSize: '11px', color: '#6b7280' }}>{cfg.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Détail du jour sélectionné */}
        <div>
          <div style={{ fontSize: '14px', fontWeight: '600', color: '#111827', marginBottom: '12px' }}>
            {selectedDate.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          </div>

          {selectedTrips.length === 0 ? (
            <div style={{
              background: '#f9fafb', borderRadius: '12px',
              padding: '2rem', textAlign: 'center',
            }}>
              <div style={{ fontSize: '32px', marginBottom: '8px' }}>🚌</div>
              <p style={{ color: '#9ca3af', fontSize: '13px' }}>Aucun voyage ce jour</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {selectedTrips.map(trip => {
                const status = statusConfig[trip.status];
                const remaining = Number(trip.maxCapacity) - Number(trip.currentLoad);
                const pct = Math.round(Number(trip.currentLoad) / Number(trip.maxCapacity) * 100);
                return (
                  <div key={trip.id} style={{
                    background: '#fff', borderRadius: '14px',
                    border: '0.5px solid #e5e7eb', padding: '16px',
                    borderLeft: `4px solid ${status.dot}`,
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                      <div>
                        <div style={{ fontSize: '15px', fontWeight: '700', color: '#111827' }}>
                          {trip.departure} → {trip.destination}
                        </div>
                        <div style={{ fontSize: '12px', color: '#9ca3af', marginTop: '2px' }}>
                          {new Date(trip.departureDate).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                          {trip.driver && ` · ${trip.driver.name}`}
                        </div>
                      </div>
                      <span style={{ fontSize: '11px', fontWeight: '600', padding: '3px 9px', borderRadius: '20px', background: status.bg, color: status.text }}>
                        {status.label}
                      </span>
                    </div>

                    {/* Capacité */}
                    <div style={{ marginBottom: '10px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#6b7280', marginBottom: '5px' }}>
                        <span>Charge : {trip.currentLoad} kg / {trip.maxCapacity} kg</span>
                        <span style={{ fontWeight: '600', color: remaining < 50 ? '#ef4444' : '#16a34a' }}>
                          {remaining} kg disponibles
                        </span>
                      </div>
                      <div style={{ height: '6px', background: '#f3f4f6', borderRadius: '3px', overflow: 'hidden' }}>
                        <div style={{
                          height: '6px', borderRadius: '3px',
                          background: pct > 80 ? '#ef4444' : pct > 50 ? '#f59e0b' : '#16a34a',
                          width: `${pct}%`, transition: 'width 0.4s ease',
                        }} />
                      </div>
                    </div>

                    {trip.notes && (
                      <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '10px', fontStyle: 'italic' }}>
                        📝 {trip.notes}
                      </div>
                    )}

                    <select
                      value={trip.status}
                      onChange={e => handleStatusChange(trip.id, e.target.value)}
                      style={{ fontSize: '12px', padding: '6px 10px', border: '0.5px solid #e5e7eb', borderRadius: '8px', background: '#fff', cursor: 'pointer', outline: 'none', width: '100%' }}
                    >
                      <option value="PLANNED">Planifié</option>
                      <option value="IN_PROGRESS">En cours</option>
                      <option value="COMPLETED">Terminé</option>
                      <option value="CANCELLED">Annulé</option>
                    </select>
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