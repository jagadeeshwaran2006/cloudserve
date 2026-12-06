import React, { useRef, useState } from 'react';
import { Scale } from 'lucide-react';
import { AppProvider, useApp } from './context/AppContext';
import Navbar from './components/Navbar';
import ToastContainer from './components/ToastContainer';
import CompareModal from './components/CompareModal';
import BookingModal from './components/BookingModal';
import ProviderProfileModal from './components/ProviderProfileModal';
import LandingPage from './pages/LandingPage';
import AuthPage from './pages/AuthPage';
import CustomerDashboard from './pages/CustomerDashboard';
import ProviderDashboard from './pages/ProviderDashboard';
import AdminDashboard from './pages/AdminDashboard';

function CloudServeShell() {
  const { route, currentUser, compareIds, setCompareIds } = useApp();
  const catalogRef = useRef(null);

  const [bookingService, setBookingService] = useState(null);
  const [activeProvider, setActiveProvider] = useState(null);
  const [compareOpen, setCompareOpen] = useState(false);

  const renderPage = () => {
    if (route === 'auth') {
      return <AuthPage />;
    }
    if (route === 'dashboard' && currentUser) {
      if (currentUser.role === 'ADMIN') return <AdminDashboard />;
      if (currentUser.role === 'PROVIDER') return <ProviderDashboard />;
      return (
        <CustomerDashboard
          onBook={(srv) => setBookingService(srv)}
          onViewProvider={(prov) => setActiveProvider(prov)}
        />
      );
    }
    return (
      <LandingPage
        catalogRef={catalogRef}
        onBook={(srv) => setBookingService(srv)}
        onViewProvider={(prov) => setActiveProvider(prov)}
      />
    );
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar onBrowseClick={() => catalogRef.current?.scrollIntoView({ behavior: 'smooth' })} />
      <div style={{ flex: 1 }}>{renderPage()}</div>

      {compareIds.length > 0 && (
        <div className="compare-bar">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 600, fontSize: '0.9rem' }}>
            <Scale size={16} /> {compareIds.length} service{compareIds.length > 1 ? 's' : ''} selected
          </span>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => setCompareOpen(true)}>
            Compare Now
          </button>
          <button type="button" className="btn btn-ghost btn-sm" style={{ color: '#cbd5e1' }} onClick={() => setCompareIds([])}>
            Clear
          </button>
        </div>
      )}

      <CompareModal
        open={compareOpen}
        onClose={() => setCompareOpen(false)}
        onBook={(srv) => setBookingService(srv)}
      />

      <BookingModal
        service={bookingService}
        onClose={() => setBookingService(null)}
      />

      <ProviderProfileModal
        provider={activeProvider}
        onClose={() => setActiveProvider(null)}
        onBook={(srv) => setBookingService(srv)}
      />

      <ToastContainer />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <CloudServeShell />
    </AppProvider>
  );
}
