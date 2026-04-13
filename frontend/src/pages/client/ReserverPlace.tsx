import { useEffect, useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js';
import {
  getUpcomingPassengerTrips,
  createPassengerBooking,
  createPassengerPaymentIntent,
  confirmPassengerPayment,
} from '../../api/passengerTrips';
import type { PassengerTrip } from '../../api/passengerTrips';

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY);

function CheckoutForm({ clientSecret, amount, onSuccess }: {
  clientSecret: string;
  amount: number;
  onSuccess: () => void;
}) {
  const stripe = useStripe();
  const elements = useElements();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements) return;
    setLoading(true);
    setError('');

    try {
      const { error: submitError } = await elements.submit();
      if (submitError) { setError(submitError.message || 'Erreur'); setLoading(false); return; }

      const { error: confirmError, paymentIntent } = await stripe.confirmPayment({
        elements, clientSecret,
        confirmParams: { return_url: `${window.location.origin}/client/mes-voyages` },
        redirect: 'if_required',
      });

      if (confirmError) { setError(confirmError.message || 'Erreur'); setLoading(false); return; }

      if (paymentIntent?.status === 'succeeded') {
        await confirmPassengerPayment(paymentIntent.id);
        onSuccess();
      }
    } catch (err) {
      setError('Erreur de paiement');
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div style={{ background: '#fff', borderRadius: '16px', border: '0.5px solid #e5e7eb', padding: '24px', marginBottom: '16px' }}>
        <div style={{ fontSize: '15px', fontWeight: '600', color: '#111827', marginBottom: '16px' }}>Paiement sécurisé</div>
        <PaymentElement />
      </div>
      {error && <div style={{ background: '#fef2f2', border: '0.5px solid #fecaca', color: '#b91c1c', borderRadius: '10px', padding: '10px 14px', fontSize: '13px', marginBottom: '12px' }}>⚠ {error}</div>}
      <button type="submit" disabled={!stripe || loading}
        style={{ width: '100%', padding: '14px', background: loading ? '#86efac' : '#16a34a', color: '#fff', border: 'none', borderRadius: '12px', fontSize: '15px', fontWeight: '600', cursor: loading ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
        {loading ? <><span style={{ display: 'inline-block', width: '14px', height: '14px', border: '2px solid rgba(255,255,255,0.4)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />Paiement...</> : `Payer ${amount}€ et confirmer`}
      </button>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </form>
  );
}

export default function ReserverPlace() {
  const { tripId } = useParams<{ tripId: string }>();
  const navigate = useNavigate();
  const [trip, setTrip] = useState<PassengerTrip | null>(null);
  const [seats, setSeats] = useState(1);
  const [idNumber, setIdNumber] = useState('');
  const [step, setStep] = useState<'form' | 'payment' | 'success'>('form');
  const [clientSecret, setClientSecret] = useState('');
  const [bookingId, setBookingId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    getUpcomingPassengerTrips().then(trips => {
      const found = trips.find(t => t.id === tripId);
      if (found) setTrip(found);
    });
  }, [tripId]);

  const available = trip ? trip.totalSeats - trip.bookedSeats : 0;
  const totalPrice = trip ? seats * Number(trip.pricePerSeat) : 0;

  const handleReserve = async () => {
    if (!trip) return;
    setLoading(true);
    setError('');
    try {
      const booking = await createPassengerBooking({
        tripId: trip.id,
        seats,
        passengerIdNumber: idNumber || undefined,
      });
      setBookingId(booking.id);

      const { clientSecret: cs } = await createPassengerPaymentIntent(booking.id);
      setClientSecret(cs);
      setStep('payment');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erreur lors de la réservation');
    } finally {
      setLoading(false);
    }
  };

  const stripeOptions = useMemo(() => ({
    clientSecret,
    appearance: { theme: 'stripe' as const, variables: { colorPrimary: '#16a34a', borderRadius: '10px' } },
  }), [clientSecret]);

  if (!trip) return (
    <div style={{ textAlign: 'center', padding: '4rem', fontFamily: 'Arial, sans-serif' }}>
      <div style={{ width: '32px', height: '32px', margin: '0 auto', border: '3px solid #e5e7eb', borderTopColor: '#16a34a', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  if (step === 'success') return (
    <div style={{ maxWidth: '500px', margin: '0 auto', padding: '48px 24px', textAlign: 'center', fontFamily: 'Arial, sans-serif' }}>
      <div style={{ fontSize: '64px', marginBottom: '16px' }}>🎉</div>
      <h2 style={{ fontSize: '24px', fontWeight: '700', color: '#111827', marginBottom: '8px' }}>Réservation confirmée !</h2>
      <p style={{ fontSize: '14px', color: '#6b7280', marginBottom: '24px', lineHeight: '1.6' }}>
        Votre billet a été envoyé par email. Bon voyage !
      </p>
      <div style={{ background: '#f0fdf4', borderRadius: '12px', padding: '16px', border: '1px solid #bbf7d0', marginBottom: '24px' }}>
        <div style={{ fontSize: '14px', color: '#166534' }}>
          <div>✈ {trip.departure} → {trip.destination}</div>
          <div style={{ marginTop: '6px' }}>📅 {new Date(trip.departureDate).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</div>
          <div style={{ marginTop: '6px' }}>💺 {seats} place(s) — {totalPrice}€</div>
        </div>
      </div>
      <button onClick={() => navigate('/client/mes-voyages')}
        style={{ padding: '12px 28px', background: '#16a34a', color: '#fff', border: 'none', borderRadius: '12px', fontSize: '14px', fontWeight: '700', cursor: 'pointer' }}>
        Voir mes voyages →
      </button>
    </div>
  );

  return (
    <div style={{ maxWidth: '560px', margin: '0 auto', padding: '48px 24px', fontFamily: 'Arial, sans-serif' }}>

      {/* Info voyage */}
      <div style={{ background: '#16a34a', borderRadius: '16px', padding: '20px', marginBottom: '24px', color: '#fff' }}>
        <div style={{ fontSize: '20px', fontWeight: '700', marginBottom: '8px' }}>
          {trip.departure} → {trip.destination}
        </div>
        <div style={{ fontSize: '14px', opacity: 0.9 }}>
          📅 {new Date(trip.departureDate).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })} à {new Date(trip.departureDate).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
        </div>
        {trip.departureAddress && <div style={{ fontSize: '13px', opacity: 0.8, marginTop: '4px' }}>📍 {trip.departureAddress}</div>}
        <div style={{ marginTop: '12px', display: 'flex', justifyContent: 'space-between' }}>
          <span style={{ fontSize: '13px', opacity: 0.8 }}>{available} place(s) disponible(s)</span>
          <span style={{ fontSize: '20px', fontWeight: '800' }}>{trip.pricePerSeat}€/place</span>
        </div>
      </div>

      {step === 'form' && (
        <div>
          <div style={{ background: '#fff', borderRadius: '16px', border: '0.5px solid #e5e7eb', padding: '20px', marginBottom: '12px' }}>
            <div style={{ fontSize: '15px', fontWeight: '600', color: '#111827', marginBottom: '16px' }}>Votre réservation</div>

            <div style={{ marginBottom: '16px' }}>
              <label style={{ fontSize: '12px', fontWeight: '500', color: '#374151', display: 'block', marginBottom: '8px' }}>
                Nombre de places *
              </label>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <button onClick={() => setSeats(Math.max(1, seats - 1))}
                  style={{ width: '36px', height: '36px', borderRadius: '50%', border: '1.5px solid #e5e7eb', background: '#fff', fontSize: '18px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>-</button>
                <span style={{ fontSize: '24px', fontWeight: '700', color: '#111827', minWidth: '32px', textAlign: 'center' }}>{seats}</span>
                <button onClick={() => setSeats(Math.min(available, seats + 1))}
                  disabled={seats >= available}
                  style={{ width: '36px', height: '36px', borderRadius: '50%', border: '1.5px solid #e5e7eb', background: '#fff', fontSize: '18px', cursor: seats >= available ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: seats >= available ? 0.4 : 1 }}>+</button>
                <span style={{ fontSize: '13px', color: '#9ca3af' }}>{available} dispo</span>
              </div>
            </div>

            <div>
              <label style={{ fontSize: '12px', fontWeight: '500', color: '#374151', display: 'block', marginBottom: '5px' }}>
                N° pièce d'identité <span style={{ color: '#9ca3af' }}>(recommandé)</span>
              </label>
              <input value={idNumber} onChange={e => setIdNumber(e.target.value)}
                placeholder="CNI ou N° passeport"
                style={{ width: '100%', padding: '11px 14px', border: '1.5px solid #e5e7eb', borderRadius: '10px', fontSize: '14px', outline: 'none', boxSizing: 'border-box' as const }}
                onFocus={e => e.target.style.borderColor = '#16a34a'} onBlur={e => e.target.style.borderColor = '#e5e7eb'} />
            </div>
          </div>

          {/* Prix */}
          <div style={{ background: '#f0fdf4', borderRadius: '12px', padding: '16px', border: '0.5px solid #bbf7d0', marginBottom: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: '#166634', marginBottom: '6px' }}>
              <span>{seats} place(s) × {trip.pricePerSeat}€</span>
              <span>{totalPrice}€</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '8px', borderTop: '1px solid #bbf7d0' }}>
              <span style={{ fontSize: '15px', fontWeight: '700', color: '#166534' }}>Total</span>
              <span style={{ fontSize: '24px', fontWeight: '800', color: '#16a34a' }}>{totalPrice}€</span>
            </div>
          </div>

          {error && <div style={{ background: '#fef2f2', border: '0.5px solid #fecaca', color: '#b91c1c', borderRadius: '10px', padding: '10px 14px', fontSize: '13px', marginBottom: '12px' }}>⚠ {error}</div>}

          <button onClick={handleReserve} disabled={loading}
            style={{ width: '100%', padding: '14px', background: loading ? '#86efac' : '#16a34a', color: '#fff', border: 'none', borderRadius: '12px', fontSize: '15px', fontWeight: '600', cursor: loading ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
            {loading ? <><span style={{ display: 'inline-block', width: '14px', height: '14px', border: '2px solid rgba(255,255,255,0.4)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />Réservation...</> : `Continuer vers le paiement — ${totalPrice}€`}
          </button>

          <p style={{ textAlign: 'center', fontSize: '12px', color: '#9ca3af', marginTop: '12px' }}>
            Le billet sera envoyé par email après confirmation du paiement
          </p>

          <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
        </div>
      )}

      {step === 'payment' && clientSecret && (
        <Elements stripe={stripePromise} options={stripeOptions}>
          <CheckoutForm
            clientSecret={clientSecret}
            amount={totalPrice}
            onSuccess={() => setStep('success')}
          />
        </Elements>
      )}
    </div>
  );
}