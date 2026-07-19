// ---------------------------------------------------------------------------
// client/api.js — Wrapper for ReLoop Auth & Trust APIs
// ---------------------------------------------------------------------------

const API_BASE = '/api';

async function fetchWithAuth(path, options = {}) {
  if (!window.auth) throw new Error("Auth client not initialized");
  
  try {
    const res = await window.auth.authenticatedFetch(`${API_BASE}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      }
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'API Request failed');
    return data;
  } catch (err) {
    console.error(`API Error on ${path}:`, err);
    throw err;
  }
}

/**
 * Trust Engine API
 */
const TrustAPI = {
  async getOrCreatePolicy(organizationId) {
    const policies = await fetchWithAuth(`/trust/policies/${organizationId}`);
    if (policies && policies.length > 0) return policies[0];
    
    return fetchWithAuth('/trust/policies', {
      method: 'POST',
      body: JSON.stringify({ organizationId, template: 'banking', name: 'Bank Global Policy' })
    });
  },

  async evaluate(organizationId, policyId, actionType, amount, requiredPermission, context = {}) {
    return fetchWithAuth('/trust/evaluate', {
      method: 'POST',
      body: JSON.stringify({ organizationId, policyId, action: { type: actionType, amount, requiredPermission }, context })
    });
  }
};

/**
 * TOTP Fallback API
 */
const TotpAPI = {
  async register(username) {
    const res = await fetch(`${API_BASE}/register/totp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    return data; // { secret, qr }
  },

  async login(username, code, purpose = null) {
    const res = await fetch(`${API_BASE}/login/totp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, code, purpose })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    return data;
  }
};

window.api = {
  trust: TrustAPI,
  totp: TotpAPI
};
