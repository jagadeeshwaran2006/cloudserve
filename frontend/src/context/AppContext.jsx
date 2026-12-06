import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  buildShortId,
  createSeedState,
  isRemoteApiEnabled,
  loadPersistedState,
  loadSessionUserId,
  remoteRequest,
  savePersistedState,
  saveSessionUserId,
  validateCredentials
} from '../services/api';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [state, setState] = useState(() => loadPersistedState());
  const [sessionUserId, setSessionUserId] = useState(() => loadSessionUserId());
  const [toasts, setToasts] = useState([]);
  const [compareIds, setCompareIds] = useState([]);
  const [route, setRoute] = useState('landing'); // landing | auth | dashboard
  const [authPortalRole, setAuthPortalRole] = useState('CUSTOMER');

  useEffect(() => {
    savePersistedState(state);
  }, [state]);

  useEffect(() => {
    saveSessionUserId(sessionUserId);
  }, [sessionUserId]);

  // Optional sync with live AWS API Gateway if VITE_API_BASE_URL is configured
  useEffect(() => {
    if (!isRemoteApiEnabled()) return;
    let active = true;
    (async () => {
      try {
        const [services, categories, reviews] = await Promise.all([
          remoteRequest('/api/services'),
          remoteRequest('/api/categories'),
          remoteRequest('/api/reviews')
        ]);
        if (!active) return;
        setState((prev) => ({
          ...prev,
          services: Array.isArray(services) && services.length ? services : prev.services,
          categories: Array.isArray(categories) && categories.length ? categories : prev.categories,
          reviews: Array.isArray(reviews) && reviews.length ? reviews : prev.reviews
        }));
      } catch {
        // Stay resilient in local mode if remote API is unreachable
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const currentUser = useMemo(
    () => state.users.find((u) => u.id === sessionUserId) || null,
    [state.users, sessionUserId]
  );

  // Auto-navigate to dashboard if user already has a valid session
  useEffect(() => {
    if (currentUser && route === 'auth') {
      setRoute('dashboard');
    }
  }, [currentUser, route]);

  const notify = (message, type = 'info') => {
    const id = buildShortId('toast');
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  };

  const dismissToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const openAuth = (preferredRole = 'CUSTOMER') => {
    setAuthPortalRole(preferredRole);
    setRoute('auth');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigate = (nextRoute) => {
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Auth Actions
  const login = ({ email, password, preferredRole }) => {
    const { user, roleNotice } = validateCredentials(state.users, email, password, preferredRole);
    setSessionUserId(user.id);
    setRoute('dashboard');
    notify(roleNotice || `Welcome back, ${user.name}!`, 'success');
    return user;
  };

  const quickDemoLogin = (role) => {
    const demoUser = state.users.find((u) => u.role === role);
    if (!demoUser) {
      notify(`No demo user found for role ${role}`, 'error');
      return null;
    }
    setSessionUserId(demoUser.id);
    setRoute('dashboard');
    notify(`Signed in as ${demoUser.name} (${role})`, 'success');
    return demoUser;
  };

  const register = ({ name, email, password, role = 'CUSTOMER', title = '', location = '' }) => {
    const cleanName = (name || '').trim();
    const cleanEmail = (email || '').trim().toLowerCase();
    const cleanPassword = (password || '').trim();

    if (cleanName.length < 2) {
      throw new Error('Please enter your full name (at least 2 characters).');
    }
    if (!cleanEmail.includes('@') || !cleanEmail.includes('.')) {
      throw new Error('Please enter a valid email address.');
    }
    if (cleanPassword.length < 6) {
      throw new Error('Password must be at least 6 characters.');
    }
    if (state.users.some((u) => u.email.toLowerCase() === cleanEmail)) {
      throw new Error('An account with this email already exists. Please sign in instead.');
    }

    const newUser = {
      id: buildShortId(role === 'PROVIDER' ? 'prov' : 'cust'),
      name: cleanName,
      email: cleanEmail,
      password: cleanPassword,
      role: role === 'PROVIDER' ? 'PROVIDER' : 'CUSTOMER',
      title: title.trim() || (role === 'PROVIDER' ? 'Cloud & Digital Consultant' : ''),
      bio: role === 'PROVIDER' ? 'Verified CloudServe marketplace specialist ready to help clients succeed.' : '',
      location: location.trim() || 'Remote / Global',
      verificationStatus: role === 'PROVIDER' ? 'PENDING' : 'APPROVED',
      available: true,
      availableDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
      skills: role === 'PROVIDER' ? ['Consulting', 'Cloud Architecture'] : [],
      rating: 5.0,
      completedJobs: 0,
      portfolioImages: [],
      joinedAt: new Date().toISOString().slice(0, 10)
    };

    const welcomeNotif = {
      id: buildShortId('ntf'),
      userId: newUser.id,
      title: 'Welcome to CloudServe!',
      message:
        newUser.role === 'PROVIDER'
          ? 'Your provider account is ready. An admin can approve your verified badge anytime.'
          : 'Explore verified professionals, compare packages, and book your first consultation.',
      type: 'SYSTEM',
      read: false,
      createdAt: new Date().toISOString()
    };

    setState((prev) => ({
      ...prev,
      users: [...prev.users, newUser],
      notifications: [welcomeNotif, ...prev.notifications]
    }));
    setSessionUserId(newUser.id);
    setRoute('dashboard');
    notify(`Account created! Welcome to CloudServe, ${newUser.name}.`, 'success');
    return newUser;
  };

  const resetPassword = (email, newPassword) => {
    const cleanEmail = (email || '').trim().toLowerCase();
    const cleanPass = (newPassword || '').trim();
    if (!cleanEmail || cleanPass.length < 6) {
      throw new Error('Provide your account email and a new password (min 6 characters).');
    }
    const exists = state.users.some((u) => u.email.toLowerCase() === cleanEmail);
    if (!exists) {
      throw new Error(`No account found for ${cleanEmail}.`);
    }
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.email.toLowerCase() === cleanEmail ? { ...u, password: cleanPass } : u
      )
    }));
    notify('Password updated! You can sign in right away.', 'success');
  };

  const logout = () => {
    setSessionUserId(null);
    setRoute('landing');
    notify('Signed out safely.', 'info');
  };

  const updateProfile = (patch) => {
    if (!currentUser) return;
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === currentUser.id ? { ...u, ...patch } : u))
    }));
    notify('Profile updated.', 'success');
  };

  // Service Actions
  const createService = (payload) => {
    if (!currentUser) return;
    const newService = {
      id: buildShortId('srv'),
      providerId: currentUser.id,
      providerName: currentUser.name,
      title: payload.title.trim(),
      category: payload.category,
      description: payload.description.trim(),
      price: Number(payload.price),
      deliveryDays: Number(payload.deliveryDays) || 3,
      rating: 5.0,
      reviewCount: 0,
      available: payload.available ?? true,
      features: payload.features?.length ? payload.features : ['Verified Consultation', 'Milestone Delivery']
    };
    setState((prev) => ({
      ...prev,
      services: [newService, ...prev.services]
    }));
    if (isRemoteApiEnabled()) {
      remoteRequest('/api/services', { method: 'POST', body: JSON.stringify(newService) }).catch(() => {});
    }
    notify('Service published to marketplace!', 'success');
  };

  const updateService = (serviceId, patch) => {
    setState((prev) => ({
      ...prev,
      services: prev.services.map((s) => (s.id === serviceId ? { ...s, ...patch } : s))
    }));
    if (isRemoteApiEnabled()) {
      remoteRequest(`/api/services/${serviceId}`, { method: 'PUT', body: JSON.stringify(patch) }).catch(() => {});
    }
    notify('Service updated.', 'success');
  };

  const deleteService = (serviceId) => {
    setState((prev) => ({
      ...prev,
      services: prev.services.filter((s) => s.id !== serviceId)
    }));
    setCompareIds((prev) => prev.filter((id) => id !== serviceId));
    if (isRemoteApiEnabled()) {
      remoteRequest(`/api/services/${serviceId}`, { method: 'DELETE' }).catch(() => {});
    }
    notify('Service removed.', 'info');
  };

  // Compare toggle (up to 3 services)
  const toggleCompare = (serviceId) => {
    setCompareIds((prev) => {
      if (prev.includes(serviceId)) {
        return prev.filter((id) => id !== serviceId);
      }
      if (prev.length >= 3) {
        notify('You can compare up to 3 services side by side.', 'info');
        return prev;
      }
      return [...prev, serviceId];
    });
  };

  // Booking + Payment with conflict prevention
  const createBooking = ({ service, date, timeSlot, notes, paymentMethod }) => {
    if (!currentUser) {
      openAuth('CUSTOMER');
      throw new Error('Please sign in to complete your booking.');
    }
    const conflict = state.bookings.some(
      (b) =>
        b.providerId === service.providerId &&
        b.date === date &&
        b.timeSlot === timeSlot &&
        !['CANCELLED', 'REJECTED'].includes(b.status)
    );
    if (conflict) {
      throw new Error(
        `${service.providerName} is already booked on ${date} at ${timeSlot}. Please pick another slot.`
      );
    }

    const bookingId = buildShortId('bkg');
    const now = new Date().toISOString();
    const newBooking = {
      id: bookingId,
      serviceId: service.id,
      serviceTitle: service.title,
      customerId: currentUser.id,
      customerName: currentUser.name,
      providerId: service.providerId,
      providerName: service.providerName,
      date,
      timeSlot,
      status: 'PENDING',
      price: service.price,
      paymentStatus: 'PAID',
      notes: (notes || '').trim(),
      reviewed: false,
      createdAt: now
    };

    const newPayment = {
      id: buildShortId('pay'),
      bookingId,
      customerId: currentUser.id,
      customerName: currentUser.name,
      providerId: service.providerId,
      serviceTitle: service.title,
      amount: service.price,
      method: paymentMethod || 'Visa •••• 4242',
      status: 'PAID',
      reference: `TXN-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
      createdAt: now
    };

    const customerNotif = {
      id: buildShortId('ntf'),
      userId: currentUser.id,
      title: 'Booking & Payment Confirmed',
      message: `Booked "${service.title}" for ${date} (${timeSlot}). Reference ${newPayment.reference}.`,
      type: 'PAYMENT',
      read: false,
      createdAt: now
    };

    const providerNotif = {
      id: buildShortId('ntf'),
      userId: service.providerId,
      title: 'New Booking Request',
      message: `${currentUser.name} booked "${service.title}" on ${date} at ${timeSlot}.`,
      type: 'BOOKING',
      read: false,
      createdAt: now
    };

    setState((prev) => ({
      ...prev,
      bookings: [newBooking, ...prev.bookings],
      payments: [newPayment, ...prev.payments],
      notifications: [customerNotif, providerNotif, ...prev.notifications]
    }));

    if (isRemoteApiEnabled()) {
      remoteRequest('/api/bookings', { method: 'POST', body: JSON.stringify(newBooking) }).catch(() => {});
    }

    notify('Booking confirmed & payment processed!', 'success');
    return newBooking;
  };

  const updateBookingStatus = (bookingId, nextStatus) => {
    const target = state.bookings.find((b) => b.id === bookingId);
    if (!target) return;
    const isRefund = nextStatus === 'CANCELLED' || nextStatus === 'REJECTED';
    const now = new Date().toISOString();

    const statusNotif = {
      id: buildShortId('ntf'),
      userId: nextStatus === 'CANCELLED' ? target.providerId : target.customerId,
      title: `Booking ${nextStatus}`,
      message: `"${target.serviceTitle}" (${target.date}) is now ${nextStatus}.`,
      type: 'BOOKING',
      read: false,
      createdAt: now
    };

    setState((prev) => ({
      ...prev,
      bookings: prev.bookings.map((b) =>
        b.id === bookingId
          ? { ...b, status: nextStatus, paymentStatus: isRefund ? 'REFUNDED' : b.paymentStatus }
          : b
      ),
      payments: isRefund
        ? prev.payments.map((p) => (p.bookingId === bookingId ? { ...p, status: 'REFUNDED' } : p))
        : prev.payments,
      users:
        nextStatus === 'COMPLETED'
          ? prev.users.map((u) =>
              u.id === target.providerId ? { ...u, completedJobs: (u.completedJobs || 0) + 1 } : u
            )
          : prev.users,
      notifications: [statusNotif, ...prev.notifications]
    }));

    if (isRemoteApiEnabled()) {
      remoteRequest(`/api/bookings/${bookingId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: nextStatus })
      }).catch(() => {});
    }

    notify(`Booking status updated to ${nextStatus}.`, 'success');
  };

  // Reviews
  const submitReview = ({ bookingId, serviceId, providerId, rating, comment }) => {
    if (!currentUser) return;
    const review = {
      id: buildShortId('rev'),
      serviceId,
      bookingId,
      providerId,
      customerId: currentUser.id,
      customerName: currentUser.name,
      rating: Number(rating),
      comment: comment.trim(),
      providerReply: '',
      status: 'PUBLISHED',
      createdAt: new Date().toISOString()
    };

    setState((prev) => {
      const nextReviews = [review, ...prev.reviews];
      const serviceReviews = nextReviews.filter((r) => r.serviceId === serviceId && r.status === 'PUBLISHED');
      const avg =
        serviceReviews.reduce((acc, r) => acc + r.rating, 0) / Math.max(serviceReviews.length, 1);

      return {
        ...prev,
        reviews: nextReviews,
        bookings: prev.bookings.map((b) => (b.id === bookingId ? { ...b, reviewed: true } : b)),
        services: prev.services.map((s) =>
          s.id === serviceId
            ? { ...s, rating: Math.round(avg * 10) / 10, reviewCount: serviceReviews.length }
            : s
        )
      };
    });

    notify('Thank you! Your review has been published.', 'success');
  };

  const replyReview = (reviewId, replyText) => {
    setState((prev) => ({
      ...prev,
      reviews: prev.reviews.map((r) =>
        r.id === reviewId ? { ...r, providerReply: replyText.trim() } : r
      )
    }));
    notify('Reply posted to customer review.', 'success');
  };

  const moderateReview = (reviewId, status) => {
    setState((prev) => ({
      ...prev,
      reviews: prev.reviews.map((r) => (r.id === reviewId ? { ...r, status } : r))
    }));
    notify(`Review marked ${status}.`, 'info');
  };

  // Admin & Portfolio Actions
  const verifyProvider = (providerId, status) => {
    const now = new Date().toISOString();
    const notif = {
      id: buildShortId('ntf'),
      userId: providerId,
      title: `Verification ${status}`,
      message:
        status === 'APPROVED'
          ? 'Congratulations! Your CloudServe provider profile is now verified.'
          : 'Your provider verification status was updated by an administrator.',
      type: 'SYSTEM',
      read: false,
      createdAt: now
    };
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === providerId ? { ...u, verificationStatus: status } : u)),
      notifications: [notif, ...prev.notifications]
    }));
    notify(`Provider verification set to ${status}.`, 'success');
  };

  const addCategory = ({ name, description }) => {
    const clean = name.trim();
    if (!clean) return;
    const cat = {
      id: buildShortId('cat'),
      name: clean,
      slug: clean.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      description: description.trim() || `${clean} professional services`,
      active: true
    };
    setState((prev) => ({
      ...prev,
      categories: [...prev.categories, cat]
    }));
    notify(`Category "${clean}" added.`, 'success');
  };

  const toggleCategory = (catId) => {
    setState((prev) => ({
      ...prev,
      categories: prev.categories.map((c) => (c.id === catId ? { ...c, active: !c.active } : c))
    }));
  };

  const addPortfolioItem = ({ title, caption, imageData }) => {
    if (!currentUser) return;
    const item = {
      id: buildShortId('pf'),
      title: title.trim(),
      caption: caption.trim(),
      imageData: imageData || '',
      color: 'linear-gradient(135deg, #4f46e5, #0ea5e9)'
    };
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === currentUser.id
          ? { ...u, portfolioImages: [item, ...(u.portfolioImages || [])] }
          : u
      )
    }));
    notify('Portfolio item added!', 'success');
  };

  const removePortfolioItem = (pfId) => {
    if (!currentUser) return;
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === currentUser.id
          ? { ...u, portfolioImages: (u.portfolioImages || []).filter((p) => p.id !== pfId) }
          : u
      )
    }));
    notify('Portfolio item removed.', 'info');
  };

  // Support Tickets & Notifications
  const createTicket = ({ subject, category, description }) => {
    if (!currentUser) return;
    const ticket = {
      id: buildShortId('tkt'),
      userId: currentUser.id,
      userName: currentUser.name,
      subject: subject.trim(),
      category,
      description: description.trim(),
      status: 'OPEN',
      adminNote: '',
      createdAt: new Date().toISOString()
    };
    setState((prev) => ({
      ...prev,
      tickets: [ticket, ...prev.tickets]
    }));
    notify('Support ticket submitted!', 'success');
  };

  const updateTicket = (ticketId, { status, adminNote }) => {
    setState((prev) => ({
      ...prev,
      tickets: prev.tickets.map((t) =>
        t.id === ticketId
          ? { ...t, status: status || t.status, adminNote: adminNote ?? t.adminNote }
          : t
      )
    }));
    notify('Support ticket updated.', 'success');
  };

  const markNotificationRead = (id) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n))
    }));
  };

  const markAllNotificationsRead = () => {
    if (!currentUser) return;
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.userId === currentUser.id ? { ...n, read: true } : n
      )
    }));
  };

  const resetDemoData = () => {
    const fresh = createSeedState();
    setState(fresh);
    setSessionUserId(null);
    setCompareIds([]);
    setRoute('landing');
    notify('Marketplace demo data restored.', 'info');
  };

  const unreadCount = useMemo(() => {
    if (!currentUser) return 0;
    return state.notifications.filter((n) => n.userId === currentUser.id && !n.read).length;
  }, [state.notifications, currentUser]);

  return (
    <AppContext.Provider
      value={{
        state,
        currentUser,
        unreadCount,
        toasts,
        compareIds,
        route,
        authPortalRole,
        notify,
        dismissToast,
        navigate,
        openAuth,
        login,
        quickDemoLogin,
        register,
        resetPassword,
        logout,
        updateProfile,
        createService,
        updateService,
        deleteService,
        toggleCompare,
        setCompareIds,
        createBooking,
        updateBookingStatus,
        submitReview,
        replyReview,
        moderateReview,
        verifyProvider,
        addCategory,
        toggleCategory,
        addPortfolioItem,
        removePortfolioItem,
        createTicket,
        updateTicket,
        markNotificationRead,
        markAllNotificationsRead,
        resetDemoData
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
