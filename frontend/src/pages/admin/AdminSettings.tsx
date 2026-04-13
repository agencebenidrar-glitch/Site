import { useEffect, useState } from 'react';
import { getPricing, updatePricing, getServices, updateServices } from '../../api/settings';
import type { Pricing, Services } from '../../api/settings';

export default function AdminSettings() {
  const [pricing, setPricing] = useState<Pricing>({ pricePerKg: 2, pickupFee: 15, deliveryFee: 10 });
  const [services, setServices] = useState<Services>({ pickupEnabled: true, deliveryEnabled: true });
  const [loading, setLoading] = useState(true);
  const [savingPricing, setSavingPricing] = useState(false);
  const [savedPricing, setSavedPricing] = useState(false);
  const [updatingService, setUpdatingService] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([getPricing(), getServices()])
      .then(([p, s]) => { setPricing(p); setServices(s); })
      .finally(() => setLoading(false));
  }, []);

  const handleSavePricing = async () => {
    setSavingPricing(true);
    setSavedPricing(false);
    try {
      const updated = await updatePricing(pricing);
      setPricing(updated);
      setSavedPricing(true);
      setTimeout(() => setSavedPricing(false), 3000);
    } finally {
      setSavingPricing(false);
    }
  };

  const handleToggleService = async (key: keyof Services) => {
    setUpdatingService(key);
    try {
      const updated = await updateServices({ [key]: !services[key] });
      setServices(updated);
    } finally {
      setUpdatingService(null);
    }
  };

  const inputStyle = {
    padding: '10px 14px',
    border: '1.5px solid #e5e7eb',
    borderRadius: '10px',
    fontSize: '16px',
    fontWeight: '700' as const,
    outline: 'none',
    width: '120px',
    textAlign: 'center' as const,
    color: '#16a34a',
  };

  const exampleWeight = 20;
  const totalExample = exampleWeight * pricing.pricePerKg + pricing.pickupFee + pricing.deliveryFee;

  if (loading) return (
    <div style={{ textAlign: 'center', padding: '4rem 0' }}>
      <div style={{ width: '32px', height: '32px', margin: '0 auto', border: '3px solid #e5e7eb', borderTopColor: '#16a34a', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  return (
    <div style={{ maxWidth: '640px' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ fontSize: '20px', fontWeight: '700', color: '#111827', margin: '0 0 4px' }}>Paramètres</h2>
        <p style={{ fontSize: '13px', color: '#9ca3af', margin: 0 }}>
          Gérez les tarifs et les services disponibles
        </p>
      </div>

      {/* Services disponibles */}
      <div style={{ background: '#fff', borderRadius: '16px', border: '0.5px solid #e5e7eb', padding: '24px', marginBottom: '16px' }}>
        <div style={{ fontSize: '14px', fontWeight: '600', color: '#111827', marginBottom: '6px' }}>Services disponibles</div>
        <div style={{ fontSize: '12px', color: '#9ca3af', marginBottom: '20px' }}>
          Activez ou désactivez les services — les options masquées n'apparaîtront plus dans les formulaires de réservation
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {[
            {
              key: 'pickupEnabled' as keyof Services,
              icon: '🏠',
              label: 'Ramassage à domicile (France)',
              desc: `Option "+${pricing.pickupFee}€" dans le formulaire de réservation`,
              warningOff: 'Les clients devront déposer leurs bagages en agence',
            },
            {
              key: 'deliveryEnabled' as keyof Services,
              icon: '📦',
              label: 'Livraison à domicile (Maroc)',
              desc: `Option "+${pricing.deliveryFee}€" dans le formulaire de réservation`,
              warningOff: 'Les clients devront récupérer leurs bagages en agence',
            },
          ].map(service => {
            const isEnabled = services[service.key];
            const isUpdating = updatingService === service.key;
            return (
              <div key={service.key} style={{ background: isEnabled ? '#f0fdf4' : '#f9fafb', borderRadius: '12px', padding: '16px', border: `1px solid ${isEnabled ? '#bbf7d0' : '#e5e7eb'}`, transition: 'all 0.3s' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ fontSize: '28px' }}>{service.icon}</div>
                    <div>
                      <div style={{ fontSize: '14px', fontWeight: '600', color: '#111827', marginBottom: '2px' }}>{service.label}</div>
                      <div style={{ fontSize: '12px', color: '#6b7280' }}>{service.desc}</div>
                    </div>
                  </div>

                  {/* Toggle */}
                  <button
                    onClick={() => handleToggleService(service.key)}
                    disabled={isUpdating}
                    style={{
                      width: '52px', height: '28px', borderRadius: '14px', border: 'none',
                      background: isEnabled ? '#16a34a' : '#d1d5db',
                      cursor: isUpdating ? 'not-allowed' : 'pointer',
                      position: 'relative', transition: 'background 0.3s',
                      flexShrink: 0, opacity: isUpdating ? 0.6 : 1,
                    }}
                  >
                    <div style={{
                      width: '22px', height: '22px', borderRadius: '50%', background: '#fff',
                      position: 'absolute', top: '3px',
                      left: isEnabled ? '27px' : '3px',
                      transition: 'left 0.3s',
                      boxShadow: '0 1px 4px rgba(0,0,0,0.2)',
                    }} />
                  </button>
                </div>

                {/* Status */}
                <div style={{ marginTop: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: isEnabled ? '#16a34a' : '#f59e0b', flexShrink: 0 }} />
                  <span style={{ fontSize: '12px', color: isEnabled ? '#166534' : '#92400e', fontWeight: '500' }}>
                    {isEnabled ? 'Service actif — visible dans les réservations' : `Service désactivé — ${service.warningOff}`}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Tarifs */}
      <div style={{ background: '#fff', borderRadius: '16px', border: '0.5px solid #e5e7eb', padding: '24px', marginBottom: '16px' }}>
        <div style={{ fontSize: '14px', fontWeight: '600', color: '#111827', marginBottom: '20px' }}>Grille tarifaire</div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {[
            { key: 'pricePerKg' as keyof Pricing, label: 'Prix par kilogramme', desc: 'Tarif de base appliqué sur tout le poids', icon: '⚖', unit: '€/kg', color: '#eff6ff', border: '#bfdbfe' },
            { key: 'pickupFee' as keyof Pricing, label: 'Frais de ramassage', desc: 'Supplément ramassage à domicile en France', icon: '🏠', unit: '€', color: '#f0fdf4', border: '#bbf7d0' },
            { key: 'deliveryFee' as keyof Pricing, label: 'Frais de livraison', desc: 'Supplément livraison à domicile au Maroc', icon: '📦', unit: '€', color: '#fef3c7', border: '#fde68a' },
          ].map(field => (
            <div key={field.key} style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '14px', background: field.color, borderRadius: '12px', border: `1px solid ${field.border}` }}>
              <div style={{ fontSize: '24px', flexShrink: 0 }}>{field.icon}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '13px', fontWeight: '600', color: '#111827', marginBottom: '2px' }}>{field.label}</div>
                <div style={{ fontSize: '11px', color: '#6b7280' }}>{field.desc}</div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
                <input
                  type="number" min="0" step="0.5"
                  value={pricing[field.key]}
                  onChange={e => setPricing({ ...pricing, [field.key]: Number(e.target.value) })}
                  style={inputStyle}
                  onFocus={e => e.target.style.borderColor = '#16a34a'}
                  onBlur={e => e.target.style.borderColor = '#e5e7eb'}
                />
                <span style={{ fontSize: '13px', fontWeight: '600', color: '#6b7280' }}>{field.unit}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Aperçu */}
        <div style={{ background: '#f0fdf4', borderRadius: '12px', padding: '16px', marginTop: '16px', border: '0.5px solid #bbf7d0' }}>
          <div style={{ fontSize: '13px', fontWeight: '600', color: '#166534', marginBottom: '10px' }}>Aperçu — exemple 20 kg avec toutes les options</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
            {[
              { label: `20 kg × ${pricing.pricePerKg}€/kg`, value: `${20 * pricing.pricePerKg}€` },
              { label: `Ramassage`, value: `+${pricing.pickupFee}€` },
              { label: `Livraison`, value: `+${pricing.deliveryFee}€` },
            ].map(line => (
              <div key={line.label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: '#166534' }}>
                <span>{line.label}</span><span>{line.value}</span>
              </div>
            ))}
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '17px', fontWeight: '800', color: '#16a34a', marginTop: '8px', paddingTop: '8px', borderTop: '1px solid #bbf7d0' }}>
              <span>Total</span><span>{totalExample}€</span>
            </div>
          </div>
        </div>

        {savedPricing && (
          <div style={{ background: '#f0fdf4', border: '0.5px solid #bbf7d0', color: '#166534', borderRadius: '10px', padding: '10px 14px', fontSize: '13px', marginTop: '12px', textAlign: 'center', fontWeight: '600' }}>
            ✅ Prix mis à jour avec succès !
          </div>
        )}

        <button onClick={handleSavePricing} disabled={savingPricing}
          style={{ width: '100%', padding: '13px', background: savingPricing ? '#86efac' : '#16a34a', color: '#fff', border: 'none', borderRadius: '12px', fontSize: '14px', fontWeight: '600', cursor: savingPricing ? 'not-allowed' : 'pointer', marginTop: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
          {savingPricing ? (
            <><span style={{ display: 'inline-block', width: '14px', height: '14px', border: '2px solid rgba(255,255,255,0.4)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />Sauvegarde...</>
          ) : 'Sauvegarder les prix'}
        </button>

        <p style={{ fontSize: '12px', color: '#9ca3af', textAlign: 'center', marginTop: '8px', margin: '8px 0 0' }}>
          Les nouveaux prix s'appliquent uniquement aux réservations futures
        </p>
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}