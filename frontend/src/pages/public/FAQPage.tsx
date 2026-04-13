import { useState } from 'react';

const faqs = [
  {
    category: 'Réservation',
    items: [
      { q: 'Comment réserver ?', r: 'Créez votre compte gratuitement sur notre site, puis réservez en ligne en quelques minutes. Vous pouvez aussi venir directement en agence.' },
      { q: 'Puis-je annuler ma réservation ?', r: 'Oui, jusqu\'à 48h avant le départ pour un remboursement intégral. Entre 24h et 48h : remboursement à 50%. Moins de 24h : aucun remboursement.' },
      { q: 'Y a-t-il un poids minimum ?', r: 'Non, nous acceptons dès 1 kg. Il n\'y a pas non plus de maximum fixe, contactez-nous pour les très gros volumes.' },
      { q: 'Puis-je réserver sans compte ?', r: 'Vous pouvez venir directement en agence sans compte. Pour réserver en ligne, un compte est nécessaire.' },
    ],
  },
  {
    category: 'Transport',
    items: [
      { q: 'Quel est le délai de livraison ?', r: 'En général 7 à 14 jours selon les destinations au Maroc. Les villes principales (Casablanca, Rabat, Fès, Oujda) sont livrées plus rapidement.' },
      { q: 'Quand partent les cars ?', r: 'Nous organisons des départs réguliers, consultez notre page "Nos voyages" pour voir les prochains départs disponibles.' },
      { q: 'Mes bagages sont-ils assurés ?', r: 'Vos bagages sont couverts en cas de perte ou dommage. Notre responsabilité est limitée à 100€ par colis, sauf déclaration de valeur préalable.' },
    ],
  },
  {
    category: 'Bagages autorisés',
    items: [
      { q: 'Que puis-je envoyer ?', r: 'Vêtements, appareils électroniques, jouets, cadeaux, livres, produits alimentaires non périssables, etc.' },
      { q: 'Que ne puis-je pas envoyer ?', r: 'Armes, munitions, stupéfiants, explosifs, produits dangereux, devises au-delà des plafonds légaux, animaux vivants, contrefaçons.' },
      { q: 'Puis-je envoyer des médicaments ?', r: 'Les médicaments personnels en quantité raisonnable sont acceptés. Contactez-nous pour les cas particuliers.' },
    ],
  },
  {
    category: 'Paiement',
    items: [
      { q: 'Quels modes de paiement acceptez-vous ?', r: 'Carte bancaire en ligne (Visa, Mastercard) via Stripe, espèces en agence, virement bancaire sur devis.' },
      { q: 'Le paiement en ligne est-il sécurisé ?', r: 'Oui, nous utilisons Stripe, certifié PCI DSS. Vos coordonnées bancaires ne sont jamais stockées sur nos serveurs.' },
      { q: 'Puis-je payer en agence ?', r: 'Oui, pour les dépôts en agence, vous pouvez payer sur place en espèces.' },
    ],
  },
  {
    category: 'Suivi',
    items: [
      { q: 'Comment suivre mes bagages ?', r: 'Via votre espace client sur notre site, ou via la page de suivi en entrant votre référence de réservation.' },
      { q: 'Je reçois des notifications ?', r: 'Oui, vous recevrez des emails automatiques à chaque changement de statut (prise en charge, en transit, livré).' },
      { q: 'Que faire si je ne reçois pas mes bagages ?', r: 'Contactez-nous immédiatement à agencebenidrar@gmail.com avec votre référence de réservation.' },
    ],
  },
];

export default function FAQPage() {
  const [openItems, setOpenItems] = useState<string[]>([]);
  const [search, setSearch] = useState('');

  const toggle = (key: string) => {
    setOpenItems(prev => prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]);
  };

  const filtered = faqs.map(cat => ({
    ...cat,
    items: cat.items.filter(item =>
      !search || item.q.toLowerCase().includes(search.toLowerCase()) || item.r.toLowerCase().includes(search.toLowerCase())
    ),
  })).filter(cat => cat.items.length > 0);

  return (
    <div style={{ fontFamily: 'Arial, sans-serif' }}>
      <div style={{ background: '#16a34a', padding: '60px 24px', textAlign: 'center', color: '#fff' }}>
        <h1 style={{ fontSize: '36px', fontWeight: '700', marginBottom: '12px' }}>Questions fréquentes</h1>
        <p style={{ fontSize: '16px', opacity: 0.9, marginBottom: '24px' }}>Trouvez rapidement la réponse à votre question</p>
        <div style={{ maxWidth: '500px', margin: '0 auto' }}>
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Rechercher une question..."
            style={{ width: '100%', padding: '14px 18px', border: 'none', borderRadius: '12px', fontSize: '15px', outline: 'none', boxSizing: 'border-box' as const }} />
        </div>
      </div>

      <div style={{ maxWidth: '800px', margin: '0 auto', padding: '48px 24px' }}>
        {filtered.map(cat => (
          <div key={cat.category} style={{ marginBottom: '40px' }}>
            <h2 style={{ fontSize: '20px', fontWeight: '700', color: '#16a34a', marginBottom: '16px', paddingBottom: '8px', borderBottom: '2px solid #dcfce7' }}>
              {cat.category}
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {cat.items.map((item, i) => {
                const key = `${cat.category}-${i}`;
                const isOpen = openItems.includes(key);
                return (
                  <div key={key} style={{ background: '#fff', borderRadius: '12px', border: `1px solid ${isOpen ? '#bbf7d0' : '#e5e7eb'}`, overflow: 'hidden', transition: 'border-color 0.2s' }}>
                    <button onClick={() => toggle(key)}
                      style={{ width: '100%', padding: '16px 20px', background: 'none', border: 'none', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center', textAlign: 'left', gap: '12px' }}>
                      <span style={{ fontSize: '14px', fontWeight: '600', color: '#111827' }}>❓ {item.q}</span>
                      <span style={{ fontSize: '18px', color: '#16a34a', flexShrink: 0, transition: 'transform 0.2s', transform: isOpen ? 'rotate(45deg)' : 'none' }}>+</span>
                    </button>
                    {isOpen && (
                      <div style={{ padding: '0 20px 16px', fontSize: '14px', color: '#6b7280', lineHeight: '1.7', borderTop: '1px solid #f3f4f6' }}>
                        <div style={{ paddingTop: '12px' }}>{item.r}</div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}

        <div style={{ textAlign: 'center', padding: '32px', background: '#f9fafb', borderRadius: '16px', border: '1px solid #e5e7eb' }}>
          <p style={{ fontSize: '16px', color: '#374151', fontWeight: '600', marginBottom: '8px' }}>Vous n'avez pas trouvé votre réponse ?</p>
          <p style={{ fontSize: '14px', color: '#6b7280', marginBottom: '16px' }}>Notre équipe est là pour vous aider</p>
          <a href="/contact"
            style={{ display: 'inline-block', padding: '12px 24px', background: '#16a34a', color: '#fff', borderRadius: '12px', fontSize: '14px', fontWeight: '700', textDecoration: 'none' }}>
            Nous contacter →
          </a>
        </div>
      </div>
    </div>
  );
}