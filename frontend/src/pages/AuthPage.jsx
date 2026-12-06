import React, { useEffect, useState } from 'react';
import {
  ShieldCheck,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  Users,
  Briefcase,
  Settings2,
  KeyRound
} from 'lucide-react';
import { DEMO_PASSWORD } from '../data/seedData';
import { useApp } from '../context/AppContext';

const ROLE_CONFIG = {
  CUSTOMER: {
    label: 'Customer',
    demoEmail: 'customer@cloudserve.dev',
    icon: Users,
    summary: 'Discover verified experts, compare packages, book slots, and track invoices.'
  },
  PROVIDER: {
    label: 'Service Provider',
    demoEmail: 'provider@cloudserve.dev',
    icon: Briefcase,
    summary: 'Publish services, showcase your portfolio, accept bookings, and grow earnings.'
  },
  ADMIN: {
    label: 'Administrator',
    demoEmail: 'admin@cloudserve.dev',
    icon: Settings2,
    summary: 'Verify providers, monitor revenue analytics, manage categories & resolve tickets.'
  }
};

export default function AuthPage() {
  const { authPortalRole, login, register, resetPassword, quickDemoLogin, navigate } = useApp();

  const [role, setRole] = useState(authPortalRole || 'CUSTOMER');
  const [mode, setMode] = useState('login'); // login | register | reset
  const [name, setName] = useState('');
  const [email, setEmail] = useState(ROLE_CONFIG[authPortalRole || 'CUSTOMER'].demoEmail);
  const [password, setPassword] = useState(DEMO_PASSWORD);
  const [title, setTitle] = useState('');
  const [location, setLocation] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const nextRole = authPortalRole || 'CUSTOMER';
    setRole(nextRole);
    if (mode === 'login') {
      setEmail(ROLE_CONFIG[nextRole].demoEmail);
      setPassword(DEMO_PASSWORD);
    }
    setError('');
  }, [authPortalRole]);

  const handleRoleSwitch = (nextRole) => {
    setRole(nextRole);
    setError('');
    if (mode === 'login') {
      setEmail(ROLE_CONFIG[nextRole].demoEmail);
      setPassword(DEMO_PASSWORD);
    }
    if (mode === 'register' && nextRole === 'ADMIN') {
      setMode('login');
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    try {
      if (mode === 'login') {
        login({ email, password, preferredRole: role });
      } else if (mode === 'register') {
        register({ name, email, password, role: role === 'ADMIN' ? 'CUSTOMER' : role, title, location });
      } else {
        resetPassword(email, password);
        setMode('login');
      }
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="container auth-page">
      {/* Left Showcase */}
      <div className="auth-showcase">
        <span className="badge" style={{ background: 'rgba(255,255,255,0.16)', color: '#fff', marginBottom: 16 }}>
          <ShieldCheck size={14} /> Cognito + Local Resilient Auth
        </span>
        <h1 style={{ fontSize: 'clamp(1.6rem, 3vw, 2.35rem)', fontWeight: 800, lineHeight: 1.2 }}>
          Seamless access for Customers, Providers & Admins.
        </h1>
        <p style={{ marginTop: 14, color: 'rgba(255,255,255,0.86)', fontSize: '0.98rem' }}>
          Pre-filled demo credentials and 1-click portal launchers ensure zero login errors on any device — laptop, tablet, or mobile.
        </p>

        <div style={{ display: 'grid', gap: 12, marginTop: 26 }}>
          {Object.entries(ROLE_CONFIG).map(([key, cfg]) => {
            const Icon = cfg.icon;
            return (
              <div
                key={key}
                style={{
                  background: 'rgba(255,255,255,0.1)',
                  border: '1px solid rgba(255,255,255,0.18)',
                  borderRadius: 14,
                  padding: 14,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 10
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <Icon size={18} />
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>{cfg.label}</div>
                    <div style={{ fontSize: '0.78rem', opacity: 0.85 }}>{cfg.demoEmail}</div>
                  </div>
                </div>
                <button
                  type="button"
                  className="btn btn-sm"
                  style={{ background: '#fff', color: '#1e1b4b' }}
                  onClick={() => quickDemoLogin(key)}
                >
                  1-Click Sign In
                </button>
              </div>
            );
          })}
        </div>

        <div style={{ marginTop: 20, display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.84rem', opacity: 0.9 }}>
          <CheckCircle2 size={16} /> Default Demo Password: <code>{DEMO_PASSWORD}</code>
        </div>
      </div>

      {/* Right Auth Card */}
      <div className="card card-padded" style={{ boxShadow: 'var(--shadow-lg)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, gap: 10, flexWrap: 'wrap' }}>
          <div>
            <h2 style={{ fontSize: '1.4rem', fontWeight: 800 }}>
              {mode === 'login' ? 'Sign In to CloudServe' : mode === 'register' ? 'Create Free Account' : 'Reset Password'}
            </h2>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              {ROLE_CONFIG[role].summary}
            </p>
          </div>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => navigate('landing')}>
            Back to Home
          </button>
        </div>

        {/* Role Selector */}
        <div className="demo-login-grid" style={{ marginBottom: 16 }}>
          {Object.entries(ROLE_CONFIG).map(([key, cfg]) => {
            const Icon = cfg.icon;
            const active = role === key;
            return (
              <button
                key={key}
                type="button"
                className={`btn btn-sm ${active ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => handleRoleSwitch(key)}
              >
                <Icon size={15} /> {cfg.label}
              </button>
            );
          })}
        </div>

        {/* Mode Switch */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 18, borderBottom: '1px solid var(--border)', paddingBottom: 12 }}>
          <button
            type="button"
            className={`btn btn-sm ${mode === 'login' ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => {
              setMode('login');
              setEmail(ROLE_CONFIG[role].demoEmail);
              setPassword(DEMO_PASSWORD);
              setError('');
            }}
          >
            Sign In
          </button>
          {role !== 'ADMIN' && (
            <button
              type="button"
              className={`btn btn-sm ${mode === 'register' ? 'btn-primary' : 'btn-ghost'}`}
              onClick={() => {
                setMode('register');
                setEmail('');
                setPassword('');
                setError('');
              }}
            >
              Sign Up ({ROLE_CONFIG[role].label})
            </button>
          )}
          <button
            type="button"
            className={`btn btn-sm ${mode === 'reset' ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => {
              setMode('reset');
              setPassword('');
              setError('');
            }}
          >
            <KeyRound size={14} /> Reset Password
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 14 }}>
          {error && (
            <div className="badge badge-danger" style={{ padding: '10px 12px', borderRadius: 10, whiteSpace: 'normal' }}>
              <AlertCircle size={16} /> {error}
            </div>
          )}

          {mode === 'register' && (
            <div className="field">
              <label htmlFor="auth-name">Full Name</label>
              <input
                id="auth-name"
                className="input"
                placeholder="e.g. Karthik Subramanian"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
          )}

          <div className="field">
            <label htmlFor="auth-email">Email Address</label>
            <input
              id="auth-email"
              type="email"
              className="input"
              placeholder="name@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="auth-password">
              {mode === 'reset' ? 'New Password' : 'Password'}
            </label>
            <div style={{ position: 'relative' }}>
              <input
                id="auth-password"
                type={showPass ? 'text' : 'password'}
                className="input"
                style={{ paddingRight: 42 }}
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                onClick={() => setShowPass((v) => !v)}
                aria-label={showPass ? 'Hide password' : 'Show password'}
                style={{
                  position: 'absolute',
                  right: 10,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: 'var(--text-muted)'
                }}
              >
                {showPass ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </div>

          {mode === 'register' && role === 'PROVIDER' && (
            <div className="grid-2">
              <div className="field">
                <label htmlFor="auth-title">Professional Headline</label>
                <input
                  id="auth-title"
                  className="input"
                  placeholder="e.g. Full-Stack Java & React Developer"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="auth-location">City / Timezone</label>
                <input
                  id="auth-location"
                  className="input"
                  placeholder="e.g. Bengaluru, India"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                />
              </div>
            </div>
          )}

          <button type="submit" className="btn btn-primary btn-lg btn-block">
            {mode === 'login'
              ? `Sign In as ${ROLE_CONFIG[role].label}`
              : mode === 'register'
              ? `Create ${ROLE_CONFIG[role].label} Account`
              : 'Update Password'}
          </button>
        </form>
      </div>
    </div>
  );
}
