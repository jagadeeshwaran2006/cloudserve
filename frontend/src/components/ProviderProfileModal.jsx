import React from 'react';
import { X, MapPin, Star, Award, Briefcase, CheckCircle2 } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function ProviderProfileModal({ provider, onClose, onBook }) {
  const { state } = useApp();
  if (!provider) return null;

  const fullProvider = state.users.find((u) => u.id === provider.id) || provider;
  const providerServices = state.services.filter((s) => s.providerId === fullProvider.id);
  const providerReviews = state.reviews.filter(
    (r) => r.providerId === fullProvider.id && r.status === 'PUBLISHED'
  );

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card modal-wide" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div className="avatar" style={{ width: 54, height: 54, fontSize: '1.15rem' }}>
              {fullProvider.name?.slice(0, 2).toUpperCase()}
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <h2 style={{ fontSize: '1.3rem', fontWeight: 800 }}>{fullProvider.name}</h2>
                {fullProvider.verificationStatus === 'APPROVED' && (
                  <span className="badge badge-success">
                    <CheckCircle2 size={12} /> Verified Pro
                  </span>
                )}
              </div>
              <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                {fullProvider.title || 'Professional Service Provider'}
              </div>
              <div style={{ display: 'flex', gap: 14, marginTop: 4, fontSize: '0.8rem', color: 'var(--text-muted)', flexWrap: 'wrap' }}>
                <span><MapPin size={12} /> {fullProvider.location || 'Remote'}</span>
                <span><Star size={12} fill="#f59e0b" color="#f59e0b" /> {fullProvider.rating || 4.9} rating</span>
                <span><Briefcase size={12} /> {fullProvider.completedJobs || 0} completed jobs</span>
              </div>
            </div>
          </div>

          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose} aria-label="Close provider profile">
            <X size={18} />
          </button>
        </div>

        <p style={{ color: 'var(--text-secondary)', marginBottom: 16 }}>
          {fullProvider.bio || 'Experienced marketplace consultant delivering reliable, cloud-native solutions.'}
        </p>

        {fullProvider.skills?.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 20 }}>
            {fullProvider.skills.map((skill) => (
              <span key={skill} className="badge badge-primary">{skill}</span>
            ))}
          </div>
        )}

        {fullProvider.portfolioImages?.length > 0 && (
          <div style={{ marginBottom: 20 }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 10 }}>
              <Award size={16} style={{ verticalAlign: 'middle', marginRight: 6 }} />
              Portfolio Showcase
            </h3>
            <div className="grid-2">
              {fullProvider.portfolioImages.map((pf) => (
                <div key={pf.id} className="card" style={{ overflow: 'hidden' }}>
                  {pf.imageData ? (
                    <img src={pf.imageData} alt={pf.title} style={{ height: 130, width: '100%', objectFit: 'cover' }} />
                  ) : (
                    <div style={{ height: 110, background: pf.color || 'linear-gradient(135deg,#4f46e5,#0ea5e9)', padding: 14, color: '#fff', display: 'flex', alignItems: 'flex-end', fontWeight: 700 }}>
                      {pf.title}
                    </div>
                  )}
                  <div style={{ padding: 12 }}>
                    <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{pf.title}</div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: 4 }}>{pf.caption}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div style={{ marginBottom: 20 }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 10 }}>Services Offered ({providerServices.length})</h3>
          <div style={{ display: 'grid', gap: 10 }}>
            {providerServices.map((srv) => (
              <div key={srv.id} className="card card-padded" style={{ padding: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                <div>
                  <div style={{ fontWeight: 700 }}>{srv.title}</div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                    {srv.category} • {srv.deliveryDays} days delivery
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <strong>${srv.price}</strong>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    disabled={!srv.available}
                    onClick={() => {
                      onClose();
                      onBook?.(srv);
                    }}
                  >
                    Book
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 10 }}>Client Reviews ({providerReviews.length})</h3>
          {providerReviews.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>No reviews yet.</p>
          ) : (
            <div style={{ display: 'grid', gap: 10 }}>
              {providerReviews.map((r) => (
                <div key={r.id} className="card card-padded" style={{ padding: 12, background: 'var(--surface-muted)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                    <strong>{r.customerName}</strong>
                    <span>{'★'.repeat(r.rating)}</span>
                  </div>
                  <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginTop: 4 }}>{r.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
