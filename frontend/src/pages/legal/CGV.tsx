export default function CGV() {
  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '40px 24px' }}>
      <div style={{ background: '#16a34a', borderRadius: '16px', padding: '32px', marginBottom: '32px', color: '#fff' }}>
        <div style={{ fontSize: '24px', fontWeight: '700', marginBottom: '8px' }}>✈ Beni Drar Transport</div>
        <div style={{ fontSize: '16px', opacity: 0.9 }}>Conditions Générales de Vente</div>
      </div>

      {[
        {
          title: '1. Objet',
          text: `Les présentes Conditions Générales de Vente (CGV) régissent les relations contractuelles entre BENI DRAR SARL (ci-après « le Prestataire ») et tout client (ci-après « le Client ») souhaitant utiliser les services de transport de bagages entre la France et le Maroc.\n\nToute réservation implique l'acceptation sans réserve des présentes CGV.`,
        },
        {
          title: '2. Prestations',
          text: `BENI DRAR SARL propose les services suivants :\n\n• Transport de bagages entre la France et le Maroc\n• Ramassage à domicile en France (en option, supplément applicable)\n• Livraison à domicile au Maroc (en option, supplément applicable)\n• Dépôt et récupération en agence (option gratuite)\n\nLes destinations et horaires sont précisés lors de la réservation.`,
        },
        {
          title: '3. Tarifs',
          text: `Les prix sont exprimés en euros TTC et comprennent :\n\n• Transport : 2€ par kilogramme\n• Ramassage à domicile (France) : +15€\n• Livraison à domicile (Maroc) : +10€\n\nLes tarifs peuvent être modifiés à tout moment, mais les prix applicables sont ceux en vigueur au moment de la réservation. Des codes promotionnels peuvent être appliqués sous réserve de validité.`,
        },
        {
          title: '4. Réservation',
          text: `La réservation est effectuée via notre plateforme en ligne ou directement en agence. Elle devient définitive après :\n\n1. Validation du formulaire de réservation\n2. Paiement en ligne (ou engagement de paiement en agence)\n3. Réception de l'email de confirmation\n\nLe Client est responsable de l'exactitude des informations fournies (adresses, poids, coordonnées).`,
        },
        {
          title: '5. Paiement',
          text: `Le paiement peut être effectué :\n\n• En ligne par carte bancaire via Stripe (sécurisé 3DS)\n• En agence en espèces ou par virement\n\nLe paiement en ligne est requis pour toute prestation de ramassage à domicile. En cas de non-paiement, BENI DRAR se réserve le droit d'annuler la réservation.`,
        },
        {
          title: '6. Annulation et remboursement',
          text: `• Annulation plus de 48h avant le départ : remboursement intégral\n• Annulation entre 24h et 48h avant le départ : remboursement à 50%\n• Annulation moins de 24h avant le départ : aucun remboursement\n\nToute demande d'annulation doit être adressée par email à agencebenidrar@gmail.com avec la référence de réservation.`,
        },
        {
          title: '7. Responsabilité du prestataire',
          text: `BENI DRAR SARL s'engage à :\n\n• Transporter les bagages dans les délais annoncés\n• Assurer la sécurité des bagages pendant le transport\n• Informer le client de tout retard significatif\n\nEn cas de perte ou de dommage, notre responsabilité est limitée à la valeur déclarée des bagages dans la limite de 100€ par colis, sauf déclaration de valeur spécifique convenue à l'avance.\n\nNous déclinons toute responsabilité pour :\n• Les objets de valeur non déclarés\n• Les denrées périssables\n• Les documents officiels`,
        },
        {
          title: '8. Obligations du client',
          text: `Le Client s'engage à :\n\n• Fournir des informations exactes lors de la réservation\n• Respecter les délais de dépôt des bagages\n• Ne pas expédier de marchandises illicites, dangereuses ou soumises à des réglementations spécifiques\n• S'assurer que les bagages sont correctement emballés\n\nTout manquement peut entraîner l'annulation sans remboursement et engage la responsabilité du Client.`,
        },
        {
          title: '9. Marchandises prohibées',
          text: `Il est strictement interdit d'expédier :\n\n• Armes, munitions et explosifs\n• Stupéfiants et substances illicites\n• Devises supérieures aux plafonds légaux\n• Animaux vivants\n• Marchandises dangereuses (produits chimiques, gaz, etc.)\n• Contrefaçons\n\nBENI DRAR se réserve le droit de refuser ou d'ouvrir tout colis suspect sans préavis.`,
        },
        {
          title: '10. Litiges et médiation',
          text: `En cas de litige, le Client est invité à contacter notre service client à agencebenidrar@gmail.com. En l'absence de résolution amiable, le Client peut recourir à la médiation de la consommation. Le droit applicable est le droit français. Les tribunaux d'Asnières-sur-Seine sont compétents pour tout litige.`,
        },
      ].map(section => (
        <div key={section.title} style={{ background: '#fff', borderRadius: '12px', border: '0.5px solid #e5e7eb', padding: '24px', marginBottom: '16px' }}>
          <h2 style={{ fontSize: '15px', fontWeight: '700', color: '#111827', marginBottom: '12px', paddingBottom: '8px', borderBottom: '2px solid #16a34a' }}>
            {section.title}
          </h2>
          <p style={{ fontSize: '13px', color: '#374151', lineHeight: '1.8', whiteSpace: 'pre-line' }}>
            {section.text}
          </p>
        </div>
      ))}

      <p style={{ textAlign: 'center', fontSize: '12px', color: '#9ca3af', marginTop: '32px' }}>
        Dernière mise à jour : {new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
      </p>
    </div>
  );
}