import React, { useState } from 'react';
import {
  Cloud,
  Menu,
  X,
  LogOut,
  LayoutDashboard,
  Bell,
  ShieldCheck,
  RotateCcw
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function Navbar({ onBrowseClick }) {
  const {
    currentUser,
    unreadCount,
    route,
    navigate,
    openAuth,
    logout,
    resetDemoData
  } = useApp();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const handleNav = (fn) => {
    setDrawerOpen(false);
    fn();
  };

  return (
    <>
      <header className="navbar">
        <div className="container navbar-inner">
          <button
            type="button"
            className="brand"
            onClick={() => navigate('landing')}
            aria-label="CloudServe Home"
          >
            <span className="brand-mark">
              <Cloud size={20} />
            </span>
            <span>
              <span className="brand-title">CloudServe</span>
            </span>
          </button>

          <nav className="nav-links" aria-label="Primary navigation">
            <button
              type="button"
              className={`btn btn-ghost btn-sm ${route === 'landing' ? 'badge-primary' : ''}`}
              onClick={() => navigate('landing')}
            >
              Marketplace
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => {
                navigate('landing');
                setTimeout(() => onBrowseClick?.(), 50);
              }}
            >
              Services
            </button>
            {currentUser ? (
              <button
                type="button"
                className={`btn btn-ghost btn-sm ${route === 'dashboard' ? 'badge-primary' : ''}`}
                onClick={() => navigate('dashboard')}
              >
                <LayoutDashboard size={16} />
                {currentUser.role === 'ADMIN'
                  ? 'Admin Console'
                  : currentUser.role === 'PROVIDER'
                  ? 'Provider Hub'
                  : 'Customer Portal'}
              </button>
            ) : (
              <>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => openAuth('CUSTOMER')}>
                  Customer Login
                </button>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => openAuth('PROVIDER')}>
                  Provider Login
                </button>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => openAuth('ADMIN')}>
                  Admin
                </button>
              </>
            )}
          </nav>

          <div className="nav-actions">
            {currentUser ? (
              <>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm desktop-only"
                  onClick={() => navigate('dashboard')}
                  title="Notifications"
                >
                  <Bell size={16} />
                  <span>{unreadCount}</span>
                </button>
                <button
                  type="button"
                  className="btn btn-primary btn-sm desktop-only"
                  onClick={() => navigate('dashboard')}
                >
                  <ShieldCheck size={16} />
                  {currentUser.name.split(' ')[0]} ({currentUser.role})
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm desktop-only"
                  onClick={logout}
                  title="Sign out"
                >
                  <LogOut size={16} />
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm desktop-only"
                  onClick={() => openAuth('CUSTOMER')}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  className="btn btn-primary btn-sm desktop-only"
                  onClick={() => openAuth('PROVIDER')}
                >
                  Offer Services
                </button>
              </>
            )}

            <button
              type="button"
              className="btn btn-secondary btn-sm mobile-menu-btn"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={18} />
            </button>
          </div>
        </div>
      </header>

      {drawerOpen && (
        <div className="mobile-drawer" onClick={() => setDrawerOpen(false)}>
          <div className="mobile-drawer-panel" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <span className="brand-title">CloudServe</span>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close menu"
              >
                <X size={18} />
              </button>
            </div>

            {currentUser && (
              <div className="card card-padded" style={{ background: 'var(--surface-muted)', padding: 12 }}>
                <div style={{ fontWeight: 700 }}>{currentUser.name}</div>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>{currentUser.email}</div>
                <span className="badge badge-primary" style={{ marginTop: 6 }}>{currentUser.role}</span>
              </div>
            )}

            <button type="button" className="btn btn-secondary btn-block" onClick={() => handleNav(() => navigate('landing'))}>
              Marketplace Home
            </button>
            {currentUser ? (
              <>
                <button type="button" className="btn btn-primary btn-block" onClick={() => handleNav(() => navigate('dashboard'))}>
                  <LayoutDashboard size={16} /> Go to Dashboard
                </button>
                <button type="button" className="btn btn-danger btn-block" onClick={() => handleNav(logout)}>
                  <LogOut size={16} /> Sign Out
                </button>
              </>
            ) : (
              <>
                <button type="button" className="btn btn-primary btn-block" onClick={() => handleNav(() => openAuth('CUSTOMER'))}>
                  Customer Login / Sign Up
                </button>
                <button type="button" className="btn btn-secondary btn-block" onClick={() => handleNav(() => openAuth('PROVIDER'))}>
                  Provider Portal Login
                </button>
                <button type="button" className="btn btn-secondary btn-block" onClick={() => handleNav(() => openAuth('ADMIN'))}>
                  Admin Console Login
                </button>
              </>
            )}

            <button
              type="button"
              className="btn btn-ghost btn-sm"
              style={{ marginTop: 'auto' }}
              onClick={() => handleNav(resetDemoData)}
            >
              <RotateCcw size={14} /> Reset Demo Data
            </button>
          </div>
        </div>
      )}
    </>
  );
}
