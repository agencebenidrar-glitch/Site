import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getPricing } from '../../api/settings';

export default function HomePage() {
  const navigate = useNavigate();
  const [trackingRef, setTrackingRef] = useState('');
  const [pricing, setPricing] = useState({ pricePerKg: 2, pickupFee: 15, deliveryFee: 10 });

  useEffect(() => {
    getPricing().then(setPricing);
  }, []);

  const handleTrack = (e: React.FormEvent) => {
    e.preventDefault();
    if (trackingRef.trim()) navigate(`/track/${trackingRef.trim()}`);
  };

  const exampleTotal = 20 * pricing.pricePerKg + pricing.pickupFee + pricing.deliveryFee;

  const services = [
    { icon: '🏠', title: 'Ramassage à domicile', desc: 'Nous venons chercher vos bagages directement chez vous en France', price: `+${pricing.pickupFee}€`, color: '#f0fdf4', border: '#bbf7d0' },
    { icon: '✈', title: 'Transport sécurisé', desc: 'Vos bagages voyagent en toute sécurité avec notre équipe expérimentée', price: `${pricing.pricePerKg}€/kg`, color: '#eff6ff', border: '#bfdbfe' },
    { icon: '📦', title: 'Livraison au Maroc', desc: 'Livraison directement à l\'adresse de votre choix au Maroc', price: `+${pricing.deliveryFee}€`, color: '#f0fdf4', border: '#bbf7d0' },
    { icon: '📱', title: 'Suivi en temps réel', desc: 'Suivez vos bagages en direct grâce à notre système de tracking', price: 'Gratuit', color: '#fef3c7', border: '#fde68a' },
    { icon: '🔒', title: 'Paiement sécurisé', desc: 'Paiement par carte bancaire sécurisé via Stripe', price: 'En ligne', color: '#f5f3ff', border: '#ddd6fe' },
    { icon: '📧', title: 'Notifications email', desc: 'Recevez des emails à chaque étape du transport de vos bagages', price: 'Inclus', color: '#fef2f2', border: '#fecaca' },
  ];

  const steps = [
    { num: '1', title: 'Créez votre compte', desc: 'Inscription gratuite en 2 minutes', icon: '👤' },
    { num: '2', title: 'Réservez en ligne', desc: 'Choisissez votre départ et vos options', icon: '📋' },
    { num: '3', title: 'On récupère vos bagages', desc: 'Ramassage à domicile ou dépôt en agence', icon: '🚐' },
    { num: '4', title: 'Livraison au Maroc', desc: 'À domicile ou en agence partenaire', icon: '✅' },
  ];

  const faqs = [
    { q: 'Quel est le délai de livraison ?', r: 'Le délai habituel est de 7 à 14 jours selon les destinations.' },
    { q: 'Y a-t-il un poids minimum ?', r: 'Non, nous acceptons dès 1 kg. Plus vous expédiez, plus c\'est rentable.' },
    { q: 'Que puis-je envoyer ?', r: 'Vêtements, appareils électroniques, cadeaux, etc. Les produits dangereux et illicites sont interdits.' },
    { q: 'Comment suivre mes bagages ?', r: 'Via votre espace client ou via notre page de suivi avec votre référence.' },
  ];

  return (
    <div style={{ fontFamily: 'Arial, sans-serif' }}>

      {/* Hero */}
      <div style={{ background: '#16a34a', padding: '80px 24px', textAlign: 'center', color: '#fff' }}>
        <div style={{ maxWidth: '700px', margin: '0 auto' }}>
          <div style={{ fontSize: '32px', marginBottom: '16px' }}>🇫🇷 ✈ 🇲🇦</div>
          <h1 style={{ fontSize: '42px', fontWeight: '800', marginBottom: '16px', lineHeight: '1.2' }}>
            Transport de bagages<br />France ↔ Maroc
          </h1>
          <p style={{ fontSize: '18px', opacity: 0.9, marginBottom: '32px', lineHeight: '1.6' }}>
            Ramassage à domicile en France, livraison porte à porte au Maroc.<br />
            Depuis 2002, la confiance de milliers de familles.
          </p>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/reserver"
              style={{ padding: '14px 28px', background: '#fff', color: '#16a34a', borderRadius: '12px', fontSize: '15px', fontWeight: '700', textDecoration: 'none' }}>
              Réserver maintenant →
            </Link>
            <Link to="/tarifs"
              style={{ padding: '14px 28px', background: 'transparent', color: '#fff', border: '2px solid rgba(255,255,255,0.8)', borderRadius: '12px', fontSize: '15px', fontWeight: '600', textDecoration: 'none' }}>
              Voir les tarifs
            </Link>
          </div>
          <div style={{ display: 'flex', gap: '32px', justifyContent: 'center', marginTop: '40px', flexWrap: 'wrap' }}>
            {[
              { num: `${pricing.pricePerKg}€/kg`, label: 'Prix du transport' },
              { num: '+20 ans', label: "D'expérience" },
              { num: '2x/mois', label: 'Départs réguliers' },
              { num: '100%', label: 'Bagages livrés' },
            ].map(stat => (
              <div key={stat.label} style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '24px', fontWeight: '800' }}>{stat.num}</div>
                <div style={{ fontSize: '13px', opacity: 0.8, marginTop: '2px' }}>{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Suivi rapide */}
      <div style={{ background: '#f9fafb', padding: '24px', borderBottom: '1px solid #e5e7eb' }}>
        <div style={{ maxWidth: '600px', margin: '0 auto' }}>
          <form onSubmit={handleTrack} style={{ display: 'flex', gap: '10px' }}>
            <input
              value={trackingRef}
              onChange={e => setTrackingRef(e.target.value.toUpperCase())}
              placeholder="Entrez votre référence de suivi (ex: F265DB19)..."
              style={{ flex: 1, padding: '12px 16px', border: '1.5px solid #e5e7eb', borderRadius: '10px', fontSize: '14px', outline: 'none' }}
              onFocus={e => e.target.style.borderColor = '#16a34a'}
              onBlur={e => e.target.style.borderColor = '#e5e7eb'}
            />
            <button type="submit"
              style={{ padding: '12px 20px', background: '#16a34a', color: '#fff', border: 'none', borderRadius: '10px', fontSize: '14px', fontWeight: '600', cursor: 'pointer', whiteSpace: 'nowrap' }}>
              Suivre mon colis
            </button>
          </form>
        </div>
      </div>

      {/* Services */}
      <div style={{ padding: '80px 24px', background: '#fff' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '48px' }}>
            <h2 style={{ fontSize: '32px', fontWeight: '700', color: '#111827', marginBottom: '12px' }}>Nos services</h2>
            <p style={{ fontSize: '16px', color: '#6b7280' }}>Tout ce dont vous avez besoin pour envoyer vos bagages sereinement</p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '16px' }}>
            {services.map(s => (
              <div key={s.title} style={{ background: s.color, border: `1px solid ${s.border}`, borderRadius: '16px', padding: '24px' }}>
                <div style={{ fontSize: '32px', marginBottom: '12px' }}>{s.icon}</div>
                <div style={{ fontSize: '16px', fontWeight: '700', color: '#111827', marginBottom: '8px' }}>{s.title}</div>
                <div style={{ fontSize: '13px', color: '#6b7280', lineHeight: '1.6', marginBottom: '12px' }}>{s.desc}</div>
                <div style={{ fontSize: '14px', fontWeight: '700', color: '#16a34a' }}>{s.price}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Comment ça marche */}
      <div style={{ padding: '80px 24px', background: '#f9fafb' }}>
        <div style={{ maxWidth: '900px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '48px' }}>
            <h2 style={{ fontSize: '32px', fontWeight: '700', color: '#111827', marginBottom: '12px' }}>Comment ça marche ?</h2>
            <p style={{ fontSize: '16px', color: '#6b7280' }}>En 4 étapes simples</p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' }}>
            {steps.map((step, i) => (
              <div key={step.num} style={{ textAlign: 'center', position: 'relative' }}>
                <div style={{ width: '60px', height: '60px', background: '#16a34a', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', fontSize: '24px' }}>
                  {step.icon}
                </div>
                <div style={{ position: 'absolute', top: '20px', left: 'calc(50% + 30px)', right: 0, height: '2px', background: i < steps.length - 1 ? '#d1fae5' : 'transparent' }} />
                <div style={{ fontSize: '12px', fontWeight: '700', color: '#16a34a', marginBottom: '4px' }}>ÉTAPE {step.num}</div>
                <div style={{ fontSize: '15px', fontWeight: '700', color: '#111827', marginBottom: '8px' }}>{step.title}</div>
                <div style={{ fontSize: '13px', color: '#6b7280' }}>{step.desc}</div>
              </div>
            ))}
          </div>
          <div style={{ textAlign: 'center', marginTop: '48px' }}>
            <Link to="/reserver"
              style={{ padding: '14px 32px', background: '#16a34a', color: '#fff', borderRadius: '12px', fontSize: '15px', fontWeight: '700', textDecoration: 'none' }}>
              Commencer maintenant →
            </Link>
          </div>
        </div>
      </div>

      {/* Tarifs aperçu */}
      <div style={{ padding: '80px 24px', background: '#fff' }}>
        <div style={{ maxWidth: '800px', margin: '0 auto', textAlign: 'center' }}>
          <h2 style={{ fontSize: '32px', fontWeight: '700', color: '#111827', marginBottom: '12px' }}>Tarifs transparents</h2>
          <p style={{ fontSize: '16px', color: '#6b7280', marginBottom: '48px' }}>Pas de frais cachés, tout est inclus</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '32px' }}>
            {[
              { label: 'Transport', price: `${pricing.pricePerKg}€`, unit: '/kg', desc: 'France → Maroc ou Maroc → France', highlight: false },
              { label: 'Ramassage domicile', price: `${pricing.pickupFee}€`, unit: '', desc: 'On vient chez vous en France', highlight: true },
              { label: 'Livraison domicile', price: `${pricing.deliveryFee}€`, unit: '', desc: 'On livre chez vous au Maroc', highlight: false },
            ].map(p => (
              <div key={p.label} style={{ background: p.highlight ? '#16a34a' : '#f9fafb', borderRadius: '16px', padding: '24px', border: `1px solid ${p.highlight ? '#16a34a' : '#e5e7eb'}` }}>
                <div style={{ fontSize: '13px', color: p.highlight ? 'rgba(255,255,255,0.8)' : '#6b7280', marginBottom: '8px' }}>{p.label}</div>
                <div style={{ fontSize: '36px', fontWeight: '800', color: p.highlight ? '#fff' : '#16a34a' }}>
                  {p.price}<span style={{ fontSize: '16px' }}>{p.unit}</span>
                </div>
                <div style={{ fontSize: '12px', color: p.highlight ? 'rgba(255,255,255,0.7)' : '#9ca3af', marginTop: '8px' }}>{p.desc}</div>
              </div>
            ))}
          </div>
          <div style={{ background: '#f0fdf4', borderRadius: '12px', padding: '16px 24px', display: 'inline-block', border: '1px solid #bbf7d0' }}>
            <span style={{ fontSize: '14px', color: '#166534' }}>Exemple : 20 kg + ramassage + livraison = </span>
            <span style={{ fontSize: '18px', fontWeight: '800', color: '#16a34a' }}>{exampleTotal}€ TTC</span>
          </div>
          <div style={{ marginTop: '24px' }}>
            <Link to="/tarifs" style={{ color: '#16a34a', fontSize: '14px', fontWeight: '600', textDecoration: 'none' }}>
              Voir la grille tarifaire complète →
            </Link>
          </div>
        </div>
      </div>

      {/* Pourquoi nous */}
      <div style={{ padding: '80px 24px', background: '#1f2937', color: '#fff' }}>
        <div style={{ maxWidth: '1000px', margin: '0 auto', textAlign: 'center' }}>
          <h2 style={{ fontSize: '32px', fontWeight: '700', marginBottom: '12px' }}>Pourquoi choisir Beni Drar ?</h2>
          <p style={{ fontSize: '16px', color: '#9ca3af', marginBottom: '48px' }}>Plus de 20 ans au service des familles franco-marocaines</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '24px' }}>
            {[
              { icon: '🏆', title: 'Depuis 2002', desc: '20+ ans d\'expérience dans le transport France-Maroc' },
              { icon: '🔒', title: 'Fiable & sécurisé', desc: 'Vos bagages sont assurés pendant tout le transport' },
              { icon: '📱', title: 'Suivi en ligne', desc: 'Suivez vos bagages en temps réel depuis votre téléphone' },
              { icon: '💬', title: 'Réactif', desc: 'Notre équipe répond rapidement à toutes vos questions' },
            ].map(r => (
              <div key={r.title} style={{ padding: '24px', background: '#374151', borderRadius: '16px', textAlign: 'center' }}>
                <div style={{ fontSize: '32px', marginBottom: '12px' }}>{r.icon}</div>
                <div style={{ fontSize: '15px', fontWeight: '700', marginBottom: '8px' }}>{r.title}</div>
                <div style={{ fontSize: '13px', color: '#9ca3af', lineHeight: '1.6' }}>{r.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* FAQ aperçu */}
      <div style={{ padding: '80px 24px', background: '#fff' }}>
        <div style={{ maxWidth: '700px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '48px' }}>
            <h2 style={{ fontSize: '32px', fontWeight: '700', color: '#111827', marginBottom: '12px' }}>Questions fréquentes</h2>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '32px' }}>
            {faqs.map(faq => (
              <div key={faq.q} style={{ background: '#f9fafb', borderRadius: '12px', padding: '20px', border: '1px solid #e5e7eb' }}>
                <div style={{ fontSize: '14px', fontWeight: '700', color: '#111827', marginBottom: '8px' }}>❓ {faq.q}</div>
                <div style={{ fontSize: '13px', color: '#6b7280', lineHeight: '1.6' }}>{faq.r}</div>
              </div>
            ))}
          </div>
          <div style={{ textAlign: 'center' }}>
            <Link to="/faq" style={{ color: '#16a34a', fontSize: '14px', fontWeight: '600', textDecoration: 'none' }}>
              Voir toutes les questions →
            </Link>
          </div>
        </div>
      </div>

      {/* CTA final */}
      <div style={{ padding: '80px 24px', background: '#16a34a', textAlign: 'center', color: '#fff' }}>
        <h2 style={{ fontSize: '32px', fontWeight: '700', marginBottom: '12px' }}>Prêt à envoyer vos bagages ?</h2>
        <p style={{ fontSize: '16px', opacity: 0.9, marginBottom: '32px' }}>Rejoignez des milliers de familles qui nous font confiance</p>
        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to="/reserver"
            style={{ padding: '14px 28px', background: '#fff', color: '#16a34a', borderRadius: '12px', fontSize: '15px', fontWeight: '700', textDecoration: 'none' }}>
            Réserver sans compte
          </Link>
          <Link to="/register"
            style={{ padding: '14px 28px', background: 'transparent', color: '#fff', border: '2px solid rgba(255,255,255,0.8)', borderRadius: '12px', fontSize: '15px', fontWeight: '600', textDecoration: 'none' }}>
            Créer mon compte
          </Link>
          <Link to="/contact"
            style={{ padding: '14px 28px', background: 'transparent', color: '#fff', border: '2px solid rgba(255,255,255,0.4)', borderRadius: '12px', fontSize: '15px', fontWeight: '600', textDecoration: 'none' }}>
            Nous contacter
          </Link>
        </div>
      </div>

    </div>
  );
}