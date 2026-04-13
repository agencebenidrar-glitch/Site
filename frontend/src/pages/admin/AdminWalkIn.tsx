import { useState, useEffect } from 'react';
import { getUpcomingTrips } from '../../api/trips';
import type { Trip } from '../../api/trips';
import api from '../../api/axios';

type PickupType = 'pickup' | 'drop';
type DeliveryType = 'home' | 'agency';

export default function AdminWalkIn() {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [form, setForm] = useState({
    clientName: '',
    clientPhone: '',
    clientEmail: '',
    weight: '',
    pickupType: 'drop' as PickupType,
    deliveryType: 'agency' as DeliveryType,
    pickupAddress: '',
    deliveryAddress: '',
    tripId: '',
    notes: '',
    paidOnSpot: true,
    direction: 'france_to_morocco',
  });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState('');

  const pricePerKg = 2;
  const pickupFee = form.pickupType === 'pickup' ? 15 : 0;
  const deliveryFee = form.deliveryType === 'home' ? 10 : 0;
  const totalPrice = form.weight ? Number(form.weight) * pricePerKg + pickupFee + deliveryFee : 0;

  useEffect(() => {
    getUpcomingTrips().then(setTrips);
  }, []);

  const filteredTrips = trips.filter(t => t.direction === form.direction);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/bookings/walk-in', {
        clientName: form.clientName,
        clientPhone: form.clientPhone,
        clientEmail: form.clientEmail || undefined,
        weight: Number(form.weight),
        pickupType: form.pickupType,
        deliveryType: form.deliveryType,
        pickupAddress: form.pickupAddress || undefined,
        deliveryAddress: form.deliveryAddress || undefined,
        tripId: form.tripId || undefined,
        notes: form.notes || undefined,
        paidOnSpot: form.paidOnSpot,
      });
      setResult(res.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erreur lors de la création');
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = async () => {
    if (!result) return;
    try {
      const res = await api.get(`/bookings/${result.id}/pdf?walkIn=true&clientName=${encodeURIComponent(result.walkInClient?.name || '')}&clientPhone=${encodeURIComponent(result.walkInClient?.phone || '')}`, {
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `recu-agence-${result.id.slice(0, 8).toUpperCase()}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Erreur PDF', err);
    }
  };

  const handleReset = () => {
    setResult(null);
    setForm({
      clientName: '', clientPhone: '', clientEmail: '',
      weight: '', pickupType: 'drop', deliveryType: 'agency',
      pickupAddress: '', deliveryAddress: '', tripId: '',
      notes: '', paidOnSpot: true, direction: 'france_to_morocco',
    });
  };

  const inputStyle = {
    width: '100%', padding: '10px 12px',
    border: '1.5px solid #e5e7eb', borderRadius: '10px',
    fontSize: '13px', outline: 'none',
    boxSizing: 'border-box' as const,
    transition: 'border-color 0.2s',
  };

  const cardStyle = {
    background: '#fff', borderRadius: '16px',
    border: '0.5px solid #e5e7eb', padding: '20px', marginBottom: '12px',
  };

  if (result) {
    const trip = trips.find(t => t.id === result.tripId);
    return (
      <div style={{ maxWidth: '560px', margin: '0 auto' }}>
        <div style={{ background: '#f0fdf4', borderRadius: '16px', border: '0.5px solid #bbf7d0', padding: '24px', textAlign: 'center', marginBottom: '16px' }}>
          <div style={{ fontSize: '48px', marginBottom: '12px' }}>✅</div>
          <div style={{ fontSize: '18px', fontWeight: '700', color: '#166534', marginBottom: '4px' }}>Réservation créée !</div>
          <div style={{ fontSize: '13px', color: '#16a34a' }}>#{result.id.slice(0, 8).toUpperCase()}</div>
        </div>

        <div style={cardStyle}>
          <div style={{ fontSize: '14px', fontWeight: '600', color: '#111827', marginBottom: '14px' }}>Récapitulatif</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {[
              { label: 'Client', value: result.walkInClient?.name },
              { label: 'Téléphone', value: result.walkInClient?.phone },
              ...(result.walkInClient?.email ? [{ label: 'Email', value: result.walkInClient.email }] : []),
              { label: 'Poids', value: `${result.weight} kg` },
              { label: 'Prix', value: `${result.price}€` },
              { label: 'Paiement', value: result.paymentStatus === 'paid' ? 'Payé en agence' : 'Non payé' },
              ...(trip ? [{ label: 'Voyage', value: `${trip.departure} → ${trip.destination}` }] : []),
            ].map(item => (
              <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 12px', background: '#f9fafb', borderRadius: '8px' }}>
                <span style={{ fontSize: '12px', color: '#6b7280' }}>{item.label}</span>
                <span style={{ fontSize: '12px', fontWeight: '600', color: '#111827' }}>{item.value}</span>
              </div>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <button onClick={handleReset}
            style={{ flex: 1, padding: '13px', background: '#f3f4f6', color: '#374151', border: 'none', borderRadius: '12px', fontSize: '14px', fontWeight: '600', cursor: 'pointer' }}>
            Nouvelle réservation
          </button>
          <button onClick={handlePrint}
            style={{ flex: 2, padding: '13px', background: '#16a34a', color: '#fff', border: 'none', borderRadius: '12px', fontSize: '14px', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
            🖨 Imprimer le reçu PDF
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '680px', margin: '0 auto' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ fontSize: '20px', fontWeight: '700', color: '#111827', margin: '0 0 4px' }}>Réservation en agence</h2>
        <p style={{ fontSize: '13px', color: '#9ca3af', margin: 0 }}>Client sans compte — remplissez le formulaire et imprimez le reçu</p>
      </div>

      <form onSubmit={handleSubmit}>
        {/* Infos client */}
        <div style={cardStyle}>
          <div style={{ fontSize: '14px', fontWeight: '600', color: '#111827', marginBottom: '14px' }}>Informations client</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            <div>
              <label style={{ fontSize: '12px', fontWeight: '500', color: '#374151', display: 'block', marginBottom: '4px' }}>Nom complet *</label>
              <input required value={form.clientName} onChange={e => setForm({ ...form, clientName: e.target.value })}
                placeholder="Mohammed Dupont" style={inputStyle}
                onFocus={e => e.target.style.borderColor = '#16a34a'} onBlur={e => e.target.style.borderColor = '#e5e7eb'} />
            </div>
            <div>
              <label style={{ fontSize: '12px', fontWeight: '500', color: '#374151', display: 'block', marginBottom: '4px' }}>Téléphone *</label>
              <input required value={form.clientPhone} onChange={e => setForm({ ...form, clientPhone: e.target.value })}
                placeholder="06 12 34 56 78" style={inputStyle}
                onFocus={e => e.target.style.borderColor = '#16a34a'} onBlur={e => e.target.style.borderColor = '#e5e7eb'} />
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
              <label style={{ fontSize: '12px', fontWeight: '500', color: '#374151', display: 'block', marginBottom: '4px' }}>Email (optionnel)</label>
              <input type="email" value={form.clientEmail} onChange={e => setForm({ ...form, clientEmail: e.target.value })}
                placeholder="client@exemple.com" style={inputStyle}
                onFocus={e => e.target.style.borderColor = '#16a34a'} onBlur={e => e.target.style.borderColor = '#e5e7eb'} />
            </div>
          </div>
        </div>

        {/* Direction et voyage */}
        <div style={cardStyle}>
          <div style={{ fontSize: '14px', fontWeight: '600', color: '#111827', marginBottom: '14px' }}>Voyage</div>
          <div style={{ display: 'flex', gap: '10px', marginBottom: '12px' }}>
            {[
              { key: 'france_to_morocco', label: 'France → Maroc' },
              { key: 'morocco_to_france', label: 'Maroc → France' },
            ].map(opt => (
              <div key={opt.key} onClick={() => setForm({ ...form, direction: opt.key, tripId: '' })}
                style={{ flex: 1, padding: '10px', border: form.direction === opt.key ? '2px solid #16a34a' : '1.5px solid #e5e7eb', borderRadius: '10px', cursor: 'pointer', background: form.direction === opt.key ? '#f0fdf4' : '#fff', textAlign: 'center', fontSize: '13px', fontWeight: '500', color: form.direction === opt.key ? '#166534' : '#374151' }}>
                {opt.label}
              </div>
            ))}
          </div>
          <div>
            <label style={{ fontSize: '12px', fontWeight: '500', color: '#374151', display: 'block', marginBottom: '4px' }}>Voyage (optionnel)</label>
            <select value={form.tripId} onChange={e => setForm({ ...form, tripId: e.target.value })} style={{ ...inputStyle }}>
              <option value="">— Sélectionner un voyage —</option>
              {filteredTrips.map(t => {
                const remaining = Number(t.maxCapacity) - Number(t.currentLoad);
                return (
                  <option key={t.id} value={t.id} disabled={remaining <= 0}>
                    {t.departure} → {t.destination} — {new Date(t.departureDate).toLocaleDateString('fr-FR')} ({remaining} kg dispo)
                  </option>
                );
              })}
            </select>
          </div>
        </div>

        {/* Bagage */}
        <div style={cardStyle}>
          <div style={{ fontSize: '14px', fontWeight: '600', color: '#111827', marginBottom: '14px' }}>Bagage</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            <div>
              <label style={{ fontSize: '12px', fontWeight: '500', color: '#374151', display: 'block', marginBottom: '4px' }}>Poids (kg) *</label>
              <input required type="number" min="1" value={form.weight} onChange={e => setForm({ ...form, weight: e.target.value })}
                placeholder="20" style={inputStyle}
                onFocus={e => e.target.style.borderColor = '#16a34a'} onBlur={e => e.target.style.borderColor = '#e5e7eb'} />
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-end' }}>
              <div style={{ background: '#f0fdf4', borderRadius: '10px', padding: '10px 14px', width: '100%', textAlign: 'center' }}>
                <div style={{ fontSize: '11px', color: '#166534', marginBottom: '2px' }}>Prix estimé</div>
                <div style={{ fontSize: '20px', fontWeight: '700', color: '#16a34a' }}>{totalPrice}€</div>
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginTop: '12px' }}>
            <div>
              <label style={{ fontSize: '12px', fontWeight: '500', color: '#374151', display: 'block', marginBottom: '4px' }}>Prise en charge</label>
              <select value={form.pickupType} onChange={e => setForm({ ...form, pickupType: e.target.value as PickupType })} style={inputStyle}>
                <option value="drop">Dépôt en agence (gratuit)</option>
                <option value="pickup">Ramassage domicile (+15€)</option>
              </select>
            </div>
            <div>
              <label style={{ fontSize: '12px', fontWeight: '500', color: '#374151', display: 'block', marginBottom: '4px' }}>Livraison</label>
              <select value={form.deliveryType} onChange={e => setForm({ ...form, deliveryType: e.target.value as DeliveryType })} style={inputStyle}>
                <option value="agency">Récupération agence (gratuit)</option>
                <option value="home">Livraison domicile (+10€)</option>
              </select>
            </div>
          </div>

          {form.pickupType === 'pickup' && (
            <div style={{ marginTop: '10px' }}>
              <label style={{ fontSize: '12px', fontWeight: '500', color: '#374151', display: 'block', marginBottom: '4px' }}>Adresse ramassage</label>
              <input value={form.pickupAddress} onChange={e => setForm({ ...form, pickupAddress: e.target.value })}
                placeholder="12 rue de Paris, 75001 Paris" style={inputStyle}
                onFocus={e => e.target.style.borderColor = '#16a34a'} onBlur={e => e.target.style.borderColor = '#e5e7eb'} />
            </div>
          )}

          {form.deliveryType === 'home' && (
            <div style={{ marginTop: '10px' }}>
              <label style={{ fontSize: '12px', fontWeight: '500', color: '#374151', display: 'block', marginBottom: '4px' }}>Adresse livraison</label>
              <input value={form.deliveryAddress} onChange={e => setForm({ ...form, deliveryAddress: e.target.value })}
                placeholder="5 rue Hassan II, Oujda" style={inputStyle}
                onFocus={e => e.target.style.borderColor = '#16a34a'} onBlur={e => e.target.style.borderColor = '#e5e7eb'} />
            </div>
          )}

          <div style={{ marginTop: '10px' }}>
            <label style={{ fontSize: '12px', fontWeight: '500', color: '#374151', display: 'block', marginBottom: '4px' }}>Notes (optionnel)</label>
            <input value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })}
              placeholder="Informations supplémentaires..." style={inputStyle}
              onFocus={e => e.target.style.borderColor = '#16a34a'} onBlur={e => e.target.style.borderColor = '#e5e7eb'} />
          </div>
        </div>

        {/* Paiement */}
        <div style={cardStyle}>
          <div style={{ fontSize: '14px', fontWeight: '600', color: '#111827', marginBottom: '14px' }}>Paiement en agence</div>
          <div style={{ display: 'flex', gap: '10px' }}>
            {[
              { paid: true, label: 'Payé maintenant', sub: 'Client a payé en espèces', icon: '✅' },
              { paid: false, label: 'Non payé', sub: 'Paiement à récupérer', icon: '⏳' },
            ].map(opt => (
              <div key={String(opt.paid)} onClick={() => setForm({ ...form, paidOnSpot: opt.paid })}
                style={{ flex: 1, padding: '14px 12px', border: form.paidOnSpot === opt.paid ? '2px solid #16a34a' : '1.5px solid #e5e7eb', borderRadius: '12px', cursor: 'pointer', background: form.paidOnSpot === opt.paid ? '#f0fdf4' : '#fff', textAlign: 'center', transition: 'all 0.2s' }}>
                <div style={{ fontSize: '20px', marginBottom: '4px' }}>{opt.icon}</div>
                <div style={{ fontSize: '13px', fontWeight: '600', color: form.paidOnSpot === opt.paid ? '#166534' : '#374151' }}>{opt.label}</div>
                <div style={{ fontSize: '11px', color: '#9ca3af', marginTop: '2px' }}>{opt.sub}</div>
              </div>
            ))}
          </div>
        </div>

        {error && (
          <div style={{ background: '#fef2f2', border: '0.5px solid #fecaca', color: '#b91c1c', borderRadius: '10px', padding: '10px 14px', fontSize: '13px', marginBottom: '12px' }}>
            ⚠ {error}
          </div>
        )}

        <button type="submit" disabled={loading}
          style={{ width: '100%', padding: '14px', background: loading ? '#86efac' : '#16a34a', color: '#fff', border: 'none', borderRadius: '12px', fontSize: '15px', fontWeight: '600', cursor: loading ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
          {loading ? (
            <><span style={{ display: 'inline-block', width: '14px', height: '14px', border: '2px solid rgba(255,255,255,0.4)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />Création...</>
          ) : `Créer la réservation — ${totalPrice}€`}
        </button>
      </form>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}