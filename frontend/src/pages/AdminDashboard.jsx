import React, { useMemo, useState } from 'react';
import {
  BarChart3,
  UserCheck,
  Layers,
  CreditCard,
  ShieldAlert,
  Check,
  X,
  Plus,
  Trash2
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import StatusBadge from '../components/StatusBadge';
import AnalyticsCharts from '../components/AnalyticsCharts';

const TABS = [
  { id: 'analytics', label: 'Analytics & KPIs', icon: BarChart3 },
  { id: 'providers', label: 'Providers & Users', icon: UserCheck },
  { id: 'catalog', label: 'Categories & Services', icon: Layers },
  { id: 'transactions', label: 'Bookings & Payments', icon: CreditCard },
  { id: 'moderation', label: 'Tickets & Reviews', icon: ShieldAlert }
];

export default function AdminDashboard() {
  const {
    state,
    currentUser,
    verifyProvider,
    addCategory,
    toggleCategory,
    deleteService,
    updateTicket,
    moderateReview
  } = useApp();

  const [tab, setTab] = useState('analytics');
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [ticketNotes, setTicketNotes] = useState({});

  const customers = useMemo(() => state.users.filter((u) => u.role === 'CUSTOMER'), [state.users]);
  const providers = useMemo(() => state.users.filter((u) => u.role === 'PROVIDER'), [state.users]);
  const pendingProviders = providers.filter((p) => p.verificationStatus === 'PENDING');
  const totalRevenue = state.payments
    .filter((p) => p.status === 'PAID')
    .reduce((sum, p) => sum + Number(p.amount), 0);

  return (
    <div className="container dashboard-shell">
      <aside className="sidebar">
        <div className="sidebar-user">
          <div className="avatar">{currentUser.name.slice(0, 2).toUpperCase()}</div>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {currentUser.name}
            </div>
            <span className="badge badge-warning">Administrator</span>
          </div>
        </div>
        <nav className="sidebar-nav">
          {TABS.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                className={`sidebar-item ${tab === t.id ? 'active' : ''}`}
                onClick={() => setTab(t.id)}
              >
                <span className="sidebar-item-left">
                  <Icon size={17} /> {t.label}
                </span>
                {t.id === 'providers' && pendingProviders.length > 0 && (
                  <span className="badge badge-warning">{pendingProviders.length}</span>
                )}
              </button>
            );
          })}
        </nav>
      </aside>

      <main style={{ minWidth: 0 }}>
        <div className="mobile-tabs">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              className={`btn btn-sm ${tab === t.id ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>

        {tab === 'analytics' && (
          <div style={{ display: 'grid', gap: 20 }}>
            <div>
              <h1 style={{ fontSize: '1.6rem', fontWeight: 800 }}>Platform Operations Console</h1>
              <p style={{ color: 'var(--text-secondary)' }}>Monitor marketplace revenue, verified professionals, bookings, and customer support.</p>
            </div>

            <div className="grid-4">
              <div className="card card-padded">
                <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>Total Customers</div>
                <div style={{ fontSize: '1.65rem', fontWeight: 800, marginTop: 4 }}>{customers.length}</div>
              </div>
              <div className="card card-padded">
                <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>Registered Providers</div>
                <div style={{ fontSize: '1.65rem', fontWeight: 800, marginTop: 4 }}>{providers.length}</div>
              </div>
              <div className="card card-padded">
                <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>Platform Bookings</div>
                <div style={{ fontSize: '1.65rem', fontWeight: 800, marginTop: 4 }}>{state.bookings.length}</div>
              </div>
              <div className="card card-padded">
                <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>Processed Revenue</div>
                <div style={{ fontSize: '1.65rem', fontWeight: 800, marginTop: 4 }}>${totalRevenue}</div>
              </div>
            </div>

            <AnalyticsCharts services={state.services} bookings={state.bookings} />
          </div>
        )}

        {tab === 'providers' && (
          <div style={{ display: 'grid', gap: 20 }}>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 800 }}>Provider Approvals & User Directory</h1>

            <div className="card card-padded">
              <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 12 }}>Service Providers ({providers.length})</h2>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Provider</th>
                      <th>Specialty</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {providers.map((p) => (
                      <tr key={p.id}>
                        <td>
                          <strong>{p.name}</strong>
                          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{p.email}</div>
                        </td>
                        <td>{p.title}</td>
                        <td><StatusBadge status={p.verificationStatus} /></td>
                        <td>
                          <div style={{ display: 'flex', gap: 6 }}>
                            <button
                              type="button"
                              className="btn btn-success btn-sm"
                              onClick={() => verifyProvider(p.id, 'APPROVED')}
                            >
                              <Check size={14} /> Approve
                            </button>
                            <button
                              type="button"
                              className="btn btn-danger btn-sm"
                              onClick={() => verifyProvider(p.id, 'REJECTED')}
                            >
                              <X size={14} /> Reject
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="card card-padded">
              <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 12 }}>Registered Customers ({customers.length})</h2>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Location</th>
                      <th>Joined</th>
                    </tr>
                  </thead>
                  <tbody>
                    {customers.map((c) => (
                      <tr key={c.id}>
                        <td><strong>{c.name}</strong></td>
                        <td>{c.email}</td>
                        <td>{c.location || 'Remote'}</td>
                        <td>{c.joinedAt}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {tab === 'catalog' && (
          <div style={{ display: 'grid', gap: 20 }}>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 800 }}>Manage Categories & Services</h1>

            <div className="grid-2">
              <div className="card card-padded">
                <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 12 }}>Add Service Category</h2>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    addCategory({ name: catName, description: catDesc });
                    setCatName('');
                    setCatDesc('');
                  }}
                  style={{ display: 'grid', gap: 10 }}
                >
                  <input className="input" placeholder="Category name (e.g. AI Engineering)" value={catName} onChange={(e) => setCatName(e.target.value)} required />
                  <input className="input" placeholder="Short description" value={catDesc} onChange={(e) => setCatDesc(e.target.value)} />
                  <button type="submit" className="btn btn-primary btn-sm">
                    <Plus size={15} /> Add Category
                  </button>
                </form>
              </div>

              <div className="card card-padded">
                <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 12 }}>Active Categories ({state.categories.length})</h2>
                <div style={{ display: 'grid', gap: 8 }}>
                  {state.categories.map((c) => (
                    <div key={c.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
                      <div>
                        <strong>{c.name}</strong>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{c.description}</div>
                      </div>
                      <button type="button" className="btn btn-secondary btn-sm" onClick={() => toggleCategory(c.id)}>
                        {c.active ? 'Disable' : 'Enable'}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="card card-padded">
              <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 12 }}>Platform Services ({state.services.length})</h2>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Title</th>
                      <th>Provider</th>
                      <th>Category</th>
                      <th>Price</th>
                      <th>Remove</th>
                    </tr>
                  </thead>
                  <tbody>
                    {state.services.map((s) => (
                      <tr key={s.id}>
                        <td><strong>{s.title}</strong></td>
                        <td>{s.providerName}</td>
                        <td><span className="badge badge-primary">{s.category}</span></td>
                        <td>${s.price}</td>
                        <td>
                          <button type="button" className="btn btn-danger btn-sm" onClick={() => deleteService(s.id)} aria-label={`Delete ${s.title}`}>
                            <Trash2 size={14} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {tab === 'transactions' && (
          <div style={{ display: 'grid', gap: 20 }}>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 800 }}>Bookings & Payment Monitor</h1>
            <div className="card card-padded">
              <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 12 }}>All Bookings ({state.bookings.length})</h2>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Service</th>
                      <th>Customer</th>
                      <th>Provider</th>
                      <th>Slot</th>
                      <th>Amount</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {state.bookings.map((b) => (
                      <tr key={b.id}>
                        <td><strong>{b.serviceTitle}</strong></td>
                        <td>{b.customerName}</td>
                        <td>{b.providerName}</td>
                        <td>{b.date} • {b.timeSlot}</td>
                        <td>${b.price}</td>
                        <td><StatusBadge status={b.status} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="card card-padded">
              <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 12 }}>Payment Transactions ({state.payments.length})</h2>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Ref</th>
                      <th>Customer</th>
                      <th>Method</th>
                      <th>Amount</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {state.payments.map((p) => (
                      <tr key={p.id}>
                        <td><code>{p.reference}</code></td>
                        <td>{p.customerName}</td>
                        <td>{p.method}</td>
                        <td><strong>${p.amount}</strong></td>
                        <td><StatusBadge status={p.status} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {tab === 'moderation' && (
          <div className="grid-2">
            <div className="card card-padded" style={{ display: 'grid', gap: 12, alignContent: 'start' }}>
              <h2 style={{ fontSize: '1.2rem', fontWeight: 800 }}>Customer Support Tickets ({state.tickets.length})</h2>
              {state.tickets.map((t) => (
                <div key={t.id} className="card card-padded" style={{ background: 'var(--surface-muted)', padding: 14, display: 'grid', gap: 8 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <strong>{t.subject}</strong>
                    <StatusBadge status={t.status} />
                  </div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>By {t.userName} • {t.category}</div>
                  <p style={{ fontSize: '0.86rem' }}>{t.description}</p>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <input
                      className="input"
                      placeholder="Resolution note..."
                      value={ticketNotes[t.id] ?? t.adminNote ?? ''}
                      onChange={(e) => setTicketNotes((n) => ({ ...n, [t.id]: e.target.value }))}
                    />
                    <button
                      type="button"
                      className="btn btn-success btn-sm"
                      onClick={() => updateTicket(t.id, { status: 'RESOLVED', adminNote: ticketNotes[t.id] ?? t.adminNote })}
                    >
                      Resolve
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="card card-padded" style={{ display: 'grid', gap: 12, alignContent: 'start' }}>
              <h2 style={{ fontSize: '1.2rem', fontWeight: 800 }}>Review Moderation ({state.reviews.length})</h2>
              {state.reviews.map((r) => (
                <div key={r.id} className="card card-padded" style={{ background: 'var(--surface-muted)', padding: 14, display: 'grid', gap: 8 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <strong>{r.customerName} ({r.rating} ★)</strong>
                    <StatusBadge status={r.status} />
                  </div>
                  <p style={{ fontSize: '0.86rem' }}>{r.comment}</p>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button type="button" className="btn btn-secondary btn-sm" onClick={() => moderateReview(r.id, 'PUBLISHED')}>
                      Publish
                    </button>
                    <button type="button" className="btn btn-danger btn-sm" onClick={() => moderateReview(r.id, 'HIDDEN')}>
                      Hide
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
