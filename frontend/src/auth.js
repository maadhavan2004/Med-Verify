// src/auth.js
// Small helper to store/read/clear login info from localStorage.
// Used across the app so every page checks auth the same way.

const STORAGE_KEY = 'medverify_auth';

export function saveAuth({ token, role, email }) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ token, role, email }));
}

export function getAuth() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function clearAuth() {
  localStorage.removeItem(STORAGE_KEY);
}

// Convenience: build the Authorization header for authenticated fetch calls
export function authHeader() {
  const auth = getAuth();
  return auth?.token ? { Authorization: `Bearer ${auth.token}` } : {};
}