import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getUpcomingTrips } from '../../api/trips';
import { getPricing, getServices } from '../../api/settings';
import type { Trip } from '../../api/trips';
import api from '../../api/axios';

type PickupType = 'pickup' | 'drop';
type DeliveryType = 'home' | 'agency';

export default function ReservationPublique() {
  const [step, setStep] = useState(1);
  const [trips, setTrips] = useState<Trip[]>([]);
  const [direction, setDirection] = useState<'france_to_morocco' | 'morocco_to_france'>('france_to_morocco');
  const [selectedTrip, setSelectedTrip] = useState<Trip | null>(null);
  const [pricing, setPricing] = useState({ pricePerKg: 2, pickupFee: 15, deliveryFee: 10 });
  const [services, setServices] = useState({ pickupEnabled: true, deliveryEnabled: true });
  const [form, setForm] = useState({
    clientName: '',
    clientPhone: '',
    clientEmail: '',
    weight: '',
    pickupType: 'drop' as PickupType,
    deliveryType: 'agency' as DeliveryType,
    pickupAddress: '',
    deliveryAddress: '',
    notes: '',
  });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState('');

  const pickupFee = form.pickupType === 'pickup' ? pricing.pickupFee : 0;
  const deliveryFee = form.deliveryType === 'home' ? pricing.deliveryFee : 0;
  const totalPrice = form.weight
    ? Number(form.weight) * pricing.pricePerKg + pickupFee + deliveryFee
    : 0;

  useEffect(() => {
    getPricing().then(setPricing);
    getServices().then(setServices);
  }, []);

  useEffect(() => {
    if (!services.pickupEnabled && form.pickupType === 'pickup') {
      setForm(f => ({ ...f, pickupType: 'drop' }));
    }
    if (!services.deliveryEnabled && form.deliveryType === 'home') {
      setForm(f => ({ ...f, deliveryType: 'agency' }));
    }
  }, [services]);

  useEffect(() => {
    getUpcomingTrips()
      .then(all => setTrips(all.filter(t => t.direction === direction)));
    setSelectedTrip(null);
  }, [direction]);

  const handleSubmit = async () => {
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/bookings/public', {
        clientName: form.clientName,
        clientPhone: form.clientPhone,
        clientEmail: form.clientEmail || undefined,
        weight: Number(form.weight),
        pickupType: form.pickupType,
        deliveryType: form.deliveryType,
        pickupAddress: form.pickupAddress || undefined,
        deliveryAddress: form.deliveryAddress || undefined,
        notes: form.notes || undefined,
        tripId: selectedTrip?.id || undefined,
        direction,
        paidOnSpot: false,
      });
      setResult(res.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erreur lors de la création');
      setStep(3);
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    width: '100%', padding: '11px 14px',
    border: '1.5px solid #e5e7eb', borderRadius: '10px',
    fontSize: '14px', outline: 'none',
    boxSizing: 'border-box' as const,
    transition: 'border-color 0.2s',
  };

  const cardStyle = {
    background: '#fff', borderRadius: '16px',
    border: '0.5px solid #e5e7eb', padding: '20px', marginBottom: '12px',
  };

  const steps = ['Vos infos', 'Voyage & bagage', 'Confirmation'];

  if (result) {
    return (
      <div style={{ maxWidth: '560px', margin: '0 auto', padding: '48px 24px', fontFamily: 'Arial, sans-serif' }}>
        <div style={{ background: '#f0fdf4', borderRadius: '20px', border: '1px solid #bbf7d0', padding: '32px', textAlign: 'center', marginBottom: '20px' }}>
          <div style={{ fontSize: '64px', marginBottom: '16px' }}>✅</div>
          <h2 style={{ fontSize: '22px', fontWeight: '700', color: '#166534', marginBottom: '8px' }}>Demande enregistrée !</h2>
          <div style={{ fontSize: '18px', fontFamily: 'monospace', fontWeight: '700', color: '#16a34a', marginBottom: '8px' }}>
            #{result.id.slice(0, 8).toUpperCase()}
          </div>
          <p style={{ fontSize: '14px', color: '#6b7280', lineHeight: '1.6' }}>
            {form.clientEmail
              ? `Un email de confirmation a été envoyé à ${form.clientEmail}`
              : 'Notez votre référence pour suivre votre colis'}
          </p>
        </div>

        <div style={cardStyle}>
          <div style={{ fontSize: '14px', fontWeight: '600', color: '#111827', marginBottom: '14px' }}>Récapitulatif</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {[
              { label: 'Référence', value: `#${result.id.slice(0, 8).toUpperCase()}` },
              { label: 'Nom', value: form.clientName },
              { label: 'Téléphone', value: form.clientPhone },
              ...(form.clientEmail ? [{ label: 'Email', value: form.clientEmail }] : []),
              { label: 'Poids', value: `${form.weight} kg` },
              { label: 'Prix total', value: `${result.price}€` },
              { label: 'Direction', value: direction === 'france_to_morocco' ? 'France → Maroc' : 'Maroc → France' },
              ...(selectedTrip ? [{ label: 'Voyage', value: `${selectedTrip.departure} → ${selectedTrip.destination} — ${new Date(selectedTrip.departureDate).toLocaleDateString('fr-FR')}` }] : []),
            ].map(item => (
              <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 12px', background: '#f9fafb', borderRadius: '8px' }}>
                <span style={{ fontSize: '12px', color: '#6b7280' }}>{item.label}</span>
                <span style={{ fontSize: '12px', fontWeight: '600', color: '#111827' }}>{item.value}</span>
              </div>
            ))}
          </div>
        </div>

        <div style={{ background: '#fffbeb', borderRadius: '12px', padding: '16px', border: '1px solid #fde68a', marginBottom: '16px' }}>
          <p style={{ fontSize: '13px', color: '#92400e', lineHeight: '1.6', margin: 0 }}>
            <strong>Paiement :</strong> Le paiement de <strong>{result.price}€</strong> sera à régler directement en agence lors du dépôt de vos bagages.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <Link to={`/track/${result.id}`}
            style={{ flex: 1, padding: '13px', background: '#fff', color: '#16a34a', border: '1.5px solid #16a34a', borderRadius: '12px', fontSize: '14px', fontWeight: '600', textDecoration: 'none', textAlign: 'center' }}>
            Suivre mon colis
          </Link>
          <Link to="/"
            style={{ flex: 1, padding: '13px', background: '#16a34a', color: '#fff', borderRadius: '12px', fontSize: '14px', fontWeight: '700', textDecoration: 'none', textAlign: 'center' }}>
            Retour à l'accueil
          </Link>
        </div>

        <p style={{ textAlign: 'center', fontSize: '13px', color: '#9ca3af', marginTop: '20px' }}>
          Vous souhaitez gérer vos réservations en ligne ?{' '}
          <Link to="/register" style={{ color: '#16a34a', fontWeight: '600', textDecoration: 'none' }}>
            Créer un compte gratuitement →
          </Link>
        </p>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto', padding: '48px 24px', fontFamily: 'Arial, sans-serif' }}>

      <div style={{ textAlign: 'center', marginBottom: '32px' }}>
        <h1 style={{ fontSize: '26px', fontWeight: '700', color: '#111827', marginBottom: '8px' }}>
          Réserver sans compte
        </h1>
        <p style={{ fontSize: '14px', color: '#6b7280', marginBottom: '16px' }}>
          Remplissez le formulaire — paiement en agence
        </p>
        <div style={{ background: '#f0fdf4', borderRadius: '10px', padding: '10px 16px', display: 'inline-block', border: '1px solid #bbf7d0' }}>
          <span style={{ fontSize: '13px', color: '#166534' }}>
            Vous avez un compte ?{' '}
            <Link to="/login" style={{ color: '#16a34a', fontWeight: '700', textDecoration: 'none' }}>
              Connectez-vous pour plus d'options →
            </Link>
          </span>
        </div>
      </div>

      {/* Stepper */}
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: '2rem' }}>
        {steps.map((s, i) => {
          const n = i + 1;
          const done = step > n;
          const active = step === n;
          return (
            <div key={s} style={{ display: 'flex', alignItems: 'center', flex: i < steps.length - 1 ? 1 : 'none' }}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
                <div
                  style={{ width: '32px', height: '32px', borderRadius: '50%', background: done ? '#16a34a' : active ? '#f0fdf4' : '#f3f4f6', border: active ? '2px solid #16a34a' : done ? 'none' : '1.5px solid #e5e7eb', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: done ? 'pointer' : 'default' }}
                  onClick={() => done && setStep(n)}
                >
                  {done ? (
                    <svg width="14" height="14" viewBox="0 0 14 14">
                      <polyline points="2,7 6,11 12,3" stroke="#fff" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  ) : (
                    <span style={{ fontSize: '13px', fontWeight: '600', color: active ? '#16a34a' : '#9ca3af' }}>{n}</span>
                  )}
                </div>
                <span style={{ fontSize: '11px', fontWeight: active ? '600' : '400', color: active ? '#16a34a' : done ? '#374151' : '#9ca3af' }}>{s}</span>
              </div>
              {i < steps.length - 1 && (
                <div style={{ flex: 1, height: '2px', margin: '0 8px', marginBottom: '18px', background: done ? '#16a34a' : '#e5e7eb' }} />
              )}
            </div>
          );
        })}
      </div>

      {/* Step 1 */}
      {step === 1 && (
        <div style={{ animation: 'fadeIn 0.25s ease' }}>
          <div style={cardStyle}>
            <div style={{ fontSize: '15px', fontWeight: '600', color: '#111827', marginBottom: '16px' }}>Vos coordonnées</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label style={{ fontSize: '12px', fontWeight: '500', color: '#374151', display: 'block', marginBottom: '5px' }}>Nom complet *</label>
                <input required value={form.clientName} onChange={e => setForm({ ...form, clientName: e.target.value })}
                  placeholder="Mohammed Dupont" style={inputStyle}
                  onFocus={e => e.target.style.borderColor = '#16a34a'} onBlur={e => e.target.style.borderColor = '#e5e7eb'} />
              </div>
              <div>
                <label style={{ fontSize: '12px', fontWeight: '500', color: '#374151', display: 'block', marginBottom: '5px' }}>Téléphone *</label>
                <input required value={form.clientPhone} onChange={e => setForm({ ...form, clientPhone: e.target.value })}
                  placeholder="06 12 34 56 78" style={inputStyle}
                  onFocus={e => e.target.style.borderColor = '#16a34a'} onBlur={e => e.target.style.borderColor = '#e5e7eb'} />
              </div>
              <div>
                <label style={{ fontSize: '12px', fontWeight: '500', color: '#374151', display: 'block', marginBottom: '5px' }}>
                  Email <span style={{ color: '#9ca3af' }}>(pour recevoir la confirmation)</span>
                </label>
                <input type="email" value={form.clientEmail} onChange={e => setForm({ ...form, clientEmail: e.target.value })}
                  placeholder="votre@email.com" style={inputStyle}
                  onFocus={e => e.target.style.borderColor = '#16a34a'} onBlur={e => e.target.style.borderColor = '#e5e7eb'} />
              </div>
            </div>
          </div>
          <button
            onClick={() => { if (form.clientName && form.clientPhone) setStep(2); }}
            disabled={!form.clientName || !form.clientPhone}
            style={{ width: '100%', padding: '14px', background: !form.clientName || !form.clientPhone ? '#e5e7eb' : '#16a34a', color: !form.clientName || !form.clientPhone ? '#9ca3af' : '#fff', border: 'none', borderRadius: '12px', fontSize: '15px', fontWeight: '600', cursor: !form.clientName || !form.clientPhone ? 'not-allowed' : 'pointer' }}>
            Continuer →
          </button>
        </div>
      )}

      {/* Step 2 */}
      {step === 2 && (
        <div style={{ animation: 'fadeIn 0.25s ease' }}>

          {/* Direction */}
          <div style={cardStyle}>
            <div style={{ fontSize: '15px', fontWeight: '600', color: '#111827', marginBottom: '14px' }}>Direction</div>
            <div style={{ display: 'flex', gap: '10px' }}>
              {[
                { key: 'france_to_morocco', label: 'France → Maroc', icon: '🇫🇷 → 🇲🇦' },
                { key: 'morocco_to_france', label: 'Maroc → France', icon: '🇲🇦 → 🇫🇷' },
              ].map(opt => (
                <div key={opt.key} onClick={() => setDirection(opt.key as any)}
                  style={{ flex: 1, padding: '14px', border: direction === opt.key ? '2px solid #16a34a' : '1.5px solid #e5e7eb', borderRadius: '12px', cursor: 'pointer', background: direction === opt.key ? '#f0fdf4' : '#fff', textAlign: 'center', transition: 'all 0.2s' }}>
                  <div style={{ fontSize: '18px', marginBottom: '6px' }}>{opt.icon}</div>
                  <div style={{ fontSize: '13px', fontWeight: '600', color: direction === opt.key ? '#166534' : '#374151' }}>{opt.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Voyage */}
          <div style={cardStyle}>
            <div style={{ fontSize: '15px', fontWeight: '600', color: '#111827', marginBottom: '14px' }}>Choisir un voyage</div>
            {trips.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '20px', background: '#f9fafb', borderRadius: '10px' }}>
                <p style={{ color: '#9ca3af', fontSize: '13px' }}>Aucun voyage disponible — contactez-nous</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {trips.map(trip => {
                  const remaining = Number(trip.maxCapacity) - Number(trip.currentLoad);
                  const isFull = remaining <= 0;
                  const isSelected = selectedTrip?.id === trip.id;
                  return (
                    <div key={trip.id} onClick={() => !isFull && setSelectedTrip(isSelected ? null : trip)}
                      style={{ padding: '14px', border: isSelected ? '2px solid #16a34a' : '1.5px solid #e5e7eb', borderRadius: '12px', cursor: isFull ? 'not-allowed' : 'pointer', background: isSelected ? '#f0fdf4' : isFull ? '#f9fafb' : '#fff', opacity: isFull ? 0.6 : 1, transition: 'all 0.2s' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <div style={{ fontSize: '14px', fontWeight: '700', color: '#111827' }}>{trip.departure} → {trip.destination}</div>
                          <div style={{ fontSize: '12px', color: '#6b7280', marginTop: '2px' }}>
                            {new Date(trip.departureDate).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}
                          </div>
                        </div>
                        <div style={{ fontSize: '12px', fontWeight: '600', color: isFull ? '#ef4444' : '#16a34a' }}>
                          {isFull ? 'Complet' : `${remaining} kg dispo`}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Poids */}
          <div style={cardStyle}>
            <div style={{ fontSize: '15px', fontWeight: '600', color: '#111827', marginBottom: '14px' }}>Poids des bagages *</div>
            <div style={{ position: 'relative' }}>
              <input type="number" min="1" required value={form.weight}
                onChange={e => setForm({ ...form, weight: e.target.value })}
                placeholder="0"
                style={{ ...inputStyle, fontSize: '28px', fontWeight: '700', textAlign: 'center', padding: '16px', color: '#111827' }}
                onFocus={e => e.target.style.borderColor = '#16a34a'} onBlur={e => e.target.style.borderColor = '#e5e7eb'} />
              <span style={{ position: 'absolute', right: '16px', top: '50%', transform: 'translateY(-50%)', fontSize: '16px', fontWeight: '600', color: '#9ca3af' }}>kg</span>
            </div>
            {form.weight && Number(form.weight) > 0 && (
              <div style={{ marginTop: '12px', padding: '12px 16px', background: '#f0fdf4', borderRadius: '10px', border: '0.5px solid #bbf7d0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '13px', color: '#166534' }}>Estimation</span>
                <span style={{ fontSize: '18px', fontWeight: '700', color: '#16a34a' }}>{totalPrice}€</span>
              </div>
            )}
          </div>

          {/* Options */}
          <div style={cardStyle}>
            <div style={{ fontSize: '15px', fontWeight: '600', color: '#111827', marginBottom: '14px' }}>Options</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <div>
                <label style={{ fontSize: '12px', fontWeight: '500', color: '#374151', display: 'block', marginBottom: '5px' }}>Prise en charge</label>
                <select value={form.pickupType} onChange={e => setForm({ ...form, pickupType: e.target.value as PickupType })} style={inputStyle}>
                  <option value="drop">Dépôt agence (gratuit)</option>
                  {services.pickupEnabled && (
                    <option value="pickup">Ramassage domicile (+{pricing.pickupFee}€)</option>
                  )}
                </select>
              </div>
              <div>
                <label style={{ fontSize: '12px', fontWeight: '500', color: '#374151', display: 'block', marginBottom: '5px' }}>Livraison</label>
                <select value={form.deliveryType} onChange={e => setForm({ ...form, deliveryType: e.target.value as DeliveryType })} style={inputStyle}>
                  <option value="agency">Récupération agence (gratuit)</option>
                  {services.deliveryEnabled && (
                    <option value="home">Livraison domicile (+{pricing.deliveryFee}€)</option>
                  )}
                </select>
              </div>
            </div>

            {!services.pickupEnabled && (
              <div style={{ marginTop: '8px', padding: '8px 12px', background: '#fef3c7', borderRadius: '8px', border: '0.5px solid #fde68a', fontSize: '12px', color: '#92400e' }}>
                ⚠ Le ramassage à domicile est temporairement indisponible
              </div>
            )}
            {!services.deliveryEnabled && (
              <div style={{ marginTop: '8px', padding: '8px 12px', background: '#fef3c7', borderRadius: '8px', border: '0.5px solid #fde68a', fontSize: '12px', color: '#92400e' }}>
                ⚠ La livraison à domicile est temporairement indisponible
              </div>
            )}

            {form.pickupType === 'pickup' && (
              <div style={{ marginTop: '10px' }}>
                <label style={{ fontSize: '12px', fontWeight: '500', color: '#374151', display: 'block', marginBottom: '5px' }}>Adresse de ramassage</label>
                <input value={form.pickupAddress} onChange={e => setForm({ ...form, pickupAddress: e.target.value })}
                  placeholder={direction === 'france_to_morocco' ? '12 rue de Paris, 75001 Paris' : 'Adresse au Maroc'}
                  style={inputStyle} onFocus={e => e.target.style.borderColor = '#16a34a'} onBlur={e => e.target.style.borderColor = '#e5e7eb'} />
              </div>
            )}
            {form.deliveryType === 'home' && (
              <div style={{ marginTop: '10px' }}>
                <label style={{ fontSize: '12px', fontWeight: '500', color: '#374151', display: 'block', marginBottom: '5px' }}>Adresse de livraison</label>
                <input value={form.deliveryAddress} onChange={e => setForm({ ...form, deliveryAddress: e.target.value })}
                  placeholder={direction === 'france_to_morocco' ? '5 rue Hassan II, Oujda' : 'Adresse en France'}
                  style={inputStyle} onFocus={e => e.target.style.borderColor = '#16a34a'} onBlur={e => e.target.style.borderColor = '#e5e7eb'} />
              </div>
            )}
            <div style={{ marginTop: '10px' }}>
              <label style={{ fontSize: '12px', fontWeight: '500', color: '#374151', display: 'block', marginBottom: '5px' }}>Notes (optionnel)</label>
              <input value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })}
                placeholder="Informations supplémentaires..." style={inputStyle}
                onFocus={e => e.target.style.borderColor = '#16a34a'} onBlur={e => e.target.style.borderColor = '#e5e7eb'} />
            </div>
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <button onClick={() => setStep(1)} style={{ flex: 1, padding: '14px', background: '#f3f4f6', color: '#374151', border: 'none', borderRadius: '12px', fontSize: '15px', fontWeight: '600', cursor: 'pointer' }}>← Retour</button>
            <button onClick={() => { if (form.weight && Number(form.weight) > 0) setStep(3); }}
              disabled={!form.weight || Number(form.weight) <= 0}
              style={{ flex: 2, padding: '14px', background: !form.weight || Number(form.weight) <= 0 ? '#e5e7eb' : '#16a34a', color: !form.weight || Number(form.weight) <= 0 ? '#9ca3af' : '#fff', border: 'none', borderRadius: '12px', fontSize: '15px', fontWeight: '600', cursor: 'pointer' }}>
              Voir le récap →
            </button>
          </div>
        </div>
      )}

      {/* Step 3 */}
      {step === 3 && (
        <div style={{ animation: 'fadeIn 0.25s ease' }}>
          <div style={cardStyle}>
            <div style={{ fontSize: '16px', fontWeight: '600', color: '#111827', marginBottom: '16px' }}>Récapitulatif</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '16px' }}>
              {[
                { label: 'Nom', value: form.clientName },
                { label: 'Téléphone', value: form.clientPhone },
                ...(form.clientEmail ? [{ label: 'Email', value: form.clientEmail }] : []),
                { label: 'Direction', value: direction === 'france_to_morocco' ? 'France → Maroc' : 'Maroc → France' },
                ...(selectedTrip ? [{ label: 'Voyage', value: `${selectedTrip.departure} → ${selectedTrip.destination}` }] : []),
                { label: 'Poids', value: `${form.weight} kg` },
                { label: 'Prise en charge', value: form.pickupType === 'pickup' ? `Ramassage domicile (+${pricing.pickupFee}€)` : 'Dépôt agence (gratuit)' },
                { label: 'Livraison', value: form.deliveryType === 'home' ? `Livraison domicile (+${pricing.deliveryFee}€)` : 'Récupération agence (gratuit)' },
              ].map(item => (
                <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '9px 12px', background: '#f9fafb', borderRadius: '8px' }}>
                  <span style={{ fontSize: '13px', color: '#6b7280' }}>{item.label}</span>
                  <span style={{ fontSize: '13px', fontWeight: '500', color: '#111827' }}>{item.value}</span>
                </div>
              ))}
            </div>

            <div style={{ background: '#f0fdf4', borderRadius: '12px', padding: '16px', border: '0.5px solid #bbf7d0', marginBottom: '12px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '10px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: '#166534' }}>
                  <span>{form.weight} kg × {pricing.pricePerKg}€/kg</span>
                  <span>{Number(form.weight) * pricing.pricePerKg}€</span>
                </div>
                {form.pickupType === 'pickup' && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: '#166634' }}>
                    <span>Ramassage</span><span>{pricing.pickupFee}€</span>
                  </div>
                )}
                {form.deliveryType === 'home' && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: '#166634' }}>
                    <span>Livraison</span><span>{pricing.deliveryFee}€</span>
                  </div>
                )}
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '10px', borderTop: '1px solid #bbf7d0' }}>
                <span style={{ fontSize: '15px', fontWeight: '700', color: '#166534' }}>Total à payer en agence</span>
                <span style={{ fontSize: '24px', fontWeight: '800', color: '#16a34a' }}>{totalPrice}€</span>
              </div>
            </div>

            <div style={{ background: '#fffbeb', borderRadius: '10px', padding: '12px 14px', border: '0.5px solid #fde68a', fontSize: '13px', color: '#92400e' }}>
              Le paiement sera effectué en agence lors du dépôt de vos bagages.
            </div>
          </div>

          {error && (
            <div style={{ background: '#fef2f2', border: '0.5px solid #fecaca', color: '#b91c1c', borderRadius: '10px', padding: '10px 14px', fontSize: '13px', marginBottom: '12px' }}>
              ⚠ {error}
            </div>
          )}

          <div style={{ display: 'flex', gap: '10px' }}>
            <button onClick={() => setStep(2)} style={{ flex: 1, padding: '14px', background: '#f3f4f6', color: '#374151', border: 'none', borderRadius: '12px', fontSize: '15px', fontWeight: '600', cursor: 'pointer' }}>← Modifier</button>
            <button onClick={handleSubmit} disabled={loading}
              style={{ flex: 2, padding: '14px', background: loading ? '#86efac' : '#16a34a', color: '#fff', border: 'none', borderRadius: '12px', fontSize: '15px', fontWeight: '600', cursor: loading ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
              {loading ? (
                <><span style={{ display: 'inline-block', width: '14px', height: '14px', border: '2px solid rgba(255,255,255,0.4)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />Envoi...</>
              ) : 'Confirmer la réservation'}
            </button>
          </div>
        </div>
      )}

      <style>{`
        @keyframes fadeIn { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}