import { useEffect, useState } from 'react';
import { getAllUsers, updateUserRole } from '../../api/users';
import type { Client } from '../../api/users';

export default function AdminDrivers() {
  const [drivers, setDrivers] = useState<Client[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<string | null>(null);
  const [showPromote, setShowPromote] = useState(false);

  useEffect(() => {
    getAllUsers().then(users => {
      setDrivers(users.filter(u => u.role === 'driver'));
      setClients(users.filter(u => u.role === 'client'));
    }).finally(() => setLoading(false));
  }, []);

  const handlePromote = async (id: string) => {
    setUpdating(id);
    try {
      await updateUserRole(id, 'driver');
      const user = clients.find(c => c.id === id)!;
      setDrivers(prev => [...prev, { ...user, role: 'driver' }]);
      setClients(prev => prev.filter(c => c.id !== id));
    } finally {
      setUpdating(null);
      setShowPromote(false);
    }
  };

  const handleDemote = async (id: string) => {
    setUpdating(id);
    try {
      await updateUserRole(id, 'client');
      const driver = drivers.find(d => d.id === id)!;
      setClients(prev => [...prev, { ...driver, role: 'client' }]);
      setDrivers(prev => prev.filter(d => d.id !== id));
    } finally {
      setUpdating(null);
    }
  };

  if (loading) return (
    <div style={{ textAlign: 'center', padding: '4rem 0' }}>
      <div style={{ width: '32px', height: '32px', margin: '0 auto', border: '3px solid #e5e7eb', borderTopColor: '#16a34a', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div>
          <h2 style={{ fontSize: '20px', fontWeight: '700', color: '#111827', margin: '0 0 2px' }}>Chauffeurs</h2>
          <p style={{ fontSize: '13px', color: '#9ca3af', margin: 0 }}>{drivers.length} chauffeur(s) actif(s)</p>
        </div>
        <button onClick={() => setShowPromote(!showPromote)}
          style={{ background: '#16a34a', color: '#fff', border: 'none', borderRadius: '10px', padding: '9px 16px', fontSize: '13px', fontWeight: '600', cursor: 'pointer' }}>
          + Ajouter un chauffeur
        </button>
      </div>

      {/* Promouvoir un client en chauffeur */}
      {showPromote && (
        <div style={{ background: '#fff', borderRadius: '16px', border: '0.5px solid #e5e7eb', padding: '20px', marginBottom: '16px' }}>
          <div style={{ fontSize: '14px', fontWeight: '600', color: '#111827', marginBottom: '12px' }}>
            Promouvoir un client en chauffeur
          </div>
          {clients.length === 0 ? (
            <p style={{ color: '#9ca3af', fontSize: '13px' }}>Aucun client disponible</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '200px', overflowY: 'auto' }}>
              {clients.map(client => (
                <div key={client.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', background: '#f9fafb', borderRadius: '8px' }}>
                  <div>
                    <div style={{ fontSize: '13px', fontWeight: '500', color: '#111827' }}>{client.name}</div>
                    <div style={{ fontSize: '12px', color: '#9ca3af' }}>{client.email}</div>
                  </div>
                  <button
                    onClick={() => handlePromote(client.id)}
                    disabled={updating === client.id}
                    style={{ background: '#16a34a', color: '#fff', border: 'none', borderRadius: '8px', padding: '6px 12px', fontSize: '12px', fontWeight: '600', cursor: 'pointer', opacity: updating === client.id ? 0.6 : 1 }}>
                    {updating === client.id ? '...' : 'Promouvoir'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Liste des chauffeurs */}
      {drivers.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '4rem', background: '#f9fafb', borderRadius: '16px' }}>
          <div style={{ fontSize: '40px', marginBottom: '12px' }}>🚐</div>
          <p style={{ color: '#374151', fontWeight: '600' }}>Aucun chauffeur</p>
          <p style={{ color: '#9ca3af', fontSize: '13px' }}>Promouvez un client pour l'ajouter comme chauffeur</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '12px' }}>
          {drivers.map(driver => (
            <div key={driver.id} style={{ background: '#fff', borderRadius: '16px', border: '0.5px solid #e5e7eb', padding: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '14px' }}>
                <div style={{ width: '44px', height: '44px', borderRadius: '50%', background: '#f0fdf4', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px', fontWeight: '700', color: '#16a34a' }}>
                  {driver.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <div style={{ fontSize: '14px', fontWeight: '700', color: '#111827' }}>{driver.name}</div>
                  <div style={{ fontSize: '12px', color: '#9ca3af' }}>{driver.email}</div>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '14px' }}>
                {driver.phone && (
                  <div style={{ display: 'flex', gap: '8px', fontSize: '12px', color: '#6b7280' }}>
                    <span>Tél :</span><span>{driver.phone}</span>
                  </div>
                )}
                <div style={{ display: 'flex', gap: '8px', fontSize: '12px', color: '#6b7280' }}>
                  <span>Depuis :</span>
                  <span>{new Date(driver.createdAt).toLocaleDateString('fr-FR')}</span>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '8px' }}>
                <span style={{ flex: 1, padding: '6px', background: '#f0fdf4', color: '#166534', borderRadius: '8px', fontSize: '12px', fontWeight: '600', textAlign: 'center' }}>
                  Chauffeur actif
                </span>
                <button
                  onClick={() => handleDemote(driver.id)}
                  disabled={updating === driver.id}
                  style={{ padding: '6px 12px', background: '#fff', border: '0.5px solid #fecaca', color: '#ef4444', borderRadius: '8px', fontSize: '12px', cursor: 'pointer', opacity: updating === driver.id ? 0.6 : 1 }}>
                  {updating === driver.id ? '...' : 'Rétrograder'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}