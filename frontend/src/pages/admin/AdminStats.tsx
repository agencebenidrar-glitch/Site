import { useEffect, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Legend } from 'recharts';
import type { Booking } from '../../types';
import { getAllBookings } from '../../api/bookings';
import api from '../../api/axios';

export default function AdminStats() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [monthlyStats, setMonthlyStats] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      getAllBookings(),
      api.get('/bookings/stats/monthly').then(r => r.data),
    ]).then(([b, stats]) => {
      setBookings(b);
      setMonthlyStats(stats.map((s: any) => ({
        month: s.month,
        reservations: Number(s.count),
        revenue: Math.round(Number(s.revenue)),
        paid: Math.round(Number(s.paid)),
      })));
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div style={{ textAlign: 'center', padding: '4rem 0' }}>
      <div style={{ width: '32px', height: '32px', margin: '0 auto', border: '3px solid #e5e7eb', borderTopColor: '#16a34a', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  const total = bookings.length;
  const pending = bookings.filter(b => b.status === 'PENDING').length;
  const inProgress = bookings.filter(b => b.status === 'IN_PROGRESS').length;
  const delivered = bookings.filter(b => b.status === 'DELIVERED').length;
  const revenue = bookings.reduce((s, b) => s + Number(b.price), 0);
  const paidRevenue = bookings.filter((b: any) => b.paymentStatus === 'paid').reduce((s, b) => s + Number(b.price), 0);
  const unpaidRevenue = revenue - paidRevenue;
  const avgPrice = total ? Math.round(revenue / total) : 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

      {/* KPIs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0,1fr))', gap: '12px' }}>
        {[
          { label: 'Total réservations', value: total, color: '#111827', bg: '#f9fafb' },
          { label: 'Chiffre d\'affaires', value: `${revenue}€`, color: '#16a34a', bg: '#f0fdf4' },
          { label: 'Payé en ligne', value: `${paidRevenue}€`, color: '#2563eb', bg: '#eff6ff' },
          { label: 'En attente paiement', value: `${unpaidRevenue}€`, color: '#d97706', bg: '#fffbeb' },
        ].map(k => (
          <div key={k.label} style={{ background: k.bg, borderRadius: '14px', padding: '16px', border: '0.5px solid #e5e7eb' }}>
            <div style={{ fontSize: '11px', color: '#9ca3af', marginBottom: '6px' }}>{k.label}</div>
            <div style={{ fontSize: '24px', fontWeight: '700', color: k.color }}>{k.value}</div>
          </div>
        ))}
      </div>

      {/* Graphique revenus mensuels */}
      {monthlyStats.length > 0 && (
        <div style={{ background: '#fff', borderRadius: '16px', border: '0.5px solid #e5e7eb', padding: '20px' }}>
          <div style={{ fontSize: '14px', fontWeight: '600', color: '#111827', marginBottom: '16px' }}>
            Revenus mensuels
          </div>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={monthlyStats}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#9ca3af' }} />
              <YAxis tick={{ fontSize: 12, fill: '#9ca3af' }} />
              <Tooltip
                contentStyle={{ borderRadius: '10px', border: '0.5px solid #e5e7eb', fontSize: '13px' }}
                formatter={(value: any) => [`${value}€`]}
              />
              <Legend />
              <Bar dataKey="revenue" name="CA total" fill="#16a34a" radius={[4, 4, 0, 0]} />
              <Bar dataKey="paid" name="Payé en ligne" fill="#2563eb" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Graphique réservations */}
      {monthlyStats.length > 0 && (
        <div style={{ background: '#fff', borderRadius: '16px', border: '0.5px solid #e5e7eb', padding: '20px' }}>
          <div style={{ fontSize: '14px', fontWeight: '600', color: '#111827', marginBottom: '16px' }}>
            Réservations par mois
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={monthlyStats}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#9ca3af' }} />
              <YAxis tick={{ fontSize: 12, fill: '#9ca3af' }} />
              <Tooltip contentStyle={{ borderRadius: '10px', border: '0.5px solid #e5e7eb', fontSize: '13px' }} />
              <Line type="monotone" dataKey="reservations" name="Réservations" stroke="#16a34a" strokeWidth={2} dot={{ fill: '#16a34a', r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Paiements */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
        <div style={{ background: '#fff', borderRadius: '16px', border: '0.5px solid #e5e7eb', padding: '20px' }}>
          <div style={{ fontSize: '14px', fontWeight: '600', color: '#111827', marginBottom: '16px' }}>Statuts réservations</div>
          {[
            { label: 'En attente', count: pending, color: '#f59e0b', bg: '#fef3c7' },
            { label: 'En transit', count: inProgress, color: '#3b82f6', bg: '#dbeafe' },
            { label: 'Livrés', count: delivered, color: '#16a34a', bg: '#dcfce7' },
          ].map(bar => (
            <div key={bar.label} style={{ marginBottom: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                <span style={{ fontSize: '13px', color: '#374151' }}>{bar.label}</span>
                <span style={{ fontSize: '12px', fontWeight: '600', background: bar.bg, color: bar.color, padding: '2px 8px', borderRadius: '10px' }}>{bar.count}</span>
              </div>
              <div style={{ height: '6px', background: '#f3f4f6', borderRadius: '3px', overflow: 'hidden' }}>
                <div style={{ height: '6px', borderRadius: '3px', background: bar.color, width: total ? `${bar.count / total * 100}%` : '0%', transition: 'width 0.6s ease' }} />
              </div>
            </div>
          ))}
        </div>

        <div style={{ background: '#fff', borderRadius: '16px', border: '0.5px solid #e5e7eb', padding: '20px' }}>
          <div style={{ fontSize: '14px', fontWeight: '600', color: '#111827', marginBottom: '16px' }}>Paiements</div>
          {[
            { label: 'Payé en ligne', value: paidRevenue, color: '#16a34a', bg: '#dcfce7' },
            { label: 'En attente', value: unpaidRevenue, color: '#f59e0b', bg: '#fef3c7' },
          ].map(p => (
            <div key={p.label} style={{ marginBottom: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                <span style={{ fontSize: '13px', color: '#374151' }}>{p.label}</span>
                <span style={{ fontSize: '13px', fontWeight: '700', color: p.color }}>{p.value}€</span>
              </div>
              <div style={{ height: '6px', background: '#f3f4f6', borderRadius: '3px', overflow: 'hidden' }}>
                <div style={{ height: '6px', borderRadius: '3px', background: p.color, width: revenue ? `${p.value / revenue * 100}%` : '0%', transition: 'width 0.6s ease' }} />
              </div>
            </div>
          ))}
          <div style={{ marginTop: '16px', padding: '12px', background: '#f9fafb', borderRadius: '10px', display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '13px', color: '#6b7280' }}>Prix moyen</span>
            <span style={{ fontSize: '14px', fontWeight: '700', color: '#111827' }}>{avgPrice}€</span>
          </div>
        </div>
      </div>
    </div>
  );
}