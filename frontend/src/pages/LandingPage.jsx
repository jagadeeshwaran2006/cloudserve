import React, { useMemo, useState } from 'react';
import {
  Search,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  Users,
  Briefcase,
  Settings2,
  CheckCircle2,
  Layers,
  Zap,
  Cloud
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import ServiceCard from '../components/ServiceCard';

export default function LandingPage({ catalogRef, onBook, onViewProvider }) {
  const { state, currentUser, openAuth, quickDemoLogin, navigate } = useApp();
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [maxPrice, setMaxPrice] = useState(500);
  const [minRating, setMinRating] = useState(0);
  const [onlyAvailable, setOnlyAvailable] = useState(false);

  const activeCategories = useMemo(
    () => state.categories.filter((c) => c.active),
    [state.categories]
  );

  const providersById = useMemo(() => {
    const map = {};
    state.users.filter((u) => u.role === 'PROVIDER').forEach((p) => {
      map[p.id] = p;
    });
    return map;
  }, [state.users]);

  const filteredServices = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.services.filter((srv) => {
      if (selectedCategory !== 'ALL' && srv.category !== selectedCategory) return false;
      if (srv.price > maxPrice) return false;
      if ((srv.rating || 0) < minRating) return false;
      if (onlyAvailable && !srv.available) return false;
      if (q) {
        const hay = `${srv.title} ${srv.description} ${srv.category} ${srv.providerName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [state.services, selectedCategory, maxPrice, minRating, onlyAvailable, search]);

  const verifiedProviders = useMemo(
    () => state.users.filter((u) => u.role === 'PROVIDER' && u.verificationStatus === 'APPROVED'),
    [state.users]
  );

  return (
    <div>
      {/* Hero */}
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <span className="badge badge-primary">
              <Sparkles size={13} /> Serverless Professional Services Marketplace
            </span>
            <h1 className="hero-title">
              Hire <span className="hero-gradient-text">verified cloud & digital experts</span> in minutes.
            </h1>
            <p className="hero-subtitle">
              Discover vetted software developers, UI/UX designers, DevOps engineers, and business consultants.
              Compare transparent packages, book conflict-free slots, and track every milestone.
            </p>

            <form
              className="hero-search"
              onSubmit={(e) => {
                e.preventDefault();
                catalogRef?.current?.scrollIntoView({ behavior: 'smooth' });
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1, paddingLeft: 8 }}>
                <Search size={18} color="var(--text-muted)" />
                <input
                  type="text"
                  placeholder="Search AWS Lambda, React UI, DevOps, SEO..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  aria-label="Search professional services"
                />
              </div>
              <button type="submit" className="btn btn-primary">
                Explore Services <ArrowRight size={16} />
              </button>
            </form>

            <div className="hero-stats">
              <div className="stat-pill">
                <strong>{verifiedProviders.length}+ Verified</strong>
                <span>Cloud & Digital Pros</span>
              </div>
              <div className="stat-pill">
                <strong>{state.services.length} Packages</strong>
                <span>Fixed-Price Clarity</span>
              </div>
              <div className="stat-pill">
                <strong>99.9% Uptime</strong>
                <span>AWS Lambda + DynamoDB</span>
              </div>
            </div>
          </div>

          {/* Interactive Role Access Card */}
          <div className="card card-padded" style={{ boxShadow: 'var(--shadow-lg)', borderColor: '#c7d2fe' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <div>
                <h2 style={{ fontSize: '1.2rem', fontWeight: 800 }}>Instant Role Portals</h2>
                <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                  Test Customer, Provider, or Admin workflows with 1 click
                </p>
              </div>
              <span className="badge badge-success">Zero Login Friction</span>
            </div>

            <div style={{ display: 'grid', gap: 12 }}>
              <div className="card card-padded" style={{ padding: 14, background: 'var(--surface-muted)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span className="badge badge-primary" style={{ padding: 10, borderRadius: 10 }}>
                    <Users size={18} />
                  </span>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.94rem' }}>Customer Portal</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Browse, compare, book & pay</div>
                  </div>
                </div>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => (currentUser?.role === 'CUSTOMER' ? navigate('dashboard') : quickDemoLogin('CUSTOMER'))}
                >
                  Launch
                </button>
              </div>

              <div className="card card-padded" style={{ padding: 14, background: 'var(--surface-muted)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span className="badge badge-info" style={{ padding: 10, borderRadius: 10 }}>
                    <Briefcase size={18} />
                  </span>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.94rem' }}>Service Provider Hub</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Services, portfolio & bookings</div>
                  </div>
                </div>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => (currentUser?.role === 'PROVIDER' ? navigate('dashboard') : quickDemoLogin('PROVIDER'))}
                >
                  Launch
                </button>
              </div>

              <div className="card card-padded" style={{ padding: 14, background: 'var(--surface-muted)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span className="badge badge-warning" style={{ padding: 10, borderRadius: 10 }}>
                    <Settings2 size={18} />
                  </span>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.94rem' }}>Admin Console</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Approve pros, revenue & tickets</div>
                  </div>
                </div>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => (currentUser?.role === 'ADMIN' ? navigate('dashboard') : quickDemoLogin('ADMIN'))}
                >
                  Launch
                </button>
              </div>
            </div>

            {!currentUser && (
              <div style={{ marginTop: 14, textAlign: 'center' }}>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => openAuth('CUSTOMER')}>
                  Or register your own Customer / Provider account →
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Services Marketplace Explorer */}
      <section className="section" ref={catalogRef}>
        <div className="container">
          <div className="section-header">
            <div>
              <h2 className="section-title">Explore Professional Services</h2>
              <p className="section-desc">
                Filter by category, budget, rating, or availability — select up to 3 to compare side by side.
              </p>
            </div>
            <span className="badge badge-neutral">{filteredServices.length} matching services</span>
          </div>

          {/* Category Pills & Filters */}
          <div className="card card-padded" style={{ marginBottom: 24, display: 'grid', gap: 14 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              <button
                type="button"
                className={`btn btn-sm ${selectedCategory === 'ALL' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setSelectedCategory('ALL')}
              >
                All Categories
              </button>
              {activeCategories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  className={`btn btn-sm ${selectedCategory === cat.name ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => setSelectedCategory(cat.name)}
                >
                  {cat.name}
                </button>
              ))}
            </div>

            <div className="grid-4" style={{ alignItems: 'end' }}>
              <div className="field">
                <label htmlFor="landing-search">Keyword</label>
                <input
                  id="landing-search"
                  className="input"
                  placeholder="Search services or providers..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <div className="field">
                <label htmlFor="landing-price">Max Price: ${maxPrice}</label>
                <input
                  id="landing-price"
                  type="range"
                  min="100"
                  max="500"
                  step="10"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                />
              </div>

              <div className="field">
                <label htmlFor="landing-rating">Minimum Rating</label>
                <select
                  id="landing-rating"
                  className="select"
                  value={minRating}
                  onChange={(e) => setMinRating(Number(e.target.value))}
                >
                  <option value={0}>Any Rating</option>
                  <option value={4.5}>4.5★ and above</option>
                  <option value={4.8}>4.8★ and above</option>
                </select>
              </div>

              <label style={{ display: 'flex', alignItems: 'center', gap: 8, paddingBottom: 10, cursor: 'pointer', fontSize: '0.9rem', fontWeight: 600 }}>
                <input
                  type="checkbox"
                  checked={onlyAvailable}
                  onChange={(e) => setOnlyAvailable(e.target.checked)}
                />
                Available right now only
              </label>
            </div>
          </div>

          {filteredServices.length === 0 ? (
            <div className="card card-padded" style={{ textAlign: 'center', padding: 40 }}>
              <p style={{ color: 'var(--text-secondary)', marginBottom: 12 }}>
                No services match your current filters.
              </p>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setSearch('');
                  setSelectedCategory('ALL');
                  setMaxPrice(500);
                  setMinRating(0);
                  setOnlyAvailable(false);
                }}
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid-3">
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
          )}
        </div>
      </section>

      {/* Featured Verified Providers */}
      <section className="section" style={{ background: 'var(--surface)', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>
        <div className="container">
          <div className="section-header">
            <div>
              <h2 className="section-title">Top Verified Professionals</h2>
              <p className="section-desc">Inspect portfolios, credentials, and verified client ratings.</p>
            </div>
          </div>
          <div className="grid-3">
            {verifiedProviders.map((prov) => (
              <div key={prov.id} className="card card-padded card-hover" style={{ display: 'grid', gap: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div className="avatar">{prov.name.slice(0, 2).toUpperCase()}</div>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700 }}>
                      {prov.name}
                      <CheckCircle2 size={15} color="var(--primary)" />
                    </div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>{prov.title}</div>
                  </div>
                </div>
                <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>{prov.bio}</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {(prov.skills || []).slice(0, 4).map((s) => (
                    <span key={s} className="badge badge-neutral">{s}</span>
                  ))}
                </div>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => onViewProvider?.(prov)}
                >
                  View Portfolio & Services
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Architecture & Value Props */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <h2 className="section-title">Built on Serverless Cloud Architecture</h2>
              <p className="section-desc">
                Designed with React 18, Java Lambda, API Gateway, DynamoDB Single-Table Design, Cognito, S3, and AWS SAM.
              </p>
            </div>
          </div>

          <div className="grid-3">
            <div className="card card-padded">
              <span className="badge badge-primary" style={{ marginBottom: 10 }}><Zap size={14} /> Conflict-Free Booking</span>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>DynamoDB Slot Transactions</h3>
              <p style={{ marginTop: 8, fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                Prevents double-booking the same provider slot using conditional lock writes and automatic refunds on cancellation.
              </p>
            </div>

            <div className="card card-padded">
              <span className="badge badge-info" style={{ marginBottom: 10 }}><ShieldCheck size={14} /> Role-Based Portals</span>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>Customer, Provider & Admin</h3>
              <p style={{ marginTop: 8, fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                Dedicated workflows for discovery, service CRUD, booking progress tracking, provider verification, and revenue analytics.
              </p>
            </div>

            <div className="card card-padded">
              <span className="badge badge-success" style={{ marginBottom: 10 }}><Layers size={14} /> DevOps Automated</span>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>GitHub Actions + AWS SAM</h3>
              <p style={{ marginTop: 8, fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                Automated Maven test & shade packaging, Vite frontend build, GitHub Pages preview, and SAM infrastructure deployment.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ borderTop: '1px solid var(--border)', background: 'var(--surface)', padding: '28px 0' }}>
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span className="brand-mark" style={{ width: 32, height: 32 }}><Cloud size={17} /></span>
            <div>
              <strong>CloudServe</strong>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Professional Services Marketplace • React + Java Lambda + AWS SAM
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => openAuth('CUSTOMER')}>Customer Login</button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => openAuth('PROVIDER')}>Provider Login</button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => openAuth('ADMIN')}>Admin Console</button>
          </div>
        </div>
      </footer>
    </div>
  );
}
