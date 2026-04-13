import { useEffect, useState } from 'react';
import { getAllPromos, createPromo, togglePromo, deletePromo } from '../../api/promos';
import type { Promo } from '../../api/promos';

export default function AdminPromos() {
  const [promos, setPromos] = useState<Promo[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    code: '', discountType: 'percentage', discountValue: '',
    maxUses: '', expiresAt: '', description: '',
  });

  useEffect(() => {
    getAllPromos().then(setPromos).finally(() => setLoading(false));
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const newPromo = await createPromo({
        code: form.code.toUpperCase(),
        discountType: form.discountType as 'percentage' | 'fixed',
        discountValue: Number(form.discountValue),
        maxUses: form.maxUses ? Number(form.maxUses) : undefined,
        expiresAt: form.expiresAt || undefined,
        description: form.description || undefined,
      });
      setPromos(prev => [newPromo, ...prev]);
      setShowForm(false);
      setForm({ code: '', discountType: 'percentage', discountValue: '', maxUses: '', expiresAt: '', description: '' });
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (id: string) => {
    const updated = await togglePromo(id);
    setPromos(prev => prev.map(p => p.id === id ? updated : p));
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Supprimer ce code promo ?')) return;
    await deletePromo(id);
    setPromos(prev => prev.filter(p => p.id !== id));
  };

  const inputStyle = {
    width: '100%', padding: '9px 12px',
    border: '1.5px solid #e5e7eb', borderRadius: '8px',
    fontSize: '13px', outline: 'none', boxSizing: 'border-box' as const,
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
          <h2 style={{ fontSize: '20px', fontWeight: '700', color: '#111827', margin: '0 0 2px' }}>Codes promo</h2>
          <p style={{ fontSize: '13px', color: '#9ca3af', margin: 0 }}>{promos.length} code(s)</p>
        </div>
        <button onClick={() => setShowForm(!showForm)}
          style={{ background: '#16a34a', color: '#fff', border: 'none', borderRadius: '10px', padding: '9px 16px', fontSize: '13px', fontWeight: '600', cursor: 'pointer' }}>
          + Nouveau code
        </button>
      </div>

      {showForm && (
        <div style={{ background: '#fff', borderRadius: '16px', border: '0.5px solid #e5e7eb', padding: '20px', marginBottom: '16px' }}>
          <div style={{ fontSize: '15px', fontWeight: '600', color: '#111827', marginBottom: '16px' }}>Nouveau code promo</div>
          <form onSubmit={handleCreate}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '10px' }}>
              <div>
                <label style={{ fontSize: '12px', fontWeight: '500', color: '#374151', display: 'block', marginBottom: '4px' }}>Code</label>
                <input value={form.code} onChange={e => setForm({ ...form, code: e.target.value.toUpperCase() })}
                  placeholder="SUMMER20" required style={{ ...inputStyle, textTransform: 'uppercase' }}
                  onFocus={e => e.target.style.borderColor = '#16a34a'} onBlur={e => e.target.style.borderColor = '#e5e7eb'} />
              </div>
              <div>
                <label style={{ fontSize: '12px', fontWeight: '500', color: '#374151', display: 'block', marginBottom: '4px' }}>Type</label>
                <select value={form.discountType} onChange={e => setForm({ ...form, discountType: e.target.value })}
                  style={{ ...inputStyle }}>
                  <option value="percentage">Pourcentage (%)</option>
                  <option value="fixed">Montant fixe (€)</option>
                </select>
              </div>
              <div>
                <label style={{ fontSize: '12px', fontWeight: '500', color: '#374151', display: 'block', marginBottom: '4px' }}>
                  Valeur {form.discountType === 'percentage' ? '(%)' : '(€)'}
                </label>
                <input type="number" min="1" max={form.discountType === 'percentage' ? '100' : undefined}
                  value={form.discountValue} onChange={e => setForm({ ...form, discountValue: e.target.value })}
                  placeholder={form.discountType === 'percentage' ? '10' : '15'} required style={inputStyle}
                  onFocus={e => e.target.style.borderColor = '#16a34a'} onBlur={e => e.target.style.borderColor = '#e5e7eb'} />
              </div>
              <div>
                <label style={{ fontSize: '12px', fontWeight: '500', color: '#374151', display: 'block', marginBottom: '4px' }}>Utilisations max</label>
                <input type="number" min="1" value={form.maxUses} onChange={e => setForm({ ...form, maxUses: e.target.value })}
                  placeholder="Illimité" style={inputStyle}
                  onFocus={e => e.target.style.borderColor = '#16a34a'} onBlur={e => e.target.style.borderColor = '#e5e7eb'} />
              </div>
              <div>
                <label style={{ fontSize: '12px', fontWeight: '500', color: '#374151', display: 'block', marginBottom: '4px' }}>Expiration</label>
                <input type="date" value={form.expiresAt} onChange={e => setForm({ ...form, expiresAt: e.target.value })}
                  style={inputStyle} onFocus={e => e.target.style.borderColor = '#16a34a'} onBlur={e => e.target.style.borderColor = '#e5e7eb'} />
              </div>
              <div>
                <label style={{ fontSize: '12px', fontWeight: '500', color: '#374151', display: 'block', marginBottom: '4px' }}>Description</label>
                <input value={form.description} onChange={e => setForm({ ...form, description: e.target.value })}
                  placeholder="Promo été 2026" style={inputStyle}
                  onFocus={e => e.target.style.borderColor = '#16a34a'} onBlur={e => e.target.style.borderColor = '#e5e7eb'} />
              </div>
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button type="button" onClick={() => setShowForm(false)}
                style={{ flex: 1, padding: '9px', background: '#f3f4f6', color: '#374151', border: 'none', borderRadius: '8px', fontSize: '13px', fontWeight: '600', cursor: 'pointer' }}>
                Annuler
              </button>
              <button type="submit" disabled={saving}
                style={{ flex: 2, padding: '9px', background: saving ? '#86efac' : '#16a34a', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '13px', fontWeight: '600', cursor: 'pointer' }}>
                {saving ? 'Création...' : 'Créer le code'}
              </button>
            </div>
          </form>
        </div>
      )}

      {promos.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '4rem', background: '#f9fafb', borderRadius: '16px' }}>
          <div style={{ fontSize: '40px', marginBottom: '12px' }}>🎟</div>
          <p style={{ color: '#374151', fontWeight: '600' }}>Aucun code promo</p>
          <p style={{ color: '#9ca3af', fontSize: '13px' }}>Créez votre premier code pour fidéliser vos clients</p>
        </div>
      ) : (
        <div style={{ background: '#fff', borderRadius: '16px', border: '0.5px solid #e5e7eb', overflow: 'hidden' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '150px 100px 80px 80px 100px 1fr 100px', padding: '10px 16px', background: '#f9fafb', borderBottom: '0.5px solid #e5e7eb' }}>
            {['Code', 'Type', 'Valeur', 'Utilisé', 'Expiration', 'Description', 'Actions'].map(h => (
              <span key={h} style={{ fontSize: '11px', fontWeight: '600', color: '#9ca3af', textTransform: 'uppercase' }}>{h}</span>
            ))}
          </div>
          {promos.map((promo, i) => {
            const expired = promo.expiresAt && new Date() > new Date(promo.expiresAt);
            const exhausted = promo.maxUses && promo.usedCount >= promo.maxUses;
            const isLast = i === promos.length - 1;
            return (
              <div key={promo.id} style={{ display: 'grid', gridTemplateColumns: '150px 100px 80px 80px 100px 1fr 100px', padding: '14px 16px', alignItems: 'center', borderBottom: isLast ? 'none' : '0.5px solid #f3f4f6' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '13px', fontWeight: '700', fontFamily: 'monospace', color: '#111827' }}>{promo.code}</span>
                  {!promo.active && <span style={{ fontSize: '10px', background: '#fee2e2', color: '#991b1b', padding: '2px 6px', borderRadius: '10px' }}>Off</span>}
                  {expired && <span style={{ fontSize: '10px', background: '#fef3c7', color: '#92400e', padding: '2px 6px', borderRadius: '10px' }}>Expiré</span>}
                  {exhausted && <span style={{ fontSize: '10px', background: '#f3f4f6', color: '#6b7280', padding: '2px 6px', borderRadius: '10px' }}>Épuisé</span>}
                </div>
                <span style={{ fontSize: '12px', color: '#6b7280' }}>
                  {promo.discountType === 'percentage' ? 'Pourcentage' : 'Fixe'}
                </span>
                <span style={{ fontSize: '13px', fontWeight: '700', color: '#16a34a' }}>
                  {promo.discountType === 'percentage' ? `${promo.discountValue}%` : `${promo.discountValue}€`}
                </span>
                <span style={{ fontSize: '12px', color: '#6b7280' }}>
                  {promo.usedCount}{promo.maxUses ? `/${promo.maxUses}` : ''}
                </span>
                <span style={{ fontSize: '12px', color: expired ? '#ef4444' : '#6b7280' }}>
                  {promo.expiresAt ? new Date(promo.expiresAt).toLocaleDateString('fr-FR') : '—'}
                </span>
                <span style={{ fontSize: '12px', color: '#6b7280' }}>{promo.description || '—'}</span>
                <div style={{ display: 'flex', gap: '6px' }}>
                  <button onClick={() => handleToggle(promo.id)}
                    style={{ padding: '5px 10px', border: '0.5px solid #e5e7eb', borderRadius: '6px', fontSize: '11px', fontWeight: '500', cursor: 'pointer', background: '#fff', color: promo.active ? '#16a34a' : '#6b7280' }}>
                    {promo.active ? 'Actif' : 'Inactif'}
                  </button>
                  <button onClick={() => handleDelete(promo.id)}
                    style={{ padding: '5px 8px', border: '0.5px solid #fecaca', borderRadius: '6px', fontSize: '11px', cursor: 'pointer', background: '#fff', color: '#ef4444' }}>
                    ✕
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}