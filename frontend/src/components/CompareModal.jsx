import React from 'react';
import { X, Check, Star, Clock } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function CompareModal({ open, onClose, onBook }) {
  const { state, compareIds, toggleCompare, setCompareIds } = useApp();

  if (!open) return null;

  const items = state.services.filter((s) => compareIds.includes(s.id));

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card modal-wide" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h2 style={{ fontSize: '1.3rem', fontWeight: 800 }}>Compare Service Packages</h2>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
              Side-by-side breakdown of pricing, delivery timeline, and included deliverables
            </p>
          </div>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose} aria-label="Close comparison">
            <X size={18} />
          </button>
        </div>

        {items.length === 0 ? (
          <p style={{ color: 'var(--text-secondary)', padding: '24px 0' }}>
            Select up to 3 services using the Compare button on any card.
          </p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Attribute</th>
                  {items.map((srv) => (
                    <th key={srv.id}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                        <span>{srv.title}</span>
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          onClick={() => toggleCompare(srv.id)}
                          aria-label={`Remove ${srv.title}`}
                        >
                          <X size={14} />
                        </button>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong>Provider</strong></td>
                  {items.map((srv) => <td key={srv.id}>{srv.providerName}</td>)}
                </tr>
                <tr>
                  <td><strong>Category</strong></td>
                  {items.map((srv) => <td key={srv.id}><span className="badge badge-primary">{srv.category}</span></td>)}
                </tr>
                <tr>
                  <td><strong>Package Price</strong></td>
                  {items.map((srv) => <td key={srv.id}><strong style={{ fontSize: '1.1rem' }}>${srv.price}</strong></td>)}
                </tr>
                <tr>
                  <td><strong>Delivery Time</strong></td>
                  {items.map((srv) => (
                    <td key={srv.id}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        <Clock size={14} /> {srv.deliveryDays} days
                      </span>
                    </td>
                  ))}
                </tr>
                <tr>
                  <td><strong>Rating</strong></td>
                  {items.map((srv) => (
                    <td key={srv.id}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        <Star size={14} fill="#f59e0b" color="#f59e0b" /> {srv.rating} ({srv.reviewCount})
                      </span>
                    </td>
                  ))}
                </tr>
                <tr>
                  <td><strong>Included Features</strong></td>
                  {items.map((srv) => (
                    <td key={srv.id}>
                      <ul style={{ margin: 0, paddingLeft: 16, display: 'grid', gap: 4 }}>
                        {(srv.features || []).map((f) => (
                          <li key={f} style={{ fontSize: '0.84rem' }}>
                            <Check size={12} color="var(--success)" /> {f}
                          </li>
                        ))}
                      </ul>
                    </td>
                  ))}
                </tr>
                <tr>
                  <td><strong>Action</strong></td>
                  {items.map((srv) => (
                    <td key={srv.id}>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        disabled={!srv.available}
                        onClick={() => {
                          onClose();
                          onBook?.(srv);
                        }}
                      >
                        Book Package
                      </button>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 18 }}>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setCompareIds([])}>
            Clear Selection
          </button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
