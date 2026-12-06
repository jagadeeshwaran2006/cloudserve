import React, { useMemo, useState } from 'react';
import {
  LayoutDashboard,
  Search,
  CalendarCheck,
  CreditCard,
  Bell,
  LifeBuoy,
  User,
  Star,
  XCircle,
  CheckCheck
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import ServiceCard from '../components/ServiceCard';
import StatusBadge from '../components/StatusBadge';

const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'browse', label: 'Browse Services', icon: Search },
  { id: 'bookings', label: 'My Bookings', icon: CalendarCheck },
  { id: 'payments', label: 'Payments', icon: CreditCard },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'support', label: 'Support', icon: LifeBuoy },
  { id: 'profile', label: 'Profile', icon: User }
];

export default function CustomerDashboard({ onBook, onViewProvider }) {
  const {
    state,
    currentUser,
    unreadCount,
    updateBookingStatus,
    submitReview,
    createTicket,
    markNotificationRead,
    markAllNotificationsRead,
    updateProfile
  } = useApp();

  const [tab, setTab] = useState('overview');
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('ALL');
  const [reviewTarget, setReviewTarget] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  // Support ticket form
  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketCategory, setTicketCategory] = useState('Bookings');
  const [ticketDesc, setTicketDesc] = useState('');

  // Profile form
  const [profileName, setProfileName] = useState(currentUser?.name || '');
  const [profileLocation, setProfileLocation] = useState(currentUser?.location || '');
  const [profileCompany, setProfileCompany] = useState(currentUser?.company || '');

  const myBookings = useMemo(
    () => state.bookings.filter((b) => b.customerId === currentUser.id),
    [state.bookings, currentUser.id]
  );

  const myPayments = useMemo(
    () => state.payments.filter((p) => p.customerId === currentUser.id),
    [state.payments, currentUser.id]
  );

  const myNotifications = useMemo(
    () => state.notifications.filter((n) => n.userId === currentUser.id),
    [state.notifications, currentUser.id]
  );

  const myTickets = useMemo(
    () => state.tickets.filter((t) => t.userId === currentUser.id),
    [state.tickets, currentUser.id]
  );

  const providersById = useMemo(() => {
    const map = {};
    state.users.filter((u) => u.role === 'PROVIDER').forEach((p) => (map[p.id] = p));
    return map;
  }, [state.users]);

  const filteredServices = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.services.filter((s) => {
      if (catFilter !== 'ALL' && s.category !== catFilter) return false;
      if (q && !`${s.title} ${s.description} ${s.providerName}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [state.services, catFilter, search]);

  const totalSpent = myPayments
    .filter((p) => p.status === 'PAID')
    .reduce((sum, p) => sum + Number(p.amount), 0);

  const activeBookings = myBookings.filter((b) => !['COMPLETED', 'CANCELLED', 'REJECTED'].includes(b.status));

  const handleReviewSubmit = (e) => {
    e.preventDefault();
    if (!reviewTarget || !comment.trim()) return;
    submitReview({
      bookingId: reviewTarget.id,
      serviceId: reviewTarget.serviceId,
      providerId: reviewTarget.providerId,
      rating,
      comment
    });
    setReviewTarget(null);
    setComment('');
    setRating(5);
  };

  return (
    <div className="container dashboard-shell">
      <aside className="sidebar">
        <div className="sidebar-user">
          <div className="avatar">{currentUser.name.slice(0, 2).toUpperCase()}</div>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {currentUser.name}
            </div>
            <span className="badge badge-primary">Customer</span>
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
                {t.id === 'notifications' && unreadCount > 0 && (
                  <span className="badge badge-primary">{unreadCount}</span>
                )}
              </button>
            );
          })}
        </nav>
      </aside>

      <main style={{ minWidth: 0 }}>
        {/* Mobile Tab Strip */}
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

        {tab === 'overview' && (
          <div style={{ display: 'grid', gap: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
              <div>
                <h1 style={{ fontSize: '1.6rem', fontWeight: 800 }}>Welcome back, {currentUser.name}</h1>
                <p style={{ color: 'var(--text-secondary)' }}>Track your active bookings, upcoming appointments, and spending.</p>
              </div>
              <button type="button" className="btn btn-primary" onClick={() => setTab('browse')}>
                <Search size={16} /> Book New Service
              </button>
            </div>

            <div className="grid-4">
              <div className="card card-padded">
                <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>Total Bookings</div>
                <div style={{ fontSize: '1.65rem', fontWeight: 800, marginTop: 4 }}>{myBookings.length}</div>
              </div>
              <div className="card card-padded">
                <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>Active Requests</div>
                <div style={{ fontSize: '1.65rem', fontWeight: 800, marginTop: 4 }}>{activeBookings.length}</div>
              </div>
              <div className="card card-padded">
                <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>Total Invested</div>
                <div style={{ fontSize: '1.65rem', fontWeight: 800, marginTop: 4 }}>${totalSpent}</div>
              </div>
              <div className="card card-padded">
                <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>Unread Alerts</div>
                <div style={{ fontSize: '1.65rem', fontWeight: 800, marginTop: 4 }}>{unreadCount}</div>
              </div>
            </div>

            <div className="card card-padded">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                <h2 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Recent Bookings</h2>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setTab('bookings')}>
                  View All
                </button>
              </div>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Service</th>
                      <th>Provider</th>
                      <th>Date & Slot</th>
                      <th>Price</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {myBookings.slice(0, 4).map((b) => (
                      <tr key={b.id}>
                        <td><strong>{b.serviceTitle}</strong></td>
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
          </div>
        )}

        {tab === 'browse' && (
          <div style={{ display: 'grid', gap: 18 }}>
            <div>
              <h1 style={{ fontSize: '1.5rem', fontWeight: 800 }}>Browse & Compare Services</h1>
              <p style={{ color: 'var(--text-secondary)' }}>Compare up to 3 services or book an available slot immediately.</p>
            </div>
            <div className="card card-padded" style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <input
                className="input"
                style={{ flex: '1 1 240px' }}
                placeholder="Search service or provider..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <select
                className="select"
                style={{ flex: '0 1 220px' }}
                value={catFilter}
                onChange={(e) => setCatFilter(e.target.value)}
              >
                <option value="ALL">All Categories</option>
                {state.categories.filter((c) => c.active).map((c) => (
                  <option key={c.id} value={c.name}>{c.name}</option>
                ))}
              </select>
            </div>
            <div className="grid-2">
              {filteredServices.map((srv) => (
                <ServiceCard
                  key={srv.id}
                  service={srv}
                  provider={providersById[srv.providerId]}
                  onBook={onBook}
                  onViewProvider={onViewProvider}
                />
              ))}
            </div>
          </div>
        )}

        {tab === 'bookings' && (
          <div style={{ display: 'grid', gap: 16 }}>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 800 }}>My Bookings</h1>
            {myBookings.length === 0 ? (
              <div className="card card-padded">No bookings yet. Browse services to book your first expert!</div>
            ) : (
              myBookings.map((b) => (
                <div key={b.id} className="card card-padded" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <strong>{b.serviceTitle}</strong>
                      <StatusBadge status={b.status} />
                      <StatusBadge status={b.paymentStatus} />
                    </div>
                    <div style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginTop: 4 }}>
                      Provider: {b.providerName} • {b.date} at {b.timeSlot} • <strong>${b.price}</strong>
                    </div>
                    {b.notes && (
                      <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: 4 }}>
                        Notes: {b.notes}
                      </div>
                    )}
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    {['PENDING', 'ACCEPTED'].includes(b.status) && (
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => updateBookingStatus(b.id, 'CANCELLED')}
                      >
                        <XCircle size={14} /> Cancel & Refund
                      </button>
                    )}
                    {b.status === 'COMPLETED' && !b.reviewed && (
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => setReviewTarget(b)}
                      >
                        <Star size={14} /> Rate & Review
                      </button>
                    )}
                    {b.reviewed && <span className="badge badge-success">Reviewed</span>}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'payments' && (
          <div style={{ display: 'grid', gap: 16 }}>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 800 }}>Payments & Transaction History</h1>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Reference</th>
                    <th>Service</th>
                    <th>Method</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {myPayments.map((p) => (
                    <tr key={p.id}>
                      <td><code>{p.reference}</code></td>
                      <td>{p.serviceTitle}</td>
                      <td>{p.method}</td>
                      <td><strong>${p.amount}</strong></td>
                      <td><StatusBadge status={p.status} /></td>
                      <td>{p.createdAt.slice(0, 10)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'notifications' && (
          <div style={{ display: 'grid', gap: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h1 style={{ fontSize: '1.5rem', fontWeight: 800 }}>Notifications & Reminders</h1>
              <button type="button" className="btn btn-secondary btn-sm" onClick={markAllNotificationsRead}>
                <CheckCheck size={15} /> Mark All Read
              </button>
            </div>
            {myNotifications.length === 0 ? (
              <div className="card card-padded">No notifications right now.</div>
            ) : (
              myNotifications.map((n) => (
                <div
                  key={n.id}
                  className="card card-padded"
                  style={{
                    borderLeft: n.read ? '1px solid var(--border)' : '4px solid var(--primary)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 12
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700 }}>{n.title}</div>
                    <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginTop: 2 }}>{n.message}</div>
                  </div>
                  {!n.read && (
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => markNotificationRead(n.id)}>
                      Mark Read
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'support' && (
          <div className="grid-2">
            <div className="card card-padded">
              <h2 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: 14 }}>Raise Support Ticket</h2>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  createTicket({ subject: ticketSubject, category: ticketCategory, description: ticketDesc });
                  setTicketSubject('');
                  setTicketDesc('');
                }}
                style={{ display: 'grid', gap: 12 }}
              >
                <div className="field">
                  <label htmlFor="tkt-sub">Subject</label>
                  <input id="tkt-sub" className="input" value={ticketSubject} onChange={(e) => setTicketSubject(e.target.value)} required />
                </div>
                <div className="field">
                  <label htmlFor="tkt-cat">Topic</label>
                  <select id="tkt-cat" className="select" value={ticketCategory} onChange={(e) => setTicketCategory(e.target.value)}>
                    <option>Bookings</option>
                    <option>Billing & Payments</option>
                    <option>Provider Quality</option>
                    <option>Technical Issue</option>
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="tkt-desc">Details</label>
                  <textarea id="tkt-desc" className="textarea" value={ticketDesc} onChange={(e) => setTicketDesc(e.target.value)} required />
                </div>
                <button type="submit" className="btn btn-primary">Submit Ticket</button>
              </form>
            </div>

            <div style={{ display: 'grid', gap: 12, alignContent: 'start' }}>
              <h2 style={{ fontSize: '1.2rem', fontWeight: 800 }}>My Support Tickets</h2>
              {myTickets.map((t) => (
                <div key={t.id} className="card card-padded">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                    <strong>{t.subject}</strong>
                    <StatusBadge status={t.status} />
                  </div>
                  <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginTop: 6 }}>{t.description}</p>
                  {t.adminNote && (
                    <div className="badge badge-info" style={{ marginTop: 8, whiteSpace: 'normal' }}>
                      Admin Reply: {t.adminNote}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'profile' && (
          <div className="card card-padded" style={{ maxWidth: 560 }}>
            <h1 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: 14 }}>Personal Profile</h1>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                updateProfile({ name: profileName, location: profileLocation, company: profileCompany });
              }}
              style={{ display: 'grid', gap: 14 }}
            >
              <div className="field">
                <label>Email</label>
                <input className="input" value={currentUser.email} disabled />
              </div>
              <div className="field">
                <label htmlFor="prof-name">Full Name</label>
                <input id="prof-name" className="input" value={profileName} onChange={(e) => setProfileName(e.target.value)} required />
              </div>
              <div className="field">
                <label htmlFor="prof-loc">Location</label>
                <input id="prof-loc" className="input" value={profileLocation} onChange={(e) => setProfileLocation(e.target.value)} />
              </div>
              <div className="field">
                <label htmlFor="prof-comp">Company / Organization</label>
                <input id="prof-comp" className="input" value={profileCompany} onChange={(e) => setProfileCompany(e.target.value)} />
              </div>
              <button type="submit" className="btn btn-primary">Save Profile</button>
            </form>
          </div>
        )}
      </main>

      {/* Review Modal */}
      {reviewTarget && (
        <div className="modal-backdrop" onClick={() => setReviewTarget(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 style={{ fontSize: '1.2rem', fontWeight: 800 }}>Rate {reviewTarget.providerName}</h2>
            </div>
            <form onSubmit={handleReviewSubmit} style={{ display: 'grid', gap: 14 }}>
              <div className="field">
                <label>Rating</label>
                <div style={{ display: 'flex', gap: 8 }}>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      className={`btn btn-sm ${rating >= n ? 'btn-primary' : 'btn-secondary'}`}
                      onClick={() => setRating(n)}
                    >
                      {n} ★
                    </button>
                  ))}
                </div>
              </div>
              <div className="field">
                <label htmlFor="rev-comment">Your Review</label>
                <textarea
                  id="rev-comment"
                  className="textarea"
                  placeholder="Share how the consultation or delivery went..."
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  required
                />
              </div>
              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setReviewTarget(null)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Publish Review</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
