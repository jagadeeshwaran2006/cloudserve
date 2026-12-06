import React, { useMemo, useState } from 'react';
import {
  LayoutDashboard,
  Briefcase,
  CalendarCheck,
  ImagePlus,
  DollarSign,
  MessageSquareQuote,
  Bell,
  Plus,
  Trash2,
  Edit3,
  Check,
  X,
  Play,
  CheckCircle2
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import StatusBadge from '../components/StatusBadge';

const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'services', label: 'My Services', icon: Briefcase },
  { id: 'bookings', label: 'Client Bookings', icon: CalendarCheck },
  { id: 'portfolio', label: 'Profile & Portfolio', icon: ImagePlus },
  { id: 'earnings', label: 'Earnings', icon: DollarSign },
  { id: 'reviews', label: 'Reviews', icon: MessageSquareQuote },
  { id: 'notifications', label: 'Notifications', icon: Bell }
];

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function ProviderDashboard() {
  const {
    state,
    currentUser,
    unreadCount,
    createService,
    updateService,
    deleteService,
    updateBookingStatus,
    updateProfile,
    addPortfolioItem,
    removePortfolioItem,
    replyReview,
    markNotificationRead,
    markAllNotificationsRead
  } = useApp();

  const [tab, setTab] = useState('overview');
  const [editingService, setEditingService] = useState(null);
  const [showServiceModal, setShowServiceModal] = useState(false);

  // Service form state
  const [srvTitle, setSrvTitle] = useState('');
  const [srvCat, setSrvCat] = useState('Software Development');
  const [srvPrice, setSrvPrice] = useState(199);
  const [srvDays, setSrvDays] = useState(3);
  const [srvDesc, setSrvDesc] = useState('');
  const [srvFeatures, setSrvFeatures] = useState('Architecture Review, Source Code, Documentation');

  // Portfolio form
  const [pfTitle, setPfTitle] = useState('');
  const [pfCaption, setPfCaption] = useState('');
  const [pfImageData, setPfImageData] = useState('');

  // Profile form
  const [bio, setBio] = useState(currentUser?.bio || '');
  const [headline, setHeadline] = useState(currentUser?.title || '');
  const [skillsText, setSkillsText] = useState((currentUser?.skills || []).join(', '));
  const [availableDays, setAvailableDays] = useState(currentUser?.availableDays || ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']);

  // Review reply
  const [replyDrafts, setReplyDrafts] = useState({});

  const myServices = useMemo(
    () => state.services.filter((s) => s.providerId === currentUser.id),
    [state.services, currentUser.id]
  );
  const myBookings = useMemo(
    () => state.bookings.filter((b) => b.providerId === currentUser.id),
    [state.bookings, currentUser.id]
  );
  const myPayments = useMemo(
    () => state.payments.filter((p) => p.providerId === currentUser.id && p.status === 'PAID'),
    [state.payments, currentUser.id]
  );
  const myReviews = useMemo(
    () => state.reviews.filter((r) => r.providerId === currentUser.id),
    [state.reviews, currentUser.id]
  );
  const myNotifs = useMemo(
    () => state.notifications.filter((n) => n.userId === currentUser.id),
    [state.notifications, currentUser.id]
  );

  const totalEarnings = myPayments.reduce((sum, p) => sum + Number(p.amount), 0);
  const pendingRequests = myBookings.filter((b) => b.status === 'PENDING');

  const openCreateService = () => {
    setEditingService(null);
    setSrvTitle('');
    setSrvCat(state.categories[0]?.name || 'Software Development');
    setSrvPrice(199);
    setSrvDays(3);
    setSrvDesc('');
    setSrvFeatures('Architecture Review, Source Code, Documentation');
    setShowServiceModal(true);
  };

  const openEditService = (srv) => {
    setEditingService(srv);
    setSrvTitle(srv.title);
    setSrvCat(srv.category);
    setSrvPrice(srv.price);
    setSrvDays(srv.deliveryDays);
    setSrvDesc(srv.description);
    setSrvFeatures((srv.features || []).join(', '));
    setShowServiceModal(true);
  };

  const handleSaveService = (e) => {
    e.preventDefault();
    const payload = {
      title: srvTitle,
      category: srvCat,
      price: Number(srvPrice),
      deliveryDays: Number(srvDays),
      description: srvDesc,
      features: srvFeatures.split(',').map((s) => s.trim()).filter(Boolean),
      available: editingService ? editingService.available : true
    };
    if (editingService) {
      updateService(editingService.id, payload);
    } else {
      createService(payload);
    }
    setShowServiceModal(false);
  };

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setPfImageData(String(reader.result || ''));
    reader.readAsDataURL(file);
  };

  const toggleDay = (day) => {
    setAvailableDays((prev) => (prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]));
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
            <div style={{ display: 'flex', gap: 4, marginTop: 3, flexWrap: 'wrap' }}>
              <span className="badge badge-info">Provider</span>
              <StatusBadge status={currentUser.verificationStatus} />
            </div>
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
                {t.id === 'bookings' && pendingRequests.length > 0 && (
                  <span className="badge badge-warning">{pendingRequests.length}</span>
                )}
                {t.id === 'notifications' && unreadCount > 0 && (
                  <span className="badge badge-primary">{unreadCount}</span>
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

        {tab === 'overview' && (
          <div style={{ display: 'grid', gap: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
              <div>
                <h1 style={{ fontSize: '1.6rem', fontWeight: 800 }}>Provider Hub — {currentUser.name}</h1>
                <p style={{ color: 'var(--text-secondary)' }}>Manage your services, respond to booking requests, and track earnings.</p>
              </div>
              <button type="button" className="btn btn-primary" onClick={openCreateService}>
                <Plus size={16} /> Add New Service
              </button>
            </div>

            {currentUser.verificationStatus !== 'APPROVED' && (
              <div className="badge badge-warning" style={{ padding: '12px 16px', borderRadius: 12, whiteSpace: 'normal' }}>
                Verification Status: <strong>{currentUser.verificationStatus}</strong>. Your services are live in sandbox; an Admin can verify your badge anytime.
              </div>
            )}

            <div className="grid-4">
              <div className="card card-padded">
                <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>Total Earnings</div>
                <div style={{ fontSize: '1.65rem', fontWeight: 800, marginTop: 4 }}>${totalEarnings}</div>
              </div>
              <div className="card card-padded">
                <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>Pending Requests</div>
                <div style={{ fontSize: '1.65rem', fontWeight: 800, marginTop: 4 }}>{pendingRequests.length}</div>
              </div>
              <div className="card card-padded">
                <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>Active Services</div>
                <div style={{ fontSize: '1.65rem', fontWeight: 800, marginTop: 4 }}>{myServices.length}</div>
              </div>
              <div className="card card-padded">
                <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>Average Rating</div>
                <div style={{ fontSize: '1.65rem', fontWeight: 800, marginTop: 4 }}>{currentUser.rating || 4.9} ★</div>
              </div>
            </div>

            <div className="card card-padded">
              <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 12 }}>Incoming Booking Requests</h2>
              {pendingRequests.length === 0 ? (
                <p style={{ color: 'var(--text-muted)' }}>No pending booking requests right now.</p>
              ) : (
                <div style={{ display: 'grid', gap: 10 }}>
                  {pendingRequests.map((b) => (
                    <div key={b.id} className="card card-padded" style={{ padding: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                      <div>
                        <strong>{b.serviceTitle}</strong>
                        <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                          Client: {b.customerName} • {b.date} at {b.timeSlot} • <strong>${b.price}</strong>
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button type="button" className="btn btn-success btn-sm" onClick={() => updateBookingStatus(b.id, 'ACCEPTED')}>
                          <Check size={14} /> Accept
                        </button>
                        <button type="button" className="btn btn-danger btn-sm" onClick={() => updateBookingStatus(b.id, 'REJECTED')}>
                          <X size={14} /> Reject
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {tab === 'services' && (
          <div style={{ display: 'grid', gap: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
              <h1 style={{ fontSize: '1.5rem', fontWeight: 800 }}>My Service Catalog ({myServices.length})</h1>
              <button type="button" className="btn btn-primary" onClick={openCreateService}>
                <Plus size={16} /> Create Service
              </button>
            </div>
            <div className="grid-2">
              {myServices.map((srv) => (
                <div key={srv.id} className="card card-padded" style={{ display: 'grid', gap: 10 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className="badge badge-primary">{srv.category}</span>
                    <span className={`badge ${srv.available ? 'badge-success' : 'badge-neutral'}`}>
                      {srv.available ? 'Active' : 'Paused'}
                    </span>
                  </div>
                  <h3 style={{ fontWeight: 700 }}>{srv.title}</h3>
                  <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>{srv.description}</p>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 8, borderTop: '1px solid var(--border)' }}>
                    <strong>${srv.price} • {srv.deliveryDays}d</strong>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => updateService(srv.id, { available: !srv.available })}
                      >
                        {srv.available ? 'Pause' : 'Activate'}
                      </button>
                      <button type="button" className="btn btn-secondary btn-sm" onClick={() => openEditService(srv)} aria-label="Edit service">
                        <Edit3 size={14} />
                      </button>
                      <button type="button" className="btn btn-danger btn-sm" onClick={() => deleteService(srv.id)} aria-label="Delete service">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'bookings' && (
          <div style={{ display: 'grid', gap: 14 }}>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 800 }}>Client Bookings & Progress</h1>
            {myBookings.map((b) => (
              <div key={b.id} className="card card-padded" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <strong>{b.serviceTitle}</strong>
                    <StatusBadge status={b.status} />
                  </div>
                  <div style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginTop: 4 }}>
                    Customer: <strong>{b.customerName}</strong> • {b.date} at {b.timeSlot} • ${b.price}
                  </div>
                  {b.notes && <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: 4 }}>Notes: {b.notes}</div>}
                </div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {b.status === 'PENDING' && (
                    <>
                      <button type="button" className="btn btn-success btn-sm" onClick={() => updateBookingStatus(b.id, 'ACCEPTED')}>
                        <Check size={14} /> Accept
                      </button>
                      <button type="button" className="btn btn-danger btn-sm" onClick={() => updateBookingStatus(b.id, 'REJECTED')}>
                        <X size={14} /> Reject
                      </button>
                    </>
                  )}
                  {b.status === 'ACCEPTED' && (
                    <button type="button" className="btn btn-primary btn-sm" onClick={() => updateBookingStatus(b.id, 'IN_PROGRESS')}>
                      <Play size={14} /> Start Work
                    </button>
                  )}
                  {b.status === 'IN_PROGRESS' && (
                    <button type="button" className="btn btn-success btn-sm" onClick={() => updateBookingStatus(b.id, 'COMPLETED')}>
                      <CheckCircle2 size={14} /> Mark Completed
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === 'portfolio' && (
          <div className="grid-2">
            <div className="card card-padded">
              <h2 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: 14 }}>Professional Profile & Availability</h2>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  updateProfile({
                    title: headline,
                    bio,
                    skills: skillsText.split(',').map((s) => s.trim()).filter(Boolean),
                    availableDays
                  });
                }}
                style={{ display: 'grid', gap: 12 }}
              >
                <div className="field">
                  <label htmlFor="prov-headline">Headline</label>
                  <input id="prov-headline" className="input" value={headline} onChange={(e) => setHeadline(e.target.value)} />
                </div>
                <div className="field">
                  <label htmlFor="prov-bio">Bio</label>
                  <textarea id="prov-bio" className="textarea" value={bio} onChange={(e) => setBio(e.target.value)} />
                </div>
                <div className="field">
                  <label htmlFor="prov-skills">Skills (comma separated)</label>
                  <input id="prov-skills" className="input" value={skillsText} onChange={(e) => setSkillsText(e.target.value)} />
                </div>
                <div className="field">
                  <label>Weekly Availability</label>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {DAYS.map((day) => (
                      <button
                        key={day}
                        type="button"
                        className={`btn btn-sm ${availableDays.includes(day) ? 'btn-primary' : 'btn-secondary'}`}
                        onClick={() => toggleDay(day)}
                      >
                        {day}
                      </button>
                    ))}
                  </div>
                </div>
                <button type="submit" className="btn btn-primary">Save Profile & Schedule</button>
              </form>
            </div>

            <div style={{ display: 'grid', gap: 14, alignContent: 'start' }}>
              <div className="card card-padded">
                <h2 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: 12 }}>Upload Portfolio Showcase</h2>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    addPortfolioItem({ title: pfTitle, caption: pfCaption, imageData: pfImageData });
                    setPfTitle('');
                    setPfCaption('');
                    setPfImageData('');
                  }}
                  style={{ display: 'grid', gap: 10 }}
                >
                  <input className="input" placeholder="Project Title" value={pfTitle} onChange={(e) => setPfTitle(e.target.value)} required />
                  <input className="input" placeholder="Outcome / Stack summary" value={pfCaption} onChange={(e) => setPfCaption(e.target.value)} required />
                  <input type="file" accept="image/*" onChange={handleImageUpload} />
                  <button type="submit" className="btn btn-secondary">Add Portfolio Item</button>
                </form>
              </div>

              {(currentUser.portfolioImages || []).map((pf) => (
                <div key={pf.id} className="card card-padded" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                  <div>
                    <strong>{pf.title}</strong>
                    <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>{pf.caption}</div>
                  </div>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => removePortfolioItem(pf.id)}>
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'earnings' && (
          <div style={{ display: 'grid', gap: 16 }}>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 800 }}>Earnings & Payout History (${totalEarnings})</h1>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Reference</th>
                    <th>Client</th>
                    <th>Service</th>
                    <th>Amount</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {myPayments.map((p) => (
                    <tr key={p.id}>
                      <td><code>{p.reference}</code></td>
                      <td>{p.customerName}</td>
                      <td>{p.serviceTitle}</td>
                      <td><strong>${p.amount}</strong></td>
                      <td>{p.createdAt.slice(0, 10)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'reviews' && (
          <div style={{ display: 'grid', gap: 14 }}>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 800 }}>Customer Reviews ({myReviews.length})</h1>
            {myReviews.map((r) => (
              <div key={r.id} className="card card-padded" style={{ display: 'grid', gap: 8 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <strong>{r.customerName}</strong>
                  <span>{'★'.repeat(r.rating)}</span>
                </div>
                <p style={{ color: 'var(--text-secondary)' }}>{r.comment}</p>
                {r.providerReply ? (
                  <div className="badge badge-info" style={{ whiteSpace: 'normal' }}>Your Reply: {r.providerReply}</div>
                ) : (
                  <div style={{ display: 'flex', gap: 8 }}>
                    <input
                      className="input"
                      placeholder="Write a thank-you or response..."
                      value={replyDrafts[r.id] || ''}
                      onChange={(e) => setReplyDrafts((d) => ({ ...d, [r.id]: e.target.value }))}
                    />
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => {
                        if ((replyDrafts[r.id] || '').trim()) {
                          replyReview(r.id, replyDrafts[r.id]);
                        }
                      }}
                    >
                      Reply
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {tab === 'notifications' && (
          <div style={{ display: 'grid', gap: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h1 style={{ fontSize: '1.5rem', fontWeight: 800 }}>Notifications</h1>
              <button type="button" className="btn btn-secondary btn-sm" onClick={markAllNotificationsRead}>Mark All Read</button>
            </div>
            {myNotifs.map((n) => (
              <div key={n.id} className="card card-padded" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <strong>{n.title}</strong>
                  <div style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>{n.message}</div>
                </div>
                {!n.read && (
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => markNotificationRead(n.id)}>Read</button>
                )}
              </div>
            ))}
          </div>
        )}
      </main>

      {showServiceModal && (
        <div className="modal-backdrop" onClick={() => setShowServiceModal(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 style={{ fontSize: '1.25rem', fontWeight: 800 }}>
                {editingService ? 'Edit Service Package' : 'Create New Service'}
              </h2>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setShowServiceModal(false)}>
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSaveService} style={{ display: 'grid', gap: 12 }}>
              <div className="field">
                <label>Service Title</label>
                <input className="input" value={srvTitle} onChange={(e) => setSrvTitle(e.target.value)} required />
              </div>
              <div className="grid-3">
                <div className="field">
                  <label>Category</label>
                  <select className="select" value={srvCat} onChange={(e) => setSrvCat(e.target.value)}>
                    {state.categories.map((c) => (
                      <option key={c.id} value={c.name}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label>Price ($ USD)</label>
                  <input type="number" min="10" className="input" value={srvPrice} onChange={(e) => setSrvPrice(e.target.value)} required />
                </div>
                <div className="field">
                  <label>Delivery (Days)</label>
                  <input type="number" min="1" className="input" value={srvDays} onChange={(e) => setSrvDays(e.target.value)} required />
                </div>
              </div>
              <div className="field">
                <label>Description</label>
                <textarea className="textarea" value={srvDesc} onChange={(e) => setSrvDesc(e.target.value)} required />
              </div>
              <div className="field">
                <label>Key Deliverables (comma separated)</label>
                <input className="input" value={srvFeatures} onChange={(e) => setSrvFeatures(e.target.value)} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowServiceModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save Service</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
