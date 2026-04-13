import { useEffect, useState } from 'react';
import type { Booking } from '../../types';
import { getAllBookings, updateBookingStatus } from '../../api/bookings';

const statusConfig = {
  PENDING: { label: 'En attente', bg: '#fef3c7', text: '#92400e', dot: '#f59e0b' },
  IN_PROGRESS: { label: 'En transit', bg: '#dbeafe', text: '#1e40af', dot: '#3b82f6' },
  DELIVERED: { label: 'Livré', bg: '#dcfce7', text: '#166534', dot: '#16a34a' },
};

function Avatar({ name }: { name: string }) {
  const initials = name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
  const colors = ['#dbeafe', '#dcfce7', '#fef3c7', '#fce7f3', '#ede9fe'];
  const textColors = ['#1e40af', '#166534', '#92400e', '#9d174d', '#5b21b6'];
  const idx = name.charCodeAt(0) % colors.length;
  return (
    <div style={{
      width: '32px', height: '32px', borderRadius: '50%',
      background: colors[idx], display: 'flex', alignItems: 'center',
      justifyContent: 'center', fontSize: '11px', fontWeight: '600',
      color: textColors[idx], flexShrink: 0,
    }}>
      {initials}
    </div>
  );
}

export default function AdminBookings() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');
  const [updating, setUpdating] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  useEffect(() => {
    getAllBookings()
      .then(setBookings)
      .finally(() => setLoading(false));
  }, []);

  const handleStatusChange = async (id: string, status: string) => {
    setUpdating(id);
    try {
      const updated = await updateBookingStatus(id, status);
      setBookings(prev => prev.map(b => b.id === id ? updated : b));
    } finally {
      setUpdating(null);
    }
  };

  const filtered = bookings
    .filter(b => filter === 'ALL' || b.status === filter)
    .filter(b => {
      if (!search) return true;
      const any = b as any;
      return (
        any.user?.name?.toLowerCase().includes(search.toLowerCase()) ||
        any.user?.email?.toLowerCase().includes(search.toLowerCase()) ||
        b.id.slice(0, 8).toLowerCase().includes(search.toLowerCase())
      );
    });

  const counts = {
    ALL: bookings.length,
    PENDING: bookings.filter(b => b.status === 'PENDING').length,
    IN_PROGRESS: bookings.filter(b => b.status === 'IN_PROGRESS').length,
    DELIVERED: bookings.filter(b => b.status === 'DELIVERED').length,
  };

  const revenue = bookings.reduce((s, b) => s + Number(b.price), 0);

  if (loading) return (
    <div style={{ textAlign: 'center', padding: '4rem 0' }}>
      <div style={{
        width: '32px', height: '32px', margin: '0 auto 12px',
        border: '3px solid #e5e7eb', borderTopColor: '#16a34a',
        borderRadius: '50%', animation: 'spin 0.7s linear infinite',
      }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );

  return (
    <div>
      {/* Stats bar */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: '12px', marginBottom: '1.5rem' }}>
        {[
          { label: 'Total', value: bookings.length, color: '#6b7280', bg: '#f9fafb' },
          { label: 'En attente', value: counts.PENDING, color: '#d97706', bg: '#fffbeb' },
          { label: 'En transit', value: counts.IN_PROGRESS, color: '#2563eb', bg: '#eff6ff' },
          { label: 'Chiffre d\'affaires', value: `${revenue}€`, color: '#16a34a', bg: '#f0fdf4' },
        ].map(s => (
          <div key={s.label} style={{
            background: s.bg, borderRadius: '12px',
            padding: '14px 16px', border: '0.5px solid #e5e7eb',
          }}>
            <div style={{ fontSize: '11px', color: '#9ca3af', marginBottom: '4px' }}>{s.label}</div>
            <div style={{ fontSize: '22px', fontWeight: '700', color: s.color }}>{s.value}</div>
          </div>
        ))}
      </div>

      {/* Toolbar */}
      <div style={{ display: 'flex', gap: '10px', marginBottom: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
        {/* Search */}
        <div style={{ position: 'relative', flex: '1', minWidth: '200px' }}>
          <span style={{
            position: 'absolute', left: '12px', top: '50%',
            transform: 'translateY(-50%)', color: '#9ca3af', fontSize: '14px',
          }}>🔍</span>
          <input
            type="text"
            placeholder="Rechercher client, email, ID..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{
              width: '100%', padding: '9px 12px 9px 34px',
              border: '0.5px solid #e5e7eb', borderRadius: '10px',
              fontSize: '13px', outline: 'none', boxSizing: 'border-box',
              background: '#fff',
            }}
          />
        </div>

        {/* Filters */}
        <div style={{ display: 'flex', gap: '6px' }}>
          {[
            { key: 'ALL', label: 'Tous' },
            { key: 'PENDING', label: 'Attente' },
            { key: 'IN_PROGRESS', label: 'Transit' },
            { key: 'DELIVERED', label: 'Livrés' },
          ].map(f => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              style={{
                padding: '8px 14px', borderRadius: '8px', fontSize: '12px',
                fontWeight: '500', cursor: 'pointer', border: 'none',
                background: filter === f.key ? '#16a34a' : '#f3f4f6',
                color: filter === f.key ? '#fff' : '#6b7280',
                transition: 'all 0.15s',
              }}
            >
              {f.label}
              {filter === f.key && (
                <span style={{
                  marginLeft: '5px', background: 'rgba(255,255,255,0.25)',
                  borderRadius: '10px', padding: '1px 5px', fontSize: '11px',
                }}>
                  {counts[f.key as keyof typeof counts]}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div style={{
        background: '#fff', borderRadius: '16px',
        border: '0.5px solid #e5e7eb', overflow: 'hidden',
      }}>
        {/* Header */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '100px 1fr 80px 80px 100px 130px',
          padding: '10px 16px',
          background: '#f9fafb',
          borderBottom: '0.5px solid #e5e7eb',
        }}>
          {['ID', 'Client', 'Poids', 'Prix', 'Statut', 'Action'].map(h => (
            <span key={h} style={{ fontSize: '11px', fontWeight: '600', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              {h}
            </span>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: '#9ca3af', fontSize: '14px' }}>
            Aucune réservation trouvée
          </div>
        ) : (
          filtered.map((booking: any, i) => {
            const status = statusConfig[booking.status as keyof typeof statusConfig];
            const isLast = i === filtered.length - 1;
            return (
              <div
                key={booking.id}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '100px 1fr 80px 80px 100px 130px',
                  padding: '14px 16px',
                  alignItems: 'center',
                  borderBottom: isLast ? 'none' : '0.5px solid #f3f4f6',
                  transition: 'background 0.15s',
                  background: updating === booking.id ? '#f9fafb' : '#fff',
                }}
                onMouseEnter={e => (e.currentTarget.style.background = '#fafafa')}
                onMouseLeave={e => (e.currentTarget.style.background = updating === booking.id ? '#f9fafb' : '#fff')}
              >
                {/* ID */}
                <span style={{ fontSize: '11px', fontFamily: 'monospace', color: '#9ca3af' }}>
                  #{booking.id.slice(0, 6).toUpperCase()}
                </span>

                {/* Client */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                  <Avatar name={booking.user?.name || 'U'} />
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: '13px', fontWeight: '500', color: '#111827', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {booking.user?.name || '—'}
                    </div>
                    <div style={{ fontSize: '11px', color: '#9ca3af', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {booking.user?.email}
                    </div>
                  </div>
                </div>

                {/* Poids */}
                <span style={{ fontSize: '13px', color: '#374151', fontWeight: '500' }}>
                  {booking.weight} kg
                </span>

                {/* Prix */}
                <span style={{ fontSize: '14px', fontWeight: '700', color: '#16a34a' }}>
                  {booking.price}€
                </span>

                {/* Statut */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <div style={{ width: '7px', height: '7px', borderRadius: '50%', background: status.dot, flexShrink: 0 }} />
                  <span style={{ fontSize: '12px', color: status.text, fontWeight: '500' }}>
                    {status.label}
                  </span>
                </div>

                {/* Action */}
                <select
                  value={booking.status}
                  disabled={updating === booking.id}
                  onChange={e => handleStatusChange(booking.id, e.target.value)}
                  style={{
                    fontSize: '12px', padding: '6px 10px',
                    border: '0.5px solid #e5e7eb', borderRadius: '8px',
                    background: '#fff', cursor: 'pointer',
                    outline: 'none', width: '100%',
                    opacity: updating === booking.id ? 0.5 : 1,
                  }}
                >
                  <option value="PENDING">En attente</option>
                  <option value="IN_PROGRESS">En transit</option>
                  <option value="DELIVERED">Livré</option>
                </select>
              </div>
            );
          })
        )}
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}