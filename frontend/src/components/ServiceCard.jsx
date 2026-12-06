import React from 'react';
import { Star, Clock, CheckCircle2, Scale, CalendarPlus, UserCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function ServiceCard({ service, provider, onBook, onViewProvider }) {
  const { compareIds, toggleCompare } = useApp();
  const isCompared = compareIds.includes(service.id);
  const isVerified = provider?.verificationStatus === 'APPROVED';

  return (
    <article className="card card-padded card-hover" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
        <span className="badge badge-primary">{service.category}</span>
        <span className={`badge ${service.available ? 'badge-success' : 'badge-neutral'}`}>
          {service.available ? 'Available' : 'Paused'}
        </span>
      </div>

      <div>
        <h3 style={{ fontSize: '1.08rem', fontWeight: 700, lineHeight: 1.35 }}>{service.title}</h3>
        <p style={{ marginTop: 8, fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
          {service.description}
        </p>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
        {(service.features || []).slice(0, 3).map((feat) => (
          <span key={feat} className="badge badge-neutral" style={{ fontSize: '0.73rem' }}>
            <CheckCircle2 size={12} color="var(--success)" /> {feat}
          </span>
        ))}
      </div>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingTop: 10,
          borderTop: '1px solid var(--border)',
          gap: 10
        }}
      >
        <button
          type="button"
          onClick={() => onViewProvider?.(provider || { id: service.providerId, name: service.providerName })}
          style={{
            background: 'none',
            border: 'none',
            padding: 0,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            color: 'var(--text)',
            textAlign: 'left'
          }}
        >
          <span className="avatar" style={{ width: 32, height: 32, fontSize: '0.8rem', borderRadius: 9 }}>
            {service.providerName?.slice(0, 2).toUpperCase()}
          </span>
          <span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontWeight: 600, fontSize: '0.86rem' }}>
              {service.providerName}
              {isVerified && <UserCheck size={14} color="var(--primary)" title="Verified Provider" />}
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                <Star size={12} fill="#f59e0b" color="#f59e0b" />
                {service.rating || '5.0'} ({service.reviewCount || 0})
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                <Clock size={12} /> {service.deliveryDays}d
              </span>
            </span>
          </span>
        </button>

        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--text)' }}>${service.price}</div>
          <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Fixed package</div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 8, marginTop: 'auto' }}>
        <button
          type="button"
          className={`btn btn-sm ${isCompared ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => toggleCompare(service.id)}
          style={{ flex: 1 }}
        >
          <Scale size={14} /> {isCompared ? 'Compared' : 'Compare'}
        </button>
        <button
          type="button"
          className="btn btn-primary btn-sm"
          disabled={!service.available}
          onClick={() => onBook?.(service)}
          style={{ flex: 1.4 }}
        >
          <CalendarPlus size={14} /> {service.available ? 'Book Now' : 'Unavailable'}
        </button>
      </div>
    </article>
  );
}
