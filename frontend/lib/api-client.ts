/**
 * API Client for ReLoop Backend
 * Centralized service for all API calls
 */

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

class APIClient {
  private baseURL: string;
  private token: string | null = null;

  constructor() {
    this.baseURL = API_URL;
    
    // Load token from localStorage on initialization (client-side only)
    if (typeof window !== 'undefined') {
      this.token = localStorage.getItem('oceanbank_token');
    }
  }

  setToken(token: string) {
    this.token = token;
    if (typeof window !== 'undefined') {
      localStorage.setItem('oceanbank_token', token);
    }
  }

  clearToken() {
    this.token = null;
    if (typeof window !== 'undefined') {
      localStorage.removeItem('oceanbank_token');
    }
  }

  getToken(): string | null {
    return this.token;
  }

  private async request(endpoint: string, options: RequestInit = {}) {
    const url = `${this.baseURL}${endpoint}`;
    
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string>),
    };

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || `HTTP ${response.status}`);
      }

      return data;
    } catch (error) {
      console.error(`API Error [${endpoint}]:`, error);
      throw error;
    }
  }

  // =========================================================================
  // AUTH ENDPOINTS
  // =========================================================================

  async registerPasskeyOptions(username: string) {
    return this.request('/api/register/passkey/options', {
      method: 'POST',
      body: JSON.stringify({ username }),
    });
  }

  async registerPasskeyVerify(username: string, response: any) {
    return this.request('/api/register/passkey/verify', {
      method: 'POST',
      body: JSON.stringify({ username, response }),
    });
  }

  async loginPasskeyOptions(username: string) {
    return this.request('/api/login/passkey/options', {
      method: 'POST',
      body: JSON.stringify({ username }),
    });
  }

  async loginPasskeyVerify(username: string, response: any) {
    return this.request('/api/login/passkey/verify', {
      method: 'POST',
      body: JSON.stringify({ username, response }),
    });
  }

  async registerTOTP(username: string) {
    return this.request('/api/register/totp', {
      method: 'POST',
      body: JSON.stringify({ username }),
    });
  }

  async loginTOTP(username: string, code: string) {
    return this.request('/api/login/totp', {
      method: 'POST',
      body: JSON.stringify({ username, code }),
    });
  }

  // =========================================================================
  // TRUST ENDPOINTS
  // =========================================================================

  async evaluateRiskyAction(amount: number) {
    return this.request('/api/action/risky', {
      method: 'POST',
      body: JSON.stringify({ amount }),
    });
  }

  async getAuditLogs() {
    return this.request('/api/audit', {
      method: 'GET',
    });
  }

  async verifyAuditChain() {
    return this.request('/api/audit/verify', {
      method: 'GET',
    });
  }

  async getTrustTemplates() {
    return this.request('/api/trust/templates', {
      method: 'GET',
    });
  }

  async createTrustPolicy(policy: any) {
    return this.request('/api/trust/policies', {
      method: 'POST',
      body: JSON.stringify(policy),
    });
  }

  async getTrustPolicies(organizationId: string) {
    return this.request(`/api/trust/policies/${organizationId}`, {
      method: 'GET',
    });
  }

  async evaluateTrust(data: {
    organizationId: string;
    policyId?: string;
    action: { type: string; [key: string]: any };
    context?: any;
  }) {
    return this.request('/api/trust/evaluate', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getUsers() {
    return this.request('/api/users', {
      method: 'GET',
    });
  }

  async createUser(user: { username: string; name: string; role: string; department: string }) {
    return this.request('/api/users', {
      method: 'POST',
      body: JSON.stringify(user),
    });
  }

  async resetDatabase() {
    return this.request('/api/reset', {
      method: 'POST',
    });
  }
}

// Export singleton instance
export const apiClient = new APIClient();
export default apiClient;
