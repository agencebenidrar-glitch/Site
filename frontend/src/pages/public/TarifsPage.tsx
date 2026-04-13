import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getPricing } from '../../api/settings';

export default function TarifsPage() {
  const [weight, setWeight] = useState(20);
  const [pickup, setPickup] = useState(true);
  const [delivery, setDelivery] = useState(true);
  const [pricing, setPricing] = useState({ pricePerKg: 2, pickupFee: 15, deliveryFee: 10 });

  useEffect(() => {
    getPricing().then(setPricing);
  }, []);

  const total = weight * pricing.pricePerKg + (pickup ? pricing.pickupFee : 0) + (delivery ? pricing.deliveryFee : 0);

  return (
    <div style={{ fontFamily: 'Arial, sans-serif' }}>
      <div style={{ background: '#16a34a', padding: '60px 24px', textAlign: 'center', color: '#fff' }}>
        <h1 style={{ fontSize: '36px', fontWeight: '700', marginBottom: '12px' }}>Nos tarifs</h1>
        <p style={{ fontSize: '16px', opacity: 0.9 }}>Des prix transparents, sans frais cachés</p>
      </div>

      <div style={{ maxWidth: '900px', margin: '0 auto', padding: '48px 24px' }}>

        <h2 style={{ fontSize: '24px', fontWeight: '700', color: '#111827', marginBottom: '24px', textAlign: 'center' }}>Grille tarifaire</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '16px', marginBottom: '48px' }}>
          {[
            { icon: '⚖', label: 'Transport de bagages', price: `${pricing.pricePerKg}€/kg`, desc: 'Prix par kilogramme, dans les deux sens', highlight: false },
            { icon: '🏠', label: 'Ramassage à domicile', price: `${pricing.pickupFee}€`, desc: 'On vient chercher vos bagages en France', highlight: true },
            { icon: '📦', label: 'Livraison à domicile', price: `${pricing.deliveryFee}€`, desc: 'Livraison chez vous au Maroc', highlight: false },
            { icon: '🏢', label: 'Dépôt/Récupération agence', price: 'Gratuit', desc: 'Vous déposez ou récupérez en agence', highlight: false },
          ].map(t => (
            <div key={t.label} style={{ background: t.highlight ? '#16a34a' : '#fff', borderRadius: '16px', padding: '28px', border: t.highlight ? 'none' : '1px solid #e5e7eb', textAlign: 'center' }}>
              <div style={{ fontSize: '32px', marginBottom: '12px' }}>{t.icon}</div>
              <div style={{ fontSize: '14px', color: t.highlight ? 'rgba(255,255,255,0.8)' : '#6b7280', marginBottom: '8px' }}>{t.label}</div>
              <div style={{ fontSize: '32px', fontWeight: '800', color: t.highlight ? '#fff' : '#16a34a', marginBottom: '8px' }}>{t.price}</div>
              <div style={{ fontSize: '12px', color: t.highlight ? 'rgba(255,255,255,0.7)' : '#9ca3af' }}>{t.desc}</div>
            </div>
          ))}
        </div>

        {/* Simulateur */}
        <div style={{ background: '#f0fdf4', borderRadius: '20px', padding: '36px', border: '1px solid #bbf7d0', marginBottom: '48px' }}>
          <h2 style={{ fontSize: '22px', fontWeight: '700', color: '#111827', marginBottom: '8px', textAlign: 'center' }}>
            Calculateur de prix
          </h2>
          <p style={{ fontSize: '14px', color: '#6b7280', textAlign: 'center', marginBottom: '32px' }}>
            Estimez le coût de votre envoi
          </p>

          <div style={{ maxWidth: '400px', margin: '0 auto' }}>
            <div style={{ marginBottom: '20px' }}>
              <label style={{ fontSize: '14px', fontWeight: '600', color: '#374151', display: 'block', marginBottom: '8px' }}>
                Poids des bagages : <span style={{ color: '#16a34a' }}>{weight} kg</span>
              </label>
              <input type="range" min="1" max="200" value={weight}
                onChange={e => setWeight(Number(e.target.value))}
                style={{ width: '100%' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#9ca3af', marginTop: '4px' }}>
                <span>1 kg</span><span>200 kg</span>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '24px' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}>
                <input type="checkbox" checked={pickup} onChange={e => setPickup(e.target.checked)}
                  style={{ width: '18px', height: '18px', cursor: 'pointer' }} />
                <span style={{ fontSize: '14px', color: '#374151' }}>
                  Ramassage à domicile en France (+{pricing.pickupFee}€)
                </span>
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}>
                <input type="checkbox" checked={delivery} onChange={e => setDelivery(e.target.checked)}
                  style={{ width: '18px', height: '18px', cursor: 'pointer' }} />
                <span style={{ fontSize: '14px', color: '#374151' }}>
                  Livraison à domicile au Maroc (+{pricing.deliveryFee}€)
                </span>
              </label>
            </div>

            <div style={{ background: '#fff', borderRadius: '14px', padding: '20px', border: '1px solid #bbf7d0' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', color: '#166534' }}>
                  <span>{weight} kg × {pricing.pricePerKg}€</span>
                  <span>{weight * pricing.pricePerKg}€</span>
                </div>
                {pickup && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', color: '#166534' }}>
                    <span>Ramassage</span><span>{pricing.pickupFee}€</span>
                  </div>
                )}
                {delivery && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', color: '#166534' }}>
                    <span>Livraison</span><span>{pricing.deliveryFee}€</span>
                  </div>
                )}
              </div>
              <div style={{ borderTop: '1px solid #bbf7d0', paddingTop: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '16px', fontWeight: '700', color: '#166534' }}>Total estimé</span>
                <span style={{ fontSize: '28px', fontWeight: '800', color: '#16a34a' }}>{total}€</span>
              </div>
            </div>

            <div style={{ textAlign: 'center', marginTop: '20px' }}>
              <Link to="/register"
                style={{ display: 'inline-block', padding: '12px 28px', background: '#16a34a', color: '#fff', borderRadius: '12px', fontSize: '14px', fontWeight: '700', textDecoration: 'none' }}>
                Réserver pour {total}€ →
              </Link>
            </div>
          </div>
        </div>

        {/* Infos */}
        <div style={{ background: '#fff', borderRadius: '16px', border: '1px solid #e5e7eb', padding: '28px' }}>
          <h3 style={{ fontSize: '18px', fontWeight: '700', color: '#111827', marginBottom: '16px' }}>Informations importantes</h3>
          <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {[
              'Les prix sont en euros TTC, aucun frais caché',
              'Poids minimum : 1 kg, pas de maximum',
              'Paiement sécurisé par carte bancaire en ligne',
              'Paiement en agence également accepté',
              'Codes promo disponibles pour les clients réguliers',
              'Devis gratuit pour les envois professionnels',
            ].map(info => (
              <li key={info} style={{ display: 'flex', gap: '10px', fontSize: '14px', color: '#374151' }}>
                <span style={{ color: '#16a34a', fontWeight: '700' }}>✓</span>
                <span>{info}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}