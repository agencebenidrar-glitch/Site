import { useEffect, useState } from 'react';
import { getMyLoyalty, redeemPoints } from '../../api/loyalty';
import type { LoyaltyData } from '../../api/loyalty';

export default function MaFidelite() {
  const [data, setData] = useState<LoyaltyData | null>(null);
  const [loading, setLoading] = useState(true);
  const [redeeming, setRedeeming] = useState(false);
  const [redeemMsg, setRedeemMsg] = useState('');
  const [redeemError, setRedeemError] = useState('');

  useEffect(() => {
    getMyLoyalty().then(setData).finally(() => setLoading(false));
  }, []);

  const handleRedeem = async () => {
    if (!data) return;
    const points = data.config.pointsForDiscount;
    setRedeeming(true);
    setRedeemMsg('');
    setRedeemError('');
    try {
      const res = await redeemPoints(points);
      if (res.success) {
        setRedeemMsg(res.message);
        const updated = await getMyLoyalty();
        setData(updated);
      } else {
        setRedeemError(res.message);
      }
    } finally {
      setRedeeming(false);
    }
  };

  if (loading) return (
    <div style={{ textAlign: 'center', padding: '4rem 0' }}>
      <div style={{ width: '32px', height: '32px', margin: '0 auto', border: '3px solid #e5e7eb', borderTopColor: '#16a34a', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  if (!data) return null;

  const { balance, history, levelInfo, config } = data;
  const canRedeem = balance >= config.pointsForDiscount;
  const discountSets = Math.floor(balance / config.pointsForDiscount);

  return (
    <div style={{ maxWidth: '560px' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ fontSize: '20px', fontWeight: '700', color: '#111827', margin: '0 0 4px' }}>Ma fidélité</h2>
        <p style={{ fontSize: '13px', color: '#9ca3af', margin: 0 }}>
          Gagnez {config.pointsPerKg} point par kg transporté · {config.pointsForDiscount} points = {config.discountValue}€ de réduction
        </p>
      </div>

      {/* Carte de niveau */}
      <div style={{ background: levelInfo.color, borderRadius: '20px', padding: '24px', marginBottom: '16px', color: '#fff', position: 'relative', overflow: 'hidden' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
          <div>
            <div style={{ fontSize: '13px', opacity: 0.8, marginBottom: '4px' }}>Niveau actuel</div>
            <div style={{ fontSize: '24px', fontWeight: '800' }}>{levelInfo.icon} {levelInfo.level}</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '13px', opacity: 0.8, marginBottom: '4px' }}>Solde de points</div>
            <div style={{ fontSize: '36px', fontWeight: '800' }}>{balance}</div>
          </div>
        </div>

        {levelInfo.level !== 'Platine' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', opacity: 0.8, marginBottom: '6px' }}>
              <span>{balance} pts</span>
              <span>{levelInfo.nextLevel} à {levelInfo.nextPoints} pts</span>
            </div>
            <div style={{ height: '6px', background: 'rgba(255,255,255,0.3)', borderRadius: '3px', overflow: 'hidden' }}>
              <div style={{ height: '6px', borderRadius: '3px', background: '#fff', width: `${Math.min(100, levelInfo.progress)}%`, transition: 'width 1s ease' }} />
            </div>
          </div>
        )}

        <div style={{ position: 'absolute', right: '-20px', bottom: '-20px', fontSize: '80px', opacity: 0.1 }}>
          {levelInfo.icon}
        </div>
      </div>

      {/* Utiliser mes points */}
      <div style={{ background: '#fff', borderRadius: '16px', border: '0.5px solid #e5e7eb', padding: '20px', marginBottom: '12px' }}>
        <div style={{ fontSize: '14px', fontWeight: '600', color: '#111827', marginBottom: '6px' }}>Utiliser mes points</div>
        <div style={{ fontSize: '13px', color: '#6b7280', marginBottom: '16px' }}>
          Échangez {config.pointsForDiscount} points contre {config.discountValue}€ de réduction sur votre prochaine réservation
        </div>

        {discountSets > 0 && (
          <div style={{ background: '#f0fdf4', borderRadius: '10px', padding: '12px 14px', marginBottom: '12px', border: '0.5px solid #bbf7d0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: '13px', fontWeight: '600', color: '#166534' }}>Vous pouvez obtenir</div>
              <div style={{ fontSize: '22px', fontWeight: '800', color: '#16a34a' }}>{discountSets * config.discountValue}€ de réduction</div>
              <div style={{ fontSize: '11px', color: '#16a34a' }}>= {discountSets} × {config.discountValue}€ ({discountSets * config.pointsForDiscount} points)</div>
            </div>
            <div style={{ fontSize: '32px' }}>🎁</div>
          </div>
        )}

        {redeemMsg && (
          <div style={{ background: '#f0fdf4', border: '0.5px solid #bbf7d0', color: '#166534', borderRadius: '10px', padding: '10px 14px', fontSize: '13px', marginBottom: '12px', fontWeight: '600' }}>
            ✅ {redeemMsg}
          </div>
        )}
        {redeemError && (
          <div style={{ background: '#fef2f2', border: '0.5px solid #fecaca', color: '#b91c1c', borderRadius: '10px', padding: '10px 14px', fontSize: '13px', marginBottom: '12px' }}>
            ⚠ {redeemError}
          </div>
        )}

        <button onClick={handleRedeem} disabled={!canRedeem || redeeming}
          style={{ width: '100%', padding: '12px', background: canRedeem ? '#16a34a' : '#e5e7eb', color: canRedeem ? '#fff' : '#9ca3af', border: 'none', borderRadius: '10px', fontSize: '14px', fontWeight: '600', cursor: canRedeem ? 'pointer' : 'not-allowed', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', opacity: redeeming ? 0.7 : 1 }}>
          {redeeming ? (
            <><span style={{ display: 'inline-block', width: '14px', height: '14px', border: '2px solid rgba(255,255,255,0.4)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />Échange...</>
          ) : canRedeem
            ? `Échanger ${config.pointsForDiscount} points contre ${config.discountValue}€`
            : `Il vous faut ${config.pointsForDiscount - balance} points de plus`}
        </button>
      </div>

      {/* Comment gagner des points */}
      <div style={{ background: '#fff', borderRadius: '16px', border: '0.5px solid #e5e7eb', padding: '20px', marginBottom: '12px' }}>
        <div style={{ fontSize: '14px', fontWeight: '600', color: '#111827', marginBottom: '14px' }}>Comment gagner des points</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {[
            { icon: '📦', label: 'Transport de bagages', desc: `${config.pointsPerKg} point par kg transporté`, color: '#f0fdf4', border: '#bbf7d0' },
            { icon: '🎁', label: 'Bonus de bienvenue', desc: 'Points offerts à l\'inscription', color: '#eff6ff', border: '#bfdbfe' },
            { icon: '🏆', label: 'Niveaux de fidélité', desc: 'Bronze → Argent → Or → Platine', color: '#fef3c7', border: '#fde68a' },
          ].map(item => (
            <div key={item.label} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', background: item.color, borderRadius: '10px', border: `0.5px solid ${item.border}` }}>
              <span style={{ fontSize: '24px' }}>{item.icon}</span>
              <div>
                <div style={{ fontSize: '13px', fontWeight: '600', color: '#111827' }}>{item.label}</div>
                <div style={{ fontSize: '12px', color: '#6b7280' }}>{item.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Historique */}
      {history.length > 0 && (
        <div style={{ background: '#fff', borderRadius: '16px', border: '0.5px solid #e5e7eb', padding: '20px' }}>
          <div style={{ fontSize: '14px', fontWeight: '600', color: '#111827', marginBottom: '14px' }}>Historique des points</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {history.map(tx => {
              const isPositive = tx.points > 0;
              const typeLabel = {
                EARNED: 'Gagné',
                REDEEMED: 'Utilisé',
                BONUS: 'Bonus',
                EXPIRED: 'Expiré',
              }[tx.type] || tx.type;

              return (
                <div key={tx.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', background: '#f9fafb', borderRadius: '8px' }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '13px', fontWeight: '500', color: '#111827' }}>{tx.description}</div>
                    <div style={{ fontSize: '11px', color: '#9ca3af', marginTop: '2px' }}>
                      {typeLabel} · {new Date(tx.createdAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
                    </div>
                  </div>
                  <div style={{ fontSize: '15px', fontWeight: '700', color: isPositive ? '#16a34a' : '#ef4444', flexShrink: 0, marginLeft: '12px' }}>
                    {isPositive ? '+' : ''}{tx.points} pts
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}