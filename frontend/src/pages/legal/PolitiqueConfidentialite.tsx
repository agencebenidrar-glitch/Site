export default function PolitiqueConfidentialite() {
  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '40px 24px' }}>
      <div style={{ background: '#16a34a', borderRadius: '16px', padding: '32px', marginBottom: '32px', color: '#fff' }}>
        <div style={{ fontSize: '24px', fontWeight: '700', marginBottom: '8px' }}>✈ Beni Drar Transport</div>
        <div style={{ fontSize: '16px', opacity: 0.9 }}>Politique de confidentialité & Protection des données</div>
        <div style={{ fontSize: '13px', opacity: 0.8, marginTop: '4px' }}>Conformément au RGPD (Règlement UE 2016/679) et à la loi Informatique et Libertés</div>
      </div>

      {[
        {
          title: '1. Responsable du traitement',
          text: `BENI DRAR SARL, dont le siège social est situé au 37 Boulevard Voltaire, 92600 Asnières-sur-Seine, représentée par Mounia RHOMARI, Gérante (SIRET : 444 406 797 00019), est responsable du traitement de vos données personnelles. Contact : agencebenidrar@gmail.com`,
        },
        {
          title: '2. Données collectées',
          text: `Nous collectons les données suivantes :\n\n• Données d'identification : nom, prénom, adresse email, numéro de téléphone\n• Données de livraison : adresses de ramassage et de livraison\n• Données de transport : poids des bagages, dates, destinations\n• Données de paiement : traitées par Stripe (nous ne stockons pas vos coordonnées bancaires)\n• Données de connexion : adresse IP, date et heure de connexion\n\nCes données sont collectées lors de votre inscription, lors de vos réservations, et lors de vos paiements.`,
        },
        {
          title: '3. Finalités et bases légales',
          text: `Vos données sont traitées pour les finalités suivantes :\n\n• Exécution du contrat de transport : nécessaire pour traiter vos réservations et organiser le transport de vos bagages (base légale : exécution du contrat)\n• Gestion des paiements : traitement sécurisé via Stripe (base légale : exécution du contrat)\n• Communication : envoi de confirmations, notifications de statut et informations relatives à vos expéditions (base légale : exécution du contrat)\n• Obligations légales : conservation des données comptables et fiscales (base légale : obligation légale)\n• Amélioration de nos services : analyse anonymisée de l'utilisation (base légale : intérêt légitime)`,
        },
        {
          title: '4. Durée de conservation',
          text: `Vos données sont conservées pendant les durées suivantes :\n\n• Données de compte client : 3 ans après la dernière activité\n• Données de réservation et transport : 5 ans (obligation comptable et fiscale)\n• Données de paiement : conformément aux obligations de Stripe (13 mois)\n• Logs de connexion : 12 mois\n\nÀ l'expiration de ces délais, vos données sont supprimées ou anonymisées.`,
        },
        {
          title: '5. Destinataires des données',
          text: `Vos données peuvent être partagées avec :\n\n• Notre personnel autorisé (gérants, chauffeurs dans le cadre de leur mission)\n• Stripe Inc. : traitement des paiements (politique disponible sur stripe.com)\n• Prestataires d'hébergement : pour l'hébergement de nos serveurs\n\nNous ne vendons jamais vos données à des tiers. Nous ne les utilisons pas à des fins de marketing sans votre consentement explicite.`,
        },
        {
          title: '6. Transferts hors UE',
          text: `Stripe Inc. est une société américaine. Les transferts de données vers les États-Unis sont encadrés par les clauses contractuelles types approuvées par la Commission européenne. Tous nos autres prestataires sont basés dans l'Union Européenne.`,
        },
        {
          title: '7. Vos droits',
          text: `Conformément au RGPD, vous disposez des droits suivants :\n\n• Droit d'accès : obtenir une copie de vos données personnelles\n• Droit de rectification : corriger des données inexactes\n• Droit à l'effacement : demander la suppression de vos données (« droit à l'oubli »)\n• Droit à la portabilité : recevoir vos données dans un format structuré\n• Droit d'opposition : vous opposer à certains traitements\n• Droit à la limitation : limiter le traitement de vos données\n\nPour exercer ces droits, contactez-nous à : agencebenidrar@gmail.com\n\nVous pouvez également déposer une plainte auprès de la CNIL (www.cnil.fr) si vous estimez que vos droits ne sont pas respectés.`,
        },
        {
          title: '8. Sécurité des données',
          text: `Nous mettons en œuvre les mesures techniques et organisationnelles appropriées pour protéger vos données :\n\n• Chiffrement des mots de passe (bcrypt)\n• Connexions sécurisées HTTPS en production\n• Accès aux données restreint au personnel autorisé\n• Authentification par token JWT avec expiration\n• Sauvegardes régulières de la base de données`,
        },
        {
          title: '9. Cookies',
          text: `Notre site utilise des cookies essentiels au fonctionnement (authentification). Nous utilisons également des cookies de paiement via Stripe. Vous pouvez gérer vos préférences de cookies via le bandeau qui apparaît lors de votre première visite.\n\nAucun cookie publicitaire ou de suivi tiers n'est utilisé sans votre consentement.`,
        },
        {
          title: '10. Contact',
          text: `Pour toute question relative à la protection de vos données personnelles :\n\nBENI DRAR SARL\n37 Boulevard Voltaire\n92600 Asnières-sur-Seine\nEmail : agencebenidrar@gmail.com`,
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