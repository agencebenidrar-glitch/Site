import { useEffect, useState } from 'react';
import { getAllPassengerTrips, createPassengerTrip, updatePassengerTripStatus, getTripPassengers } from '../../api/passengerTrips';
import type { PassengerTrip, PassengerBooking } from '../../api/passengerTrips';

export default function AdminPassengerTrips() {
  const [trips, setTrips] = useState<PassengerTrip[]>([]);
  const [selected, setSelected] = useState<PassengerTrip | null>(null);
  const [passengers, setPassengers] = useState<PassengerBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    departure: '', destination: '', direction: 'france_to_morocco',
    departureDate: '', departureTime: '08:00',
    totalSeats: '', pricePerSeat: '',
    departureAddress: '', arrivalAddress: '', notes: '',
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getAllPassengerTrips().then(setTrips).finally(() => setLoading(false));
  }, []);

  const handleSelectTrip = async (trip: PassengerTrip) => {
    setSelected(trip);
    const p = await getTripPassengers(trip.id);
    setPassengers(p);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const departureDate = new Date(`${form.departureDate}T${form.departureTime}`).toISOString();
      const newTrip = await createPassengerTrip({
        departure: form.departure,
        destination: form.destination,
        direction: form.direction as any,
        departureDate: departureDate as any,
        totalSeats: Number(form.totalSeats),
        pricePerSeat: Number(form.pricePerSeat) as any,
        departureAddress: form.departureAddress || undefined,
        arrivalAddress: form.arrivalAddress || undefined,
        notes: form.notes || undefined,
      });
      setTrips(prev => [newTrip, ...prev]);
      setShowForm(false);
      setForm({ departure: '', destination: '', direction: 'france_to_morocco', departureDate: '', departureTime: '08:00', totalSeats: '', pricePerSeat: '', departureAddress: '', arrivalAddress: '', notes: '' });
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (id: string, status: string) => {
    const updated = await updatePassengerTripStatus(id, status);
    setTrips(prev => prev.map(t => t.id === id ? updated : t));
    if (selected?.id === id) setSelected(updated);
  };

  const inputStyle = {
    width: '100%', padding: '9px 12px',
    border: '1.5px solid #e5e7eb', borderRadius: '10px',
    fontSize: '13px', outline: 'none',
    boxSizing: 'border-box' as const,
  };

  const statusColors: Record<string, { bg: string; text: string }> = {
    OPEN: { bg: '#dcfce7', text: '#166534' },
    FULL: { bg: '#fef3c7', text: '#92400e' },
    DEPARTED: { bg: '#dbeafe', text: '#1e40af' },
    CANCELLED: { bg: '#fee2e2', text: '#991b1b' },
  };

  const totalRevenue = passengers.filter(p => p.paymentStatus === 'paid').reduce((s, p) => s + Number(p.totalPrice), 0);
  const totalSeatsBooked = passengers.reduce((s, p) => s + p.seats, 0);

  if (loading) return (
    <div style={{ textAlign: 'center', padding: '4rem 0' }}>
      <div style={{ width: '32px', height: '32px', margin: '0 auto', border: '3px solid #e5e7eb', borderTopColor: '#16a34a', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  return (
    <div style={{ display: 'grid', gridTemplateColumns: selected ? '340px 1fr' : '1fr', gap: '16px', alignItems: 'start' }}>

      {/* Liste voyages */}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h2 style={{ fontSize: '18px', fontWeight: '700', color: '#111827', margin: 0 }}>Voyages personnes</h2>
          <button onClick={() => setShowForm(!showForm)}
            style={{ background: '#16a34a', color: '#fff', border: 'none', borderRadius: '10px', padding: '8px 14px', fontSize: '13px', fontWeight: '600', cursor: 'pointer' }}>
            + Créer
          </button>
        </div>

        {/* Formulaire création */}
        {showForm && (
          <form onSubmit={handleCreate} style={{ background: '#fff', borderRadius: '16px', border: '0.5px solid #e5e7eb', padding: '20px', marginBottom: '16px' }}>
            <div style={{ fontSize: '14px', fontWeight: '600', color: '#111827', marginBottom: '14px' }}>Nouveau voyage</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div style={{ display: 'flex', gap: '10px' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ fontSize: '11px', fontWeight: '500', color: '#374151', display: 'block', marginBottom: '4px' }}>Ville départ *</label>
                  <input required value={form.departure} onChange={e => setForm({ ...form, departure: e.target.value })} placeholder="Paris" style={inputStyle} onFocus={e => e.target.style.borderColor = '#16a34a'} onBlur={e => e.target.style.borderColor = '#e5e7eb'} />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ fontSize: '11px', fontWeight: '500', color: '#374151', display: 'block', marginBottom: '4px' }}>Ville arrivée *</label>
                  <input required value={form.destination} onChange={e => setForm({ ...form, destination: e.target.value })} placeholder="Oujda" style={inputStyle} onFocus={e => e.target.style.borderColor = '#16a34a'} onBlur={e => e.target.style.borderColor = '#e5e7eb'} />
                </div>
              </div>
              <div>
                <label style={{ fontSize: '11px', fontWeight: '500', color: '#374151', display: 'block', marginBottom: '4px' }}>Direction *</label>
                <select value={form.direction} onChange={e => setForm({ ...form, direction: e.target.value })} style={inputStyle}>
                  <option value="france_to_morocco">France → Maroc</option>
                  <option value="morocco_to_france">Maroc → France</option>
                </select>
              </div>
              <div style={{ display: 'flex', gap: '10px' }}>
                <div style={{ flex: 2 }}>
                  <label style={{ fontSize: '11px', fontWeight: '500', color: '#374151', display: 'block', marginBottom: '4px' }}>Date départ *</label>
                  <input required type="date" value={form.departureDate} onChange={e => setForm({ ...form, departureDate: e.target.value })} style={inputStyle} onFocus={e => e.target.style.borderColor = '#16a34a'} onBlur={e => e.target.style.borderColor = '#e5e7eb'} />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ fontSize: '11px', fontWeight: '500', color: '#374151', display: 'block', marginBottom: '4px' }}>Heure *</label>
                  <input required type="time" value={form.departureTime} onChange={e => setForm({ ...form, departureTime: e.target.value })} style={inputStyle} onFocus={e => e.target.style.borderColor = '#16a34a'} onBlur={e => e.target.style.borderColor = '#e5e7eb'} />
                </div>
              </div>
              <div style={{ display: 'flex', gap: '10px' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ fontSize: '11px', fontWeight: '500', color: '#374151', display: 'block', marginBottom: '4px' }}>Nb places *</label>
                  <input required type="number" min="1" value={form.totalSeats} onChange={e => setForm({ ...form, totalSeats: e.target.value })} placeholder="50" style={inputStyle} onFocus={e => e.target.style.borderColor = '#16a34a'} onBlur={e => e.target.style.borderColor = '#e5e7eb'} />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ fontSize: '11px', fontWeight: '500', color: '#374151', display: 'block', marginBottom: '4px' }}>Prix/place (€) *</label>
                  <input required type="number" min="1" value={form.pricePerSeat} onChange={e => setForm({ ...form, pricePerSeat: e.target.value })} placeholder="80" style={inputStyle} onFocus={e => e.target.style.borderColor = '#16a34a'} onBlur={e => e.target.style.borderColor = '#e5e7eb'} />
                </div>
              </div>
              <div>
                <label style={{ fontSize: '11px', fontWeight: '500', color: '#374151', display: 'block', marginBottom: '4px' }}>Lieu de départ précis</label>
                <input value={form.departureAddress} onChange={e => setForm({ ...form, departureAddress: e.target.value })} placeholder="37 Bd Voltaire, Asnières-sur-Seine" style={inputStyle} onFocus={e => e.target.style.borderColor = '#16a34a'} onBlur={e => e.target.style.borderColor = '#e5e7eb'} />
              </div>
              <div>
                <label style={{ fontSize: '11px', fontWeight: '500', color: '#374151', display: 'block', marginBottom: '4px' }}>Lieu d'arrivée précis</label>
                <input value={form.arrivalAddress} onChange={e => setForm({ ...form, arrivalAddress: e.target.value })} placeholder="Gare routière Oujda" style={inputStyle} onFocus={e => e.target.style.borderColor = '#16a34a'} onBlur={e => e.target.style.borderColor = '#e5e7eb'} />
              </div>
              <div>
                <label style={{ fontSize: '11px', fontWeight: '500', color: '#374151', display: 'block', marginBottom: '4px' }}>Notes</label>
                <input value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} placeholder="Car confortable, climatisé..." style={inputStyle} onFocus={e => e.target.style.borderColor = '#16a34a'} onBlur={e => e.target.style.borderColor = '#e5e7eb'} />
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button type="button" onClick={() => setShowForm(false)} style={{ flex: 1, padding: '9px', background: '#f3f4f6', border: 'none', borderRadius: '8px', fontSize: '13px', cursor: 'pointer', color: '#374151' }}>Annuler</button>
                <button type="submit" disabled={saving} style={{ flex: 2, padding: '9px', background: saving ? '#86efac' : '#16a34a', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '13px', fontWeight: '600', cursor: 'pointer' }}>
                  {saving ? 'Création...' : 'Créer le voyage'}
                </button>
              </div>
            </div>
          </form>
        )}

        {/* Liste */}
        {trips.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem', background: '#f9fafb', borderRadius: '12px', color: '#9ca3af', fontSize: '13px' }}>
            Aucun voyage créé
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {trips.map(trip => {
              const remaining = trip.totalSeats - trip.bookedSeats;
              const pct = Math.round(trip.bookedSeats / trip.totalSeats * 100);
              const sc = statusColors[trip.status] || statusColors.OPEN;
              const isSelected = selected?.id === trip.id;
              return (
                <div key={trip.id} onClick={() => handleSelectTrip(trip)}
                  style={{ borderRadius: '12px', border: isSelected ? '2px solid #16a34a' : '0.5px solid #e5e7eb', padding: '14px', cursor: 'pointer', background: isSelected ? '#f0fdf4' : '#fff', transition: 'all 0.2s' } as any}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                    <div>
                      <div style={{ fontSize: '13px', fontWeight: '700', color: '#111827' }}>{trip.departure} → {trip.destination}</div>
                      <div style={{ fontSize: '11px', color: '#9ca3af', marginTop: '2px' }}>
                        {new Date(trip.departureDate).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })} · {new Date(trip.departureDate).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                      </div>
                      <div style={{ fontSize: '12px', color: '#16a34a', fontWeight: '700', marginTop: '4px' }}>{trip.pricePerSeat}€/place</div>
                    </div>
                    <span style={{ fontSize: '10px', fontWeight: '600', padding: '3px 8px', borderRadius: '20px', background: sc.bg, color: sc.text }}>
                      {trip.status}
                    </span>
                  </div>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', marginBottom: '3px' }}>
                      <span style={{ color: '#6b7280' }}>{trip.bookedSeats} / {trip.totalSeats} places</span>
                      <span style={{ color: remaining === 0 ? '#ef4444' : '#16a34a', fontWeight: '600' }}>{remaining} dispo</span>
                    </div>
                    <div style={{ height: '4px', background: '#f3f4f6', borderRadius: '2px', overflow: 'hidden' }}>
                      <div style={{ height: '4px', borderRadius: '2px', background: pct > 80 ? '#ef4444' : '#16a34a', width: `${pct}%` }} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Détail voyage sélectionné */}
      {selected && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
            <div>
              <h2 style={{ fontSize: '18px', fontWeight: '700', color: '#111827', margin: '0 0 4px' }}>
                {selected.departure} → {selected.destination}
              </h2>
              <p style={{ fontSize: '13px', color: '#9ca3af', margin: 0 }}>
                {new Date(selected.departureDate).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })} à {new Date(selected.departureDate).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <select value={selected.status} onChange={e => handleStatusChange(selected.id, e.target.value)}
                style={{ fontSize: '12px', padding: '7px 10px', border: '0.5px solid #e5e7eb', borderRadius: '8px', background: '#fff', cursor: 'pointer', outline: 'none' }}>
                <option value="OPEN">Ouvert</option>
                <option value="FULL">Complet</option>
                <option value="DEPARTED">Parti</option>
                <option value="CANCELLED">Annulé</option>
              </select>
              <button onClick={() => setSelected(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af', fontSize: '18px' }}>✕</button>
            </div>
          </div>

          {/* Stats */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px', marginBottom: '16px' }}>
            {[
              { label: 'Passagers', value: passengers.length, color: '#111827', bg: '#f9fafb' },
              { label: 'Places réservées', value: `${totalSeatsBooked}/${selected.totalSeats}`, color: '#2563eb', bg: '#eff6ff' },
              { label: 'Revenus', value: `${totalRevenue}€`, color: '#16a34a', bg: '#f0fdf4' },
              { label: 'Prix/place', value: `${selected.pricePerSeat}€`, color: '#d97706', bg: '#fffbeb' },
            ].map(s => (
              <div key={s.label} style={{ background: s.bg, borderRadius: '10px', padding: '12px', border: '0.5px solid #e5e7eb' }}>
                <div style={{ fontSize: '10px', color: '#9ca3af', marginBottom: '4px' }}>{s.label}</div>
                <div style={{ fontSize: '18px', fontWeight: '700', color: s.color }}>{s.value}</div>
              </div>
            ))}
          </div>

          {/* Liste passagers */}
          {passengers.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem', background: '#f9fafb', borderRadius: '12px' }}>
              <div style={{ fontSize: '32px', marginBottom: '8px' }}>👥</div>
              <p style={{ color: '#9ca3af', fontSize: '13px' }}>Aucun passager pour ce voyage</p>
            </div>
          ) : (
            <div style={{ background: '#fff', borderRadius: '16px', border: '0.5px solid #e5e7eb', overflow: 'hidden' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '120px 1fr 60px 60px 80px', padding: '10px 16px', background: '#f9fafb', borderBottom: '0.5px solid #e5e7eb' }}>
                {['Réf', 'Passager', 'Places', 'Prix', 'Statut'].map(h => (
                  <span key={h} style={{ fontSize: '11px', fontWeight: '600', color: '#9ca3af', textTransform: 'uppercase' }}>{h}</span>
                ))}
              </div>
              {passengers.map((p, i) => {
                const isPaid = p.paymentStatus === 'paid';
                const isLast = i === passengers.length - 1;
                const name = p.user?.name || p.passengerName || '—';
                const phone = p.user?.phone || p.passengerPhone || '—';
                return (
                  <div key={p.id} style={{ display: 'grid', gridTemplateColumns: '120px 1fr 60px 60px 80px', padding: '12px 16px', alignItems: 'center', borderBottom: isLast ? 'none' : '0.5px solid #f3f4f6' }}>
                    <span style={{ fontSize: '11px', fontFamily: 'monospace', color: '#9ca3af' }}>#{p.id.slice(0, 8).toUpperCase()}</span>
                    <div>
                      <div style={{ fontSize: '13px', fontWeight: '500', color: '#111827' }}>{name}</div>
                      <div style={{ fontSize: '11px', color: '#9ca3af' }}>{phone}</div>
                      {p.passengerIdNumber && <div style={{ fontSize: '11px', color: '#9ca3af' }}>ID: {p.passengerIdNumber}</div>}
                    </div>
                    <span style={{ fontSize: '13px', fontWeight: '600', color: '#111827' }}>{p.seats}</span>
                    <span style={{ fontSize: '13px', fontWeight: '700', color: '#16a34a' }}>{p.totalPrice}€</span>
                    <span style={{ fontSize: '11px', fontWeight: '600', color: isPaid ? '#16a34a' : '#f59e0b' }}>
                      {isPaid ? '✓ Payé' : '⏳ Attente'}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}