export default function MentionsLegales() {
  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '40px 24px', fontFamily: 'Arial, sans-serif' }}>
      <div style={{ background: '#16a34a', borderRadius: '16px', padding: '32px', marginBottom: '32px', color: '#fff' }}>
        <div style={{ fontSize: '24px', fontWeight: '700', marginBottom: '8px' }}>✈ Beni Drar Transport</div>
        <div style={{ fontSize: '16px', opacity: 0.9 }}>Mentions légales</div>
      </div>

      {[
        {
          title: '1. Éditeur du site',
          content: [
            ['Raison sociale', 'BENI DRAR'],
            ['Forme juridique', 'Société à Responsabilité Limitée (SARL)'],
            ['Capital social', '30 000 €'],
            ['SIREN', '444 406 797'],
            ['SIRET', '444 406 797 00019'],
            ['N° TVA intracommunautaire', 'FR23 444 406 797'],
            ['Code APE/NAF', '49.39B – Autres transports routiers de voyageurs'],
            ['Adresse du siège', '37 Boulevard Voltaire, 92600 Asnières-sur-Seine, France'],
            ['Email', 'agencebenidrar@gmail.com'],
            ['Responsable de la publication', 'Mounia RHOMARI, Gérante'],
          ],
        },
        {
          title: '2. Hébergement',
          content: [
            ['Hébergeur', 'À compléter lors du déploiement (ex: OVH SAS)'],
            ['Adresse', 'À compléter'],
          ],
        },
        {
          title: '3. Activité',
          content: [
            ['Activité principale', 'Transport de bagages et de personnes entre la France et le Maroc'],
            ['Zone géographique', 'France – Maroc'],
          ],
        },
      ].map(section => (
        <div key={section.title} style={{ background: '#fff', borderRadius: '12px', border: '0.5px solid #e5e7eb', padding: '24px', marginBottom: '16px' }}>
          <h2 style={{ fontSize: '16px', fontWeight: '700', color: '#111827', marginBottom: '16px', paddingBottom: '8px', borderBottom: '2px solid #16a34a' }}>
            {section.title}
          </h2>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <tbody>
              {section.content.map(([label, value]) => (
                <tr key={label} style={{ borderBottom: '0.5px solid #f3f4f6' }}>
                  <td style={{ padding: '8px 0', color: '#6b7280', fontSize: '13px', width: '40%', fontWeight: '500' }}>{label}</td>
                  <td style={{ padding: '8px 0', color: '#111827', fontSize: '13px' }}>{value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}

      <div style={{ background: '#fff', borderRadius: '12px', border: '0.5px solid #e5e7eb', padding: '24px', marginBottom: '16px' }}>
        <h2 style={{ fontSize: '16px', fontWeight: '700', color: '#111827', marginBottom: '12px', paddingBottom: '8px', borderBottom: '2px solid #16a34a' }}>
          4. Propriété intellectuelle
        </h2>
        <p style={{ fontSize: '13px', color: '#374151', lineHeight: '1.7' }}>
          L'ensemble des contenus présents sur ce site (textes, images, logo, marques) sont la propriété exclusive de BENI DRAR SARL et sont protégés par les lois françaises et internationales relatives à la propriété intellectuelle. Toute reproduction, représentation, modification ou exploitation non autorisée est strictement interdite.
        </p>
      </div>

      <div style={{ background: '#fff', borderRadius: '12px', border: '0.5px solid #e5e7eb', padding: '24px', marginBottom: '16px' }}>
        <h2 style={{ fontSize: '16px', fontWeight: '700', color: '#111827', marginBottom: '12px', paddingBottom: '8px', borderBottom: '2px solid #16a34a' }}>
          5. Responsabilité
        </h2>
        <p style={{ fontSize: '13px', color: '#374151', lineHeight: '1.7' }}>
          BENI DRAR SARL s'efforce de maintenir les informations de ce site à jour et exactes. Toutefois, elle ne saurait être tenue responsable des erreurs ou omissions, ni des dommages résultant de l'utilisation des informations disponibles sur ce site.
        </p>
      </div>

      <div style={{ background: '#fff', borderRadius: '12px', border: '0.5px solid #e5e7eb', padding: '24px' }}>
        <h2 style={{ fontSize: '16px', fontWeight: '700', color: '#111827', marginBottom: '12px', paddingBottom: '8px', borderBottom: '2px solid #16a34a' }}>
          6. Droit applicable
        </h2>
        <p style={{ fontSize: '13px', color: '#374151', lineHeight: '1.7' }}>
          Le présent site est soumis au droit français. En cas de litige, les tribunaux français seront seuls compétents. Pour tout litige lié à nos services, vous pouvez contacter la médiation de la consommation ou saisir le tribunal compétent du ressort d'Asnières-sur-Seine.
        </p>
      </div>

      <p style={{ textAlign: 'center', fontSize: '12px', color: '#9ca3af', marginTop: '32px' }}>
        Dernière mise à jour : {new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
      </p>
    </div>
  );
}