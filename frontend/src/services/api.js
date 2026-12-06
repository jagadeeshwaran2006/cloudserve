import {
  DEMO_PASSWORD,
  INITIAL_BOOKINGS,
  INITIAL_CATEGORIES,
  INITIAL_NOTIFICATIONS,
  INITIAL_PAYMENTS,
  INITIAL_REVIEWS,
  INITIAL_SERVICES,
  INITIAL_TICKETS,
  INITIAL_USERS,
  SESSION_KEY,
  STORAGE_KEY
} from '../data/seedData';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

export function isRemoteApiEnabled() {
  return Boolean(API_BASE_URL);
}

export function createSeedState() {
  return {
    users: structuredClone(INITIAL_USERS),
    categories: structuredClone(INITIAL_CATEGORIES),
    services: structuredClone(INITIAL_SERVICES),
    bookings: structuredClone(INITIAL_BOOKINGS),
    reviews: structuredClone(INITIAL_REVIEWS),
    payments: structuredClone(INITIAL_PAYMENTS),
    notifications: structuredClone(INITIAL_NOTIFICATIONS),
    tickets: structuredClone(INITIAL_TICKETS)
  };
}

export function loadPersistedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seed = createSeedState();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw);
    return {
      ...createSeedState(),
      ...parsed
    };
  } catch {
    return createSeedState();
  }
}

export function savePersistedState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota issues in restricted browsers
  }
}

export function loadSessionUserId() {
  try {
    return localStorage.getItem(SESSION_KEY) || null;
  } catch {
    return null;
  }
}

export function saveSessionUserId(userId) {
  try {
    if (userId) {
      localStorage.setItem(SESSION_KEY, userId);
    } else {
      localStorage.removeItem(SESSION_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

export async function remoteRequest(path, options = {}) {
  if (!API_BASE_URL) return null;
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    },
    ...options
  });
  const text = await response.text();
  const data = text ? JSON.parse(text) : null;
  if (!response.ok) {
    throw new Error(data?.error || `Request failed (${response.status})`);
  }
  return data;
}

export function validateCredentials(users, email, password, preferredRole) {
  const cleanEmail = (email || '').trim().toLowerCase();
  const cleanPassword = (password || '').trim();

  if (!cleanEmail) {
    throw new Error('Please enter your email address.');
  }
  if (!cleanPassword) {
    throw new Error('Please enter your password.');
  }

  const found = users.find((u) => u.email.toLowerCase() === cleanEmail);
  if (!found) {
    throw new Error(
      `No account found for ${cleanEmail}. Use Sign Up or click a 1-Click Demo Login button below.`
    );
  }

  // Accept user password or standard demo password for seeded demo accounts
  const storedPassword = found.password || DEMO_PASSWORD;
  if (cleanPassword !== storedPassword) {
    throw new Error('Incorrect password. Tip: Demo accounts use CloudServe@123 or click 1-Click Demo Login.');
  }

  if (preferredRole && found.role !== preferredRole) {
    // Seamless guidance rather than confusing failure: let user sign in cleanly
    return {
      user: found,
      roleNotice: `Signed in to your ${found.role} account (${found.name}).`
    };
  }

  return { user: found, roleNotice: null };
}

export function buildShortId(prefix) {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}`;
}
