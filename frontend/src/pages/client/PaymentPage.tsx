import { useEffect, useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { createPaymentIntent, confirmPayment } from '../../api/payments';

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY);

function CheckoutForm({ amount, clientSecret }: {
  amount: number;
  bookingId: string;
  clientSecret: string;
}) {
  const stripe = useStripe();
  const elements = useElements();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements) return;

    setLoading(true);
    setError('');

    try {
      const { error: submitError } = await elements.submit();
      if (submitError) {
        setError(submitError.message || 'Erreur de validation');
        setLoading(false);
        return;
      }

      const { error: confirmError, paymentIntent } = await stripe.confirmPayment({
        elements,
        clientSecret,
        confirmParams: {
          return_url: `${window.location.origin}/client/bookings`,
        },
        redirect: 'if_required',
      });

      if (confirmError) {
        setError(confirmError.message || 'Erreur de paiement');
        setLoading(false);
        return;
      }

      console.log('PaymentIntent status:', paymentIntent?.status);
      console.log('PaymentIntent id:', paymentIntent?.id);

      if (paymentIntent?.status === 'succeeded') {
        try {
          const res = await confirmPayment(paymentIntent.id);
          console.log('Backend confirm:', res);
        } catch (err) {
          console.error('Erreur confirmation backend:', err);
        }
      }

      navigate('/client/bookings');
    } catch (err) {
      console.error('Erreur generale:', err);
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div style={{
        background: '#fff', borderRadius: '16px',
        border: '0.5px solid #e5e7eb', padding: '24px', marginBottom: '16px',
      }}>
        <div style={{ fontSize: '15px', fontWeight: '600', color: '#111827', marginBottom: '16px' }}>
          Informations de paiement
        </div>
        <PaymentElement />
      </div>

      {error && (
        <div style={{
          background: '#fef2f2', border: '0.5px solid #fecaca',
          color: '#b91c1c', borderRadius: '10px',
          padding: '10px 14px', fontSize: '13px', marginBottom: '12px',
        }}>
          ⚠ {error}
        </div>
      )}

      <button
        type="submit"
        disabled={!stripe || loading}
        style={{
          width: '100%', padding: '14px',
          background: loading ? '#86efac' : '#16a34a',
          color: '#fff', border: 'none', borderRadius: '12px',
          fontSize: '15px', fontWeight: '600',
          cursor: loading ? 'not-allowed' : 'pointer',
          display: 'flex', alignItems: 'center',
          justifyContent: 'center', gap: '8px',
        }}
      >
        {loading ? (
          <>
            <span style={{
              display: 'inline-block', width: '14px', height: '14px',
              border: '2px solid rgba(255,255,255,0.4)', borderTopColor: '#fff',
              borderRadius: '50%', animation: 'spin 0.7s linear infinite',
            }} />
            Paiement en cours...
          </>
        ) : `Payer ${amount}€`}
      </button>

      <p style={{ textAlign: 'center', fontSize: '12px', color: '#9ca3af', marginTop: '12px' }}>
        Paiement securise par Stripe 🔒
      </p>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </form>
  );
}

export default function PaymentPage() {
  const { bookingId } = useParams<{ bookingId: string }>();
  const navigate = useNavigate();
  const [clientSecret, setClientSecret] = useState('');
  const [amount, setAmount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!bookingId) return;
    createPaymentIntent(bookingId)
      .then(data => {
        setClientSecret(data.clientSecret);
        setAmount(data.amount);
      })
      .catch((err) => {
        const msg = err.response?.data?.message || 'Impossible de charger le paiement';
        if (msg.includes('deja payee') || msg.includes('already paid')) {
          navigate('/client/bookings');
        } else {
          setError(msg);
        }
      })
      .finally(() => setLoading(false));
  }, [bookingId]);

  const stripeOptions = useMemo(() => ({
    clientSecret,
    appearance: {
      theme: 'stripe' as const,
      variables: {
        colorPrimary: '#16a34a',
        borderRadius: '10px',
      },
    },
  }), [clientSecret]);

  if (loading) return (
    <div style={{ textAlign: 'center', padding: '4rem 0' }}>
      <div style={{
        width: '32px', height: '32px', margin: '0 auto',
        border: '3px solid #e5e7eb', borderTopColor: '#16a34a',
        borderRadius: '50%', animation: 'spin 0.7s linear infinite',
      }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );

  if (error) return (
    <div style={{ textAlign: 'center', padding: '4rem 0' }}>
      <p style={{ color: '#ef4444', marginBottom: '16px' }}>{error}</p>
      <button
        onClick={() => navigate('/client/bookings')}
        style={{ background: '#f3f4f6', border: 'none', borderRadius: '8px', padding: '8px 16px', cursor: 'pointer', fontSize: '13px' }}
      >
        Retour
      </button>
    </div>
  );

  return (
    <div style={{ maxWidth: '480px', margin: '0 auto' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <button
          onClick={() => navigate('/client/bookings')}
          style={{ background: 'none', border: 'none', color: '#6b7280', cursor: 'pointer', fontSize: '14px', padding: 0 }}
        >
          ← Retour
        </button>
        <h2 style={{ fontSize: '20px', fontWeight: '700', color: '#111827', margin: '8px 0 4px' }}>
          Paiement
        </h2>
        <p style={{ fontSize: '13px', color: '#9ca3af', margin: 0 }}>
          Reservation #{bookingId?.slice(0, 8).toUpperCase()}
        </p>
      </div>

      <div style={{
        background: 'linear-gradient(135deg, #16a34a, #15803d)',
        borderRadius: '16px', padding: '20px',
        marginBottom: '1.5rem', color: '#fff',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      }}>
        <div>
          <div style={{ fontSize: '12px', opacity: 0.8, marginBottom: '4px' }}>Montant a payer</div>
          <div style={{ fontSize: '32px', fontWeight: '700' }}>{amount}€</div>
        </div>
        <div style={{ fontSize: '40px' }}>💳</div>
      </div>

      {clientSecret && (
        <Elements stripe={stripePromise} options={stripeOptions}>
          <CheckoutForm amount={amount} bookingId={bookingId!} clientSecret={clientSecret} />
        </Elements>
      )}
    </div>
  );
}