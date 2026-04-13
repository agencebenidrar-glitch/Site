import { useEffect, useState } from 'react';
import { getAllUsers } from '../../api/users';
import { getAllBookings } from '../../api/bookings';
import type { Client } from '../../api/users';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';

export default function AdminClients() {
  const [clients, setClients] = useState<Client[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Client | null>(null);

  useEffect(() => {
    Promise.all([getAllUsers(), getAllBookings()])
      .then(([users, bkgs]) => {
        setClients(users.filter(u => u.role === 'client'));
        setBookings(bkgs);
      })
      .finally(() => setLoading(false));
  }, []);

  const getClientBookings = (clientId: string) =>
    bookings.filter((b: any) => b.userId === clientId);

  const getClientRevenue = (clientId: string) =>
    getClientBookings(clientId).reduce((s, b) => s + Number(b.price), 0);

  const exportExcel = () => {
    const data = bookings.map((b: any) => ({
      'ID': b.id.slice(0, 8).toUpperCase(),
      'Client': b.user?.name || '',
      'Email': b.user?.email || '',
      'Poids (kg)': b.weight,
      'Prix (€)': b.price,
      'Statut': b.status,
      'Paiement': b.paymentStatus || 'unpaid',
      'Type ramassage': b.pickupType,
      'Type livraison': b.deliveryType,
      'Adresse ramassage': b.pickupAddress || '',
      'Adresse livraison': b.deliveryAddress || '',
      'Date': new Date(b.createdAt).toLocaleDateString('fr-FR'),
    }));
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Réservations');
    const buf = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    saveAs(new Blob([buf]), `reservations-${new Date().toLocaleDateString('fr-FR').replace(/\//g, '-')}.xlsx`);
  };

  const filtered = clients.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.email.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return (
    <div style={{ textAlign: 'center', padding: '4rem 0' }}>
      <div style={{ width: '32px', height: '32px', margin: '0 auto', border: '3px solid #e5e7eb', borderTopColor: '#16a34a', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  return (
    <div style={{ display: 'grid', gridTemplateColumns: selected ? '1fr 380px' : '1fr', gap: '16px' }}>
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <div>
            <h2 style={{ fontSize: '20px', fontWeight: '700', color: '#111827', margin: '0 0 2px' }}>Clients</h2>
            <p style={{ fontSize: '13px', color: '#9ca3af', margin: 0 }}>{filtered.length} client(s)</p>
          </div>
          <button onClick={exportExcel}
            style={{ background: '#16a34a', color: '#fff', border: 'none', borderRadius: '10px', padding: '9px 16px', fontSize: '13px', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}>
            ↓ Export Excel
          </button>
        </div>

        <div style={{ position: 'relative', marginBottom: '1rem' }}>
          <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af', fontSize: '14px' }}>🔍</span>
          <input type="text" placeholder="Rechercher client..." value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ width: '100%', padding: '9px 12px 9px 34px', border: '0.5px solid #e5e7eb', borderRadius: '10px', fontSize: '13px', outline: 'none', boxSizing: 'border-box' as const }} />
        </div>

        <div style={{ background: '#fff', borderRadius: '16px', border: '0.5px solid #e5e7eb', overflow: 'hidden' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 80px 80px 80px', padding: '10px 16px', background: '#f9fafb', borderBottom: '0.5px solid #e5e7eb' }}>
            {['Client', 'Email', 'Réservations', 'CA', 'Inscrit'].map(h => (
              <span key={h} style={{ fontSize: '11px', fontWeight: '600', color: '#9ca3af', textTransform: 'uppercase' }}>{h}</span>
            ))}
          </div>
          {filtered.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem', color: '#9ca3af' }}>Aucun client</div>
          ) : filtered.map((client, i) => {
            const clientBookings = getClientBookings(client.id);
            const revenue = getClientRevenue(client.id);
            const isLast = i === filtered.length - 1;
            const isSelected = selected?.id === client.id;
            return (
              <div key={client.id}
                onClick={() => setSelected(isSelected ? null : client)}
                style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 80px 80px 80px', padding: '12px 16px', alignItems: 'center', borderBottom: isLast ? 'none' : '0.5px solid #f3f4f6', cursor: 'pointer', background: isSelected ? '#f0fdf4' : '#fff', transition: 'background 0.15s' }}
                onMouseEnter={e => { if (!isSelected) e.currentTarget.style.background = '#fafafa'; }}
                onMouseLeave={e => { if (!isSelected) e.currentTarget.style.background = '#fff'; }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: '700', color: '#2563eb', flexShrink: 0 }}>
                    {client.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                  </div>
                  <span style={{ fontSize: '13px', fontWeight: '500', color: '#111827' }}>{client.name}</span>
                </div>
                <span style={{ fontSize: '12px', color: '#6b7280' }}>{client.email}</span>
                <span style={{ fontSize: '13px', fontWeight: '600', color: '#111827', textAlign: 'center' }}>{clientBookings.length}</span>
                <span style={{ fontSize: '13px', fontWeight: '700', color: '#16a34a', textAlign: 'center' }}>{revenue}€</span>
                <span style={{ fontSize: '11px', color: '#9ca3af' }}>{new Date(client.createdAt).toLocaleDateString('fr-FR')}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Détail client */}
      {selected && (
        <div style={{ background: '#fff', borderRadius: '16px', border: '0.5px solid #e5e7eb', padding: '20px', height: 'fit-content', position: 'sticky', top: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ width: '44px', height: '44px', borderRadius: '50%', background: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px', fontWeight: '700', color: '#2563eb' }}>
                {selected.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
              </div>
              <div>
                <div style={{ fontSize: '15px', fontWeight: '700', color: '#111827' }}>{selected.name}</div>
                <div style={{ fontSize: '12px', color: '#9ca3af' }}>{selected.email}</div>
              </div>
            </div>
            <button onClick={() => setSelected(null)}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af', fontSize: '18px' }}>✕</button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '16px' }}>
            {[
              { label: 'Réservations', value: getClientBookings(selected.id).length },
              { label: 'CA total', value: `${getClientRevenue(selected.id)}€` },
              { label: 'Téléphone', value: selected.phone || '—' },
              { label: 'Membre depuis', value: new Date(selected.createdAt).toLocaleDateString('fr-FR') },
            ].map(info => (
              <div key={info.label} style={{ background: '#f9fafb', borderRadius: '8px', padding: '10px' }}>
                <div style={{ fontSize: '10px', color: '#9ca3af', marginBottom: '2px' }}>{info.label}</div>
                <div style={{ fontSize: '13px', fontWeight: '600', color: '#111827' }}>{info.value}</div>
              </div>
            ))}
          </div>

          <div style={{ fontSize: '13px', fontWeight: '600', color: '#111827', marginBottom: '10px' }}>
            Historique des réservations
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '300px', overflowY: 'auto' }}>
            {getClientBookings(selected.id).length === 0 ? (
              <div style={{ textAlign: 'center', padding: '2rem', color: '#9ca3af', fontSize: '13px' }}>Aucune réservation</div>
            ) : getClientBookings(selected.id).map(b => (
              <div key={b.id} style={{ padding: '10px 12px', background: '#f9fafb', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontSize: '11px', fontFamily: 'monospace', color: '#9ca3af' }}>#{b.id.slice(0, 8).toUpperCase()}</div>
                  <div style={{ fontSize: '12px', color: '#374151' }}>{b.weight} kg — {new Date(b.createdAt).toLocaleDateString('fr-FR')}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '13px', fontWeight: '700', color: '#16a34a' }}>{b.price}€</div>
                  <div style={{ fontSize: '10px', color: b.status === 'DELIVERED' ? '#16a34a' : b.status === 'IN_PROGRESS' ? '#2563eb' : '#f59e0b' }}>{b.status}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}