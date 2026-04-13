import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { createBooking } from '../../api/bookings';
import { validatePromo } from '../../api/promos';
import { getUpcomingTrips } from '../../api/trips';
import { getPricing, getServices } from '../../api/settings';
import type { Trip } from '../../api/trips';

type PickupType = 'pickup' | 'drop';
type DeliveryType = 'home' | 'agency';
type PaymentMethod = 'online' | 'agency';
type Direction = 'france_to_morocco' | 'morocco_to_france';

export default function NewBooking() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [direction, setDirection] = useState<Direction>('france_to_morocco');
  const [trips, setTrips] = useState<Trip[]>([]);
  const [selectedTrip, setSelectedTrip] = useState<Trip | null>(null);
  const [tripsLoading, setTripsLoading] = useState(false);
  const [pricing, setPricing] = useState({ pricePerKg: 2, pickupFee: 15, deliveryFee: 10 });
  const [services, setServices] = useState({ pickupEnabled: true, deliveryEnabled: true });
  const [form, setForm] = useState({
    weight: '',
    pickupType: 'drop' as PickupType,
    deliveryType: 'agency' as DeliveryType,
    pickupAddress: '',
    pickupDate: '',
    deliveryAddress: '',
    notes: '',
  });
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('online');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [promoCode, setPromoCode] = useState('');
  const [promoResult, setPromoResult] = useState<any>(null);
  const [promoLoading, setPromoLoading] = useState(false);

  const pickupFee = form.pickupType === 'pickup' ? pricing.pickupFee : 0;
  const deliveryFee = form.deliveryType === 'home' ? pricing.deliveryFee : 0;
  const originalPrice = form.weight ? Number(form.weight) * pricing.pricePerKg + pickupFee + deliveryFee : 0;
  const discountAmount = promoResult?.discountAmount || 0;
  const totalPrice = Math.max(0, originalPrice - discountAmount);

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
    setTripsLoading(true);
    getUpcomingTrips()
      .then(all => setTrips(all.filter(t => t.direction === direction)))
      .finally(() => setTripsLoading(false));
    setSelectedTrip(null);
  }, [direction]);

  const handleValidatePromo = async () => {
    if (!promoCode.trim()) return;
    setPromoLoading(true);
    try {
      const result = await validatePromo(promoCode, originalPrice);
      setPromoResult(result);
    } catch {
      setPromoResult({ valid: false, message: 'Erreur de validation' });
    } finally {
      setPromoLoading(false);
    }
  };

  const handleSubmit = async () => {
    setError('');
    setLoading(true);
    try {
      const saved = await createBooking({
        weight: Number(form.weight),
        pickupType: form.pickupType,
        deliveryType: form.deliveryType,
        pickupAddress: form.pickupAddress || undefined,
        pickupDate: form.pickupDate ? new Date(form.pickupDate).toISOString() : undefined,
        deliveryAddress: form.deliveryAddress || undefined,
        notes: form.notes || undefined,
        promoCode: promoResult?.valid ? promoCode : undefined,
        tripId: selectedTrip?.id || undefined,
      });

      const mustPayOnline = form.pickupType === 'pickup';
      const choseOnline = paymentMethod === 'online';

      if (mustPayOnline || choseOnline) {
        navigate(`/client/payment/${saved.id}`);
      } else {
        navigate('/client/bookings');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erreur lors de la reservation');
      setStep(4);
    } finally {
      setLoading(false);
    }
  };

  const cardStyle = {
    background: '#fff', borderRadius: '16px',
    border: '0.5px solid #e5e7eb', padding: '20px', marginBottom: '12px',
  };

  const inputStyle = {
    width: '100%', padding: '11px 14px',
    border: '1.5px solid #e5e7eb', borderRadius: '10px',
    fontSize: '14px', outline: 'none',
    boxSizing: 'border-box' as const, transition: 'border-color 0.2s',
  };

  const steps = ['Trajet', 'Poids', 'Options', 'Confirmation'];
  const remainingCapacity = selectedTrip
    ? Number(selectedTrip.maxCapacity) - Number(selectedTrip.currentLoad)
    : null;

  return (
    <div style={{ maxWidth: '560px', margin: '0 auto' }}>

      {/* Stepper */}
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: '2rem' }}>
        {steps.map((s, i) => {
          const n = i + 1;
          const done = step > n;
          const active = step === n;
          return (
            <div key={s} style={{ display: 'flex', alignItems: 'center', flex: i < steps.length - 1 ? 1 : 'none' }}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
                <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: done ? '#16a34a' : active ? '#f0fdf4' : '#f3f4f6', border: active ? '2px solid #16a34a' : done ? 'none' : '1.5px solid #e5e7eb', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: done ? 'pointer' : 'default', transition: 'all 0.3s' }}
                  onClick={() => done && setStep(n)}>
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
                <div style={{ flex: 1, height: '2px', margin: '0 8px', marginBottom: '18px', background: done ? '#16a34a' : '#e5e7eb', transition: 'background 0.3s' }} />
              )}
            </div>
          );
        })}
      </div>

      {/* Step 1 — Trajet */}
      {step === 1 && (
        <div style={{ animation: 'fadeIn 0.25s ease' }}>
          <div style={cardStyle}>
            <div style={{ fontSize: '16px', fontWeight: '600', color: '#111827', marginBottom: '4px' }}>Direction</div>
            <div style={{ fontSize: '13px', color: '#9ca3af', marginBottom: '16px' }}>Dans quel sens voyagent vos bagages ?</div>
            <div style={{ display: 'flex', gap: '10px', marginBottom: '0' }}>
              {[
                { key: 'france_to_morocco', label: 'France → Maroc', icon: '🇫🇷 → 🇲🇦' },
                { key: 'morocco_to_france', label: 'Maroc → France', icon: '🇲🇦 → 🇫🇷' },
              ].map(opt => (
                <div key={opt.key}
                  onClick={() => setDirection(opt.key as Direction)}
                  style={{ flex: 1, padding: '16px 12px', border: direction === opt.key ? '2px solid #16a34a' : '1.5px solid #e5e7eb', borderRadius: '12px', cursor: 'pointer', background: direction === opt.key ? '#f0fdf4' : '#fff', textAlign: 'center', transition: 'all 0.2s' }}>
                  <div style={{ fontSize: '20px', marginBottom: '6px' }}>{opt.icon}</div>
                  <div style={{ fontSize: '13px', fontWeight: '600', color: direction === opt.key ? '#166534' : '#374151' }}>{opt.label}</div>
                </div>
              ))}
            </div>
          </div>

          <div style={cardStyle}>
            <div style={{ fontSize: '15px', fontWeight: '600', color: '#111827', marginBottom: '4px' }}>Choisir un voyage</div>
            <div style={{ fontSize: '13px', color: '#9ca3af', marginBottom: '16px' }}>Sélectionnez le départ qui vous convient</div>

            {tripsLoading ? (
              <div style={{ textAlign: 'center', padding: '2rem', color: '#9ca3af' }}>Chargement...</div>
            ) : trips.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '2rem', background: '#f9fafb', borderRadius: '10px' }}>
                <div style={{ fontSize: '32px', marginBottom: '8px' }}>🚌</div>
                <p style={{ color: '#6b7280', fontSize: '13px' }}>Aucun voyage disponible pour cette direction</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {trips.map(trip => {
                  const remaining = Number(trip.maxCapacity) - Number(trip.currentLoad);
                  const pct = Math.round(Number(trip.currentLoad) / Number(trip.maxCapacity) * 100);
                  const isFull = remaining <= 0;
                  const isSelected = selectedTrip?.id === trip.id;
                  return (
                    <div key={trip.id}
                      onClick={() => !isFull && setSelectedTrip(isSelected ? null : trip)}
                      style={{ padding: '14px', border: isSelected ? '2px solid #16a34a' : '1.5px solid #e5e7eb', borderRadius: '12px', cursor: isFull ? 'not-allowed' : 'pointer', background: isSelected ? '#f0fdf4' : isFull ? '#f9fafb' : '#fff', opacity: isFull ? 0.6 : 1, transition: 'all 0.2s' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                        <div>
                          <div style={{ fontSize: '14px', fontWeight: '700', color: '#111827' }}>
                            {trip.departure} → {trip.destination}
                          </div>
                          <div style={{ fontSize: '12px', color: '#6b7280', marginTop: '2px' }}>
                            {new Date(trip.departureDate).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })} à {new Date(trip.departureDate).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                          </div>
                          {trip.notes && <div style={{ fontSize: '11px', color: '#9ca3af', marginTop: '2px' }}>{trip.notes}</div>}
                        </div>
                        {isSelected && (
                          <div style={{ width: '20px', height: '20px', borderRadius: '50%', background: '#16a34a', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                            <svg width="10" height="10" viewBox="0 0 10 10">
                              <polyline points="1.5,5 4,7.5 8.5,2" stroke="#fff" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                          </div>
                        )}
                      </div>
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', marginBottom: '4px' }}>
                          <span style={{ color: '#6b7280' }}>Capacité</span>
                          <span style={{ fontWeight: '600', color: isFull ? '#ef4444' : remaining < 50 ? '#f59e0b' : '#16a34a' }}>
                            {isFull ? 'Complet' : `${remaining} kg disponibles`}
                          </span>
                        </div>
                        <div style={{ height: '5px', background: '#f3f4f6', borderRadius: '3px', overflow: 'hidden' }}>
                          <div style={{ height: '5px', borderRadius: '3px', background: pct > 90 ? '#ef4444' : pct > 70 ? '#f59e0b' : '#16a34a', width: `${pct}%` }} />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <button
            onClick={() => setStep(2)}
            style={{ width: '100%', padding: '14px', background: '#16a34a', color: '#fff', border: 'none', borderRadius: '12px', fontSize: '15px', fontWeight: '600', cursor: 'pointer' }}
          >
            Continuer →
          </button>
        </div>
      )}

      {/* Step 2 — Poids */}
      {step === 2 && (
        <div style={{ animation: 'fadeIn 0.25s ease' }}>
          {selectedTrip && (
            <div style={{ background: '#f0fdf4', borderRadius: '12px', padding: '12px 16px', marginBottom: '12px', border: '0.5px solid #bbf7d0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: '12px', color: '#166534', fontWeight: '600' }}>Voyage sélectionné</div>
                <div style={{ fontSize: '13px', color: '#166534' }}>{selectedTrip.departure} → {selectedTrip.destination}</div>
                <div style={{ fontSize: '11px', color: '#16a34a' }}>{new Date(selectedTrip.departureDate).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '11px', color: '#166534' }}>Capacité restante</div>
                <div style={{ fontSize: '16px', fontWeight: '700', color: '#16a34a' }}>{Number(selectedTrip.maxCapacity) - Number(selectedTrip.currentLoad)} kg</div>
              </div>
            </div>
          )}

          <div style={cardStyle}>
            <div style={{ fontSize: '16px', fontWeight: '600', color: '#111827', marginBottom: '4px' }}>Poids de vos bagages</div>
            <div style={{ fontSize: '13px', color: '#9ca3af', marginBottom: '20px' }}>Entrez le poids total en kilogrammes</div>
            <div style={{ position: 'relative' }}>
              <input
                type="number" min="1"
                max={remainingCapacity || undefined}
                required value={form.weight}
                onChange={e => setForm({ ...form, weight: e.target.value })}
                placeholder="0"
                style={{ ...inputStyle, fontSize: '32px', fontWeight: '700', textAlign: 'center', padding: '16px', color: '#111827' }}
                onFocus={e => e.target.style.borderColor = '#16a34a'}
                onBlur={e => e.target.style.borderColor = '#e5e7eb'}
              />
              <span style={{ position: 'absolute', right: '16px', top: '50%', transform: 'translateY(-50%)', fontSize: '16px', fontWeight: '600', color: '#9ca3af' }}>kg</span>
            </div>
            {form.weight && Number(form.weight) > 0 && (
              <div style={{ marginTop: '16px', padding: '12px 16px', background: '#f0fdf4', borderRadius: '10px', border: '0.5px solid #bbf7d0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '13px', color: '#166534' }}>{form.weight} kg x {pricing.pricePerKg}€/kg</span>
                <span style={{ fontSize: '16px', fontWeight: '700', color: '#16a34a' }}>{Number(form.weight) * pricing.pricePerKg}€</span>
              </div>
            )}
            {remainingCapacity !== null && form.weight && Number(form.weight) > remainingCapacity && (
              <div style={{ marginTop: '8px', padding: '10px 12px', background: '#fef2f2', borderRadius: '8px', fontSize: '13px', color: '#b91c1c' }}>
                ⚠ Poids dépasse la capacité disponible ({remainingCapacity} kg max)
              </div>
            )}
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <button onClick={() => setStep(1)} style={{ flex: 1, padding: '14px', background: '#f3f4f6', color: '#374151', border: 'none', borderRadius: '12px', fontSize: '15px', fontWeight: '600', cursor: 'pointer' }}>← Retour</button>
            <button
              onClick={() => setStep(3)}
              disabled={!form.weight || Number(form.weight) <= 0 || (remainingCapacity !== null && Number(form.weight) > remainingCapacity)}
              style={{ flex: 2, padding: '14px', background: !form.weight || Number(form.weight) <= 0 ? '#e5e7eb' : '#16a34a', color: !form.weight || Number(form.weight) <= 0 ? '#9ca3af' : '#fff', border: 'none', borderRadius: '12px', fontSize: '15px', fontWeight: '600', cursor: 'pointer' }}>
              Continuer →
            </button>
          </div>
        </div>
      )}

      {/* Step 3 — Options */}
      {step === 3 && (
        <div style={{ animation: 'fadeIn 0.25s ease' }}>

          {/* Prise en charge */}
          <div style={cardStyle}>
            <div style={{ fontSize: '15px', fontWeight: '600', color: '#111827', marginBottom: '4px' }}>
              {direction === 'france_to_morocco' ? 'Prise en charge en France' : 'Prise en charge au Maroc'}
            </div>
            <div style={{ fontSize: '13px', color: '#9ca3af', marginBottom: '16px' }}>Comment déposez-vous vos bagages ?</div>
            <div style={{ display: 'flex', gap: '10px', marginBottom: form.pickupType === 'pickup' ? '16px' : '0' }}>
              {/* Dépôt agence — toujours disponible */}
              <div onClick={() => setForm({ ...form, pickupType: 'drop' })}
                style={{ flex: 1, padding: '14px 12px', border: form.pickupType === 'drop' ? '2px solid #16a34a' : '1.5px solid #e5e7eb', borderRadius: '12px', cursor: 'pointer', background: form.pickupType === 'drop' ? '#f0fdf4' : '#fff', textAlign: 'center', transition: 'all 0.2s' }}>
                <div style={{ fontSize: '24px', marginBottom: '6px' }}>🏢</div>
                <div style={{ fontSize: '13px', fontWeight: '600', color: form.pickupType === 'drop' ? '#166534' : '#374151' }}>Dépôt agence</div>
                <div style={{ fontSize: '11px', color: '#9ca3af', marginTop: '2px' }}>Sur place</div>
                <div style={{ marginTop: '8px', fontSize: '12px', fontWeight: '700', color: form.pickupType === 'drop' ? '#16a34a' : '#6b7280', background: form.pickupType === 'drop' ? '#dcfce7' : '#f3f4f6', borderRadius: '8px', padding: '3px 8px', display: 'inline-block' }}>Gratuit</div>
                <div style={{ marginTop: '4px', fontSize: '10px', color: '#9ca3af' }}>Paiement en ligne ou agence</div>
              </div>

              {/* Ramassage domicile — conditionnel */}
              {services.pickupEnabled ? (
                <div onClick={() => { setForm({ ...form, pickupType: 'pickup' }); setPaymentMethod('online'); }}
                  style={{ flex: 1, padding: '14px 12px', border: form.pickupType === 'pickup' ? '2px solid #16a34a' : '1.5px solid #e5e7eb', borderRadius: '12px', cursor: 'pointer', background: form.pickupType === 'pickup' ? '#f0fdf4' : '#fff', textAlign: 'center', transition: 'all 0.2s' }}>
                  <div style={{ fontSize: '24px', marginBottom: '6px' }}>🏠</div>
                  <div style={{ fontSize: '13px', fontWeight: '600', color: form.pickupType === 'pickup' ? '#166534' : '#374151' }}>Ramassage</div>
                  <div style={{ fontSize: '11px', color: '#9ca3af', marginTop: '2px' }}>À domicile</div>
                  <div style={{ marginTop: '8px', fontSize: '12px', fontWeight: '700', color: form.pickupType === 'pickup' ? '#16a34a' : '#6b7280', background: form.pickupType === 'pickup' ? '#dcfce7' : '#f3f4f6', borderRadius: '8px', padding: '3px 8px', display: 'inline-block' }}>+{pricing.pickupFee}€</div>
                  <div style={{ marginTop: '4px', fontSize: '10px', color: '#9ca3af' }}>Paiement en ligne obligatoire</div>
                </div>
              ) : (
                <div style={{ flex: 1, padding: '14px 12px', border: '1.5px solid #e5e7eb', borderRadius: '12px', background: '#f9fafb', textAlign: 'center', opacity: 0.5 }}>
                  <div style={{ fontSize: '24px', marginBottom: '6px' }}>🏠</div>
                  <div style={{ fontSize: '13px', fontWeight: '600', color: '#9ca3af' }}>Ramassage</div>
                  <div style={{ fontSize: '11px', color: '#9ca3af', marginTop: '2px' }}>Indisponible</div>
                  <div style={{ marginTop: '8px', fontSize: '11px', color: '#ef4444', background: '#fee2e2', borderRadius: '8px', padding: '3px 8px', display: 'inline-block' }}>Suspendu</div>
                </div>
              )}
            </div>

            {form.pickupType === 'pickup' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', animation: 'fadeIn 0.2s ease' }}>
                <div>
                  <label style={{ fontSize: '12px', fontWeight: '500', color: '#374151', display: 'block', marginBottom: '5px' }}>Adresse complète</label>
                  <input type="text" value={form.pickupAddress} onChange={e => setForm({ ...form, pickupAddress: e.target.value })}
                    placeholder={direction === 'france_to_morocco' ? '12 rue de la Paix, 75001 Paris' : 'Adresse au Maroc'}
                    style={inputStyle} onFocus={e => e.target.style.borderColor = '#16a34a'} onBlur={e => e.target.style.borderColor = '#e5e7eb'} />
                </div>
                <div>
                  <label style={{ fontSize: '12px', fontWeight: '500', color: '#374151', display: 'block', marginBottom: '5px' }}>Date souhaitée</label>
                  <input type="date" value={form.pickupDate} onChange={e => setForm({ ...form, pickupDate: e.target.value })}
                    style={inputStyle} onFocus={e => e.target.style.borderColor = '#16a34a'} onBlur={e => e.target.style.borderColor = '#e5e7eb'} />
                </div>
              </div>
            )}
          </div>

          {/* Livraison */}
          <div style={cardStyle}>
            <div style={{ fontSize: '15px', fontWeight: '600', color: '#111827', marginBottom: '4px' }}>
              {direction === 'france_to_morocco' ? 'Livraison au Maroc' : 'Livraison en France'}
            </div>
            <div style={{ fontSize: '13px', color: '#9ca3af', marginBottom: '16px' }}>Comment récupérez-vous vos bagages ?</div>
            <div style={{ display: 'flex', gap: '10px', marginBottom: form.deliveryType === 'home' ? '16px' : '0' }}>
              {/* Récupération agence — toujours disponible */}
              <div onClick={() => setForm({ ...form, deliveryType: 'agency' })}
                style={{ flex: 1, padding: '14px 12px', border: form.deliveryType === 'agency' ? '2px solid #16a34a' : '1.5px solid #e5e7eb', borderRadius: '12px', cursor: 'pointer', background: form.deliveryType === 'agency' ? '#f0fdf4' : '#fff', textAlign: 'center', transition: 'all 0.2s' }}>
                <div style={{ fontSize: '24px', marginBottom: '6px' }}>🏢</div>
                <div style={{ fontSize: '13px', fontWeight: '600', color: form.deliveryType === 'agency' ? '#166534' : '#374151' }}>Récupération</div>
                <div style={{ fontSize: '11px', color: '#9ca3af', marginTop: '2px' }}>En agence</div>
                <div style={{ marginTop: '8px', fontSize: '12px', fontWeight: '700', color: form.deliveryType === 'agency' ? '#16a34a' : '#6b7280', background: form.deliveryType === 'agency' ? '#dcfce7' : '#f3f4f6', borderRadius: '8px', padding: '3px 8px', display: 'inline-block' }}>Gratuit</div>
              </div>

              {/* Livraison domicile — conditionnelle */}
              {services.deliveryEnabled ? (
                <div onClick={() => setForm({ ...form, deliveryType: 'home' })}
                  style={{ flex: 1, padding: '14px 12px', border: form.deliveryType === 'home' ? '2px solid #16a34a' : '1.5px solid #e5e7eb', borderRadius: '12px', cursor: 'pointer', background: form.deliveryType === 'home' ? '#f0fdf4' : '#fff', textAlign: 'center', transition: 'all 0.2s' }}>
                  <div style={{ fontSize: '24px', marginBottom: '6px' }}>🏠</div>
                  <div style={{ fontSize: '13px', fontWeight: '600', color: form.deliveryType === 'home' ? '#166534' : '#374151' }}>Livraison</div>
                  <div style={{ fontSize: '11px', color: '#9ca3af', marginTop: '2px' }}>À domicile</div>
                  <div style={{ marginTop: '8px', fontSize: '12px', fontWeight: '700', color: form.deliveryType === 'home' ? '#16a34a' : '#6b7280', background: form.deliveryType === 'home' ? '#dcfce7' : '#f3f4f6', borderRadius: '8px', padding: '3px 8px', display: 'inline-block' }}>+{pricing.deliveryFee}€</div>
                </div>
              ) : (
                <div style={{ flex: 1, padding: '14px 12px', border: '1.5px solid #e5e7eb', borderRadius: '12px', background: '#f9fafb', textAlign: 'center', opacity: 0.5 }}>
                  <div style={{ fontSize: '24px', marginBottom: '6px' }}>🏠</div>
                  <div style={{ fontSize: '13px', fontWeight: '600', color: '#9ca3af' }}>Livraison</div>
                  <div style={{ fontSize: '11px', color: '#9ca3af', marginTop: '2px' }}>Indisponible</div>
                  <div style={{ marginTop: '8px', fontSize: '11px', color: '#ef4444', background: '#fee2e2', borderRadius: '8px', padding: '3px 8px', display: 'inline-block' }}>Suspendu</div>
                </div>
              )}
            </div>

            {form.deliveryType === 'home' && (
              <div style={{ animation: 'fadeIn 0.2s ease' }}>
                <label style={{ fontSize: '12px', fontWeight: '500', color: '#374151', display: 'block', marginBottom: '5px' }}>Adresse complète</label>
                <input type="text" value={form.deliveryAddress} onChange={e => setForm({ ...form, deliveryAddress: e.target.value })}
                  placeholder={direction === 'france_to_morocco' ? '5 rue Hassan II, Oujda' : '12 rue de la Paix, 75001 Paris'}
                  style={inputStyle} onFocus={e => e.target.style.borderColor = '#16a34a'} onBlur={e => e.target.style.borderColor = '#e5e7eb'} />
              </div>
            )}
          </div>

          {/* Mode de paiement pour dépôt agence */}
          {form.pickupType === 'drop' && (
            <div style={cardStyle}>
              <div style={{ fontSize: '15px', fontWeight: '600', color: '#111827', marginBottom: '4px' }}>Mode de paiement</div>
              <div style={{ fontSize: '13px', color: '#9ca3af', marginBottom: '16px' }}>Comment souhaitez-vous payer ?</div>
              <div style={{ display: 'flex', gap: '10px' }}>
                {[
                  { key: 'online', icon: '💳', label: 'En ligne maintenant', sub: 'Paiement sécurisé par carte' },
                  { key: 'agency', icon: '🏢', label: 'En agence', sub: 'Payer sur place' },
                ].map(opt => (
                  <div key={opt.key}
                    onClick={() => setPaymentMethod(opt.key as PaymentMethod)}
                    style={{ flex: 1, padding: '14px 12px', border: paymentMethod === opt.key ? '2px solid #16a34a' : '1.5px solid #e5e7eb', borderRadius: '12px', cursor: 'pointer', background: paymentMethod === opt.key ? '#f0fdf4' : '#fff', textAlign: 'center', transition: 'all 0.2s' }}>
                    <div style={{ fontSize: '24px', marginBottom: '6px' }}>{opt.icon}</div>
                    <div style={{ fontSize: '13px', fontWeight: '600', color: paymentMethod === opt.key ? '#166534' : '#374151' }}>{opt.label}</div>
                    <div style={{ fontSize: '11px', color: '#9ca3af', marginTop: '2px' }}>{opt.sub}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Notes */}
          <div style={cardStyle}>
            <div style={{ fontSize: '15px', fontWeight: '600', color: '#111827', marginBottom: '4px' }}>Notes (optionnel)</div>
            <textarea value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })}
              placeholder="Informations supplémentaires, contenu fragile..."
              rows={3} style={{ ...inputStyle, resize: 'none' as const }}
              onFocus={e => e.target.style.borderColor = '#16a34a'} onBlur={e => e.target.style.borderColor = '#e5e7eb'} />
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <button onClick={() => setStep(2)} style={{ flex: 1, padding: '14px', background: '#f3f4f6', color: '#374151', border: 'none', borderRadius: '12px', fontSize: '15px', fontWeight: '600', cursor: 'pointer' }}>← Retour</button>
            <button onClick={() => setStep(4)} style={{ flex: 2, padding: '14px', background: '#16a34a', color: '#fff', border: 'none', borderRadius: '12px', fontSize: '15px', fontWeight: '600', cursor: 'pointer' }}>Voir le récap →</button>
          </div>
        </div>
      )}

      {/* Step 4 — Confirmation */}
      {step === 4 && (
        <div style={{ animation: 'fadeIn 0.25s ease' }}>
          <div style={cardStyle}>
            <div style={{ fontSize: '16px', fontWeight: '600', color: '#111827', marginBottom: '16px' }}>Récapitulatif</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '20px' }}>
              {[
                { label: 'Direction', value: direction === 'france_to_morocco' ? 'France → Maroc' : 'Maroc → France' },
                ...(selectedTrip ? [{ label: 'Voyage', value: `${selectedTrip.departure} → ${selectedTrip.destination} — ${new Date(selectedTrip.departureDate).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}` }] : []),
                { label: 'Poids', value: `${form.weight} kg` },
                { label: 'Prise en charge', value: form.pickupType === 'pickup' ? 'Ramassage domicile' : 'Dépôt agence' },
                { label: 'Livraison', value: form.deliveryType === 'home' ? 'Livraison domicile' : 'Récupération agence' },
                { label: 'Paiement', value: form.pickupType === 'pickup' ? 'En ligne (obligatoire)' : paymentMethod === 'online' ? 'En ligne maintenant' : 'En agence sur place' },
                ...(form.pickupAddress ? [{ label: 'Adresse ramassage', value: form.pickupAddress }] : []),
                ...(form.deliveryAddress ? [{ label: 'Adresse livraison', value: form.deliveryAddress }] : []),
                ...(form.pickupDate ? [{ label: 'Date ramassage', value: new Date(form.pickupDate).toLocaleDateString('fr-FR') }] : []),
                ...(form.notes ? [{ label: 'Notes', value: form.notes }] : []),
              ].map(item => (
                <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '16px', padding: '10px 12px', background: '#f9fafb', borderRadius: '8px' }}>
                  <span style={{ fontSize: '13px', color: '#6b7280', flexShrink: 0 }}>{item.label}</span>
                  <span style={{ fontSize: '13px', fontWeight: '500', color: '#111827', textAlign: 'right' }}>{item.value}</span>
                </div>
              ))}
            </div>

            {/* Code promo */}
            <div style={{ marginBottom: '16px' }}>
              <div style={{ fontSize: '13px', fontWeight: '500', color: '#374151', marginBottom: '8px' }}>Code promo</div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <input type="text" value={promoCode}
                  onChange={e => { setPromoCode(e.target.value.toUpperCase()); setPromoResult(null); }}
                  placeholder="PROMO10"
                  style={{ ...inputStyle, flex: 1, textTransform: 'uppercase' }}
                  onFocus={e => e.target.style.borderColor = '#16a34a'} onBlur={e => e.target.style.borderColor = '#e5e7eb'} />
                <button onClick={handleValidatePromo} disabled={promoLoading || !promoCode.trim()}
                  style={{ padding: '11px 16px', background: '#16a34a', color: '#fff', border: 'none', borderRadius: '10px', fontSize: '13px', fontWeight: '600', cursor: 'pointer', whiteSpace: 'nowrap', opacity: promoLoading || !promoCode.trim() ? 0.6 : 1 }}>
                  {promoLoading ? '...' : 'Appliquer'}
                </button>
              </div>
              {promoResult && (
                <div style={{ marginTop: '8px', padding: '10px 12px', borderRadius: '8px', background: promoResult.valid ? '#f0fdf4' : '#fef2f2', border: `0.5px solid ${promoResult.valid ? '#bbf7d0' : '#fecaca'}`, fontSize: '13px', fontWeight: '500', color: promoResult.valid ? '#166534' : '#b91c1c' }}>
                  {promoResult.valid ? `Code valide — ${promoResult.discountAmount}€ de réduction !` : promoResult.message}
                </div>
              )}
            </div>

            {/* Prix */}
            <div style={{ background: '#f0fdf4', borderRadius: '12px', padding: '16px', border: '0.5px solid #bbf7d0' }}>
              <div style={{ fontSize: '13px', fontWeight: '600', color: '#166534', marginBottom: '10px' }}>Détail du prix</div>
              {[
                { label: `${form.weight} kg x ${pricing.pricePerKg}€/kg`, value: `${Number(form.weight) * pricing.pricePerKg}€` },
                ...(form.pickupType === 'pickup' ? [{ label: 'Ramassage domicile', value: `${pricing.pickupFee}€` }] : []),
                ...(form.deliveryType === 'home' ? [{ label: 'Livraison domicile', value: `${pricing.deliveryFee}€` }] : []),
                ...(promoResult?.valid ? [{ label: `Code ${promoCode}`, value: `-${promoResult.discountAmount}€` }] : []),
              ].map(line => (
                <div key={line.label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: line.label.startsWith('Code') ? '#16a34a' : '#166634', marginBottom: '6px', fontWeight: line.label.startsWith('Code') ? '600' : '400' }}>
                  <span>{line.label}</span><span>{line.value}</span>
                </div>
              ))}
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '20px', fontWeight: '700', color: '#16a34a', marginTop: '10px', paddingTop: '10px', borderTop: '0.5px solid #bbf7d0' }}>
                <span>Total</span><span>{totalPrice}€</span>
              </div>
            </div>

            {form.pickupType === 'drop' && paymentMethod === 'agency' && (
              <div style={{ marginTop: '12px', padding: '12px', background: '#fffbeb', borderRadius: '10px', border: '0.5px solid #fde68a', fontSize: '13px', color: '#92400e' }}>
                Vous paierez <strong>{totalPrice}€</strong> directement en agence.
              </div>
            )}
            {(form.pickupType === 'pickup' || paymentMethod === 'online') && (
              <div style={{ marginTop: '12px', padding: '12px', background: '#f0fdf4', borderRadius: '10px', border: '0.5px solid #bbf7d0', fontSize: '13px', color: '#166534' }}>
                Vous serez redirigé vers le paiement sécurisé pour régler <strong>{totalPrice}€</strong>.
              </div>
            )}
          </div>

          {error && (
            <div style={{ background: '#fef2f2', border: '0.5px solid #fecaca', color: '#b91c1c', borderRadius: '10px', padding: '10px 14px', fontSize: '13px', marginBottom: '12px' }}>
              {error}
            </div>
          )}

          <div style={{ display: 'flex', gap: '10px' }}>
            <button onClick={() => setStep(3)} style={{ flex: 1, padding: '14px', background: '#f3f4f6', color: '#374151', border: 'none', borderRadius: '12px', fontSize: '15px', fontWeight: '600', cursor: 'pointer' }}>← Modifier</button>
            <button onClick={handleSubmit} disabled={loading}
              style={{ flex: 2, padding: '14px', background: loading ? '#86efac' : '#16a34a', color: '#fff', border: 'none', borderRadius: '12px', fontSize: '15px', fontWeight: '600', cursor: loading ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
              {loading ? (
                <><span style={{ display: 'inline-block', width: '14px', height: '14px', border: '2px solid rgba(255,255,255,0.4)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />Envoi...</>
              ) : form.pickupType === 'pickup' || paymentMethod === 'online'
                ? `Continuer vers le paiement — ${totalPrice}€`
                : `Confirmer la réservation`}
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