/* global PublicKeyCredential */
(function attachBiometricPasskeySdk(global) {
  "use strict";

  // =========================================================================
  // Base64url ↔ Uint8Array helpers
  // =========================================================================

  function base64urlToBytes(value) {
    const padded = value.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - (value.length % 4)) % 4);
    const binary = atob(padded);
    return Uint8Array.from(binary, (character) => character.charCodeAt(0));
  }

  function bytesToBase64url(value) {
    const bytes = new Uint8Array(value);
    let binary = "";
    bytes.forEach((byte) => { binary += String.fromCharCode(byte); });
    return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
  }

  // =========================================================================
  // WebAuthn option decoders / credential serializer
  // =========================================================================

  function decodeCreationOptions(options) {
    return {
      ...options,
      challenge: base64urlToBytes(options.challenge),
      user: { ...options.user, id: base64urlToBytes(options.user.id) },
      excludeCredentials: (options.excludeCredentials || []).map((credential) => ({
        ...credential,
        id: base64urlToBytes(credential.id),
      })),
    };
  }

  function decodeRequestOptions(options) {
    return {
      ...options,
      challenge: base64urlToBytes(options.challenge),
      allowCredentials: (options.allowCredentials || []).map((credential) => ({
        ...credential,
        id: base64urlToBytes(credential.id),
      })),
    };
  }

  function serializeCredential(credential) {
    const response = credential.response;
    const payload = {
      id: credential.id,
      rawId: bytesToBase64url(credential.rawId),
      type: credential.type,
      clientExtensionResults: credential.getClientExtensionResults(),
      response: {
        clientDataJSON: bytesToBase64url(response.clientDataJSON),
      },
    };

    if (response.attestationObject) {
      payload.response.attestationObject = bytesToBase64url(response.attestationObject);
      if (typeof response.getTransports === "function") payload.response.transports = response.getTransports();
    } else {
      payload.response.authenticatorData = bytesToBase64url(response.authenticatorData);
      payload.response.signature = bytesToBase64url(response.signature);
      payload.response.userHandle = response.userHandle ? bytesToBase64url(response.userHandle) : undefined;
    }
    return payload;
  }

  // =========================================================================
  // Tiny EventEmitter (browser-side)
  // =========================================================================

  class EventBus {
    constructor() { this._listeners = {}; }

    on(event, fn) {
      (this._listeners[event] = this._listeners[event] || []).push(fn);
      return this;
    }

    off(event, fn) {
      const list = this._listeners[event];
      if (list) this._listeners[event] = list.filter((f) => f !== fn);
      return this;
    }

    _emit(event, data) {
      (this._listeners[event] || []).forEach((fn) => {
        try { fn(data); } catch (err) { console.error("[BiometricPasskey]", event, err); }
      });
    }
  }

  // =========================================================================
  // BiometricPasskeyClient
  // =========================================================================

  class BiometricPasskeyClient extends EventBus {
    /**
     * @param {object} options
     * @param {string} [options.apiBase="/api"]            — base path for all API calls
     * @param {string} [options.tokenStorageKey]           — sessionStorage key (null = no persistence)
     * @param {boolean} [options.autoAttachToken=true]     — auto-attach bearer token on requests
     */
    constructor({ apiBase = "/api", tokenStorageKey = "bp_token", autoAttachToken = true } = {}) {
      super();
      this.apiBase = apiBase.replace(/\/$/, "");
      this.tokenStorageKey = tokenStorageKey;
      this.autoAttachToken = autoAttachToken;

      // Internal state
      this._token = null;
      this._username = null;

      // Restore token from storage if available
      if (tokenStorageKey) {
        try {
          const stored = sessionStorage.getItem(tokenStorageKey);
          if (stored) {
            const parsed = JSON.parse(stored);
            this._token = parsed.token || null;
            this._username = parsed.username || null;
          }
        } catch { /* ignore */ }
      }
    }

    // ----- State accessors -----

    /** Whether a session token currently exists */
    isAuthenticated() { return !!this._token; }

    /** Current session token (null if not logged in) */
    getToken() { return this._token; }

    /** Current authenticated username (null if not logged in) */
    getUser() { return this._username; }

    /**
     * Manually set a session (used by TOTP fallback login which bypasses
     * the passkey flow but still needs the SDK to track session state).
     */
    _setSession(username, token) {
      this._token = token;
      this._username = username;
      this._saveState();
      this._emit("authenticated", { username, token });
    }

    // ----- Internal helpers -----

    _saveState() {
      if (this.tokenStorageKey) {
        try {
          sessionStorage.setItem(this.tokenStorageKey, JSON.stringify({
            token: this._token,
            username: this._username,
          }));
        } catch { /* storage full or blocked — degrade gracefully */ }
      }
    }

    _clearState() {
      this._token = null;
      this._username = null;
      if (this.tokenStorageKey) {
        try { sessionStorage.removeItem(this.tokenStorageKey); } catch { /* ignore */ }
      }
    }

    /**
     * Generic POST request. If autoAttachToken is on and a token exists,
     * adds the Authorization header automatically.
     */
    async request(path, body, { method = "POST", attachToken = true } = {}) {
      const headers = { "content-type": "application/json" };
      if (this.autoAttachToken && attachToken && this._token) {
        headers["authorization"] = "Bearer " + this._token;
      }

      const response = await fetch(`${this.apiBase}${path}`, {
        method,
        headers,
        body: method !== "GET" ? JSON.stringify(body) : undefined,
      });
      const result = await response.json();

      if (!response.ok) {
        const error = new Error(result.error || "Biometric passkey request failed");
        error.code = result.code;
        error.status = response.status;
        this._emit("error", { path, error, result });
        throw error;
      }
      return result;
    }

    /**
     * Authenticated fetch wrapper — any SDK consumer can use this to make
     * requests to their own endpoints with the biometric session token attached.
     *
     *   const data = await auth.authenticatedFetch("/api/my-endpoint", { method: "GET" });
     */
    async authenticatedFetch(url, options = {}) {
      if (!this._token) throw new Error("Not authenticated — call authenticate() first");
      const headers = { ...(options.headers || {}), authorization: "Bearer " + this._token };
      const response = await fetch(url, { ...options, headers });
      return response;
    }

    ensureSupported() {
      if (!global.PublicKeyCredential || !global.navigator.credentials) {
        throw new Error("This browser or device does not support passkeys");
      }
    }

    // ----- Device Registration -----

    async registerDevice({ username, deviceName } = {}) {
      this.ensureSupported();
      const start = await this.request("/biometric-passkey/devices/options", { username, deviceName });
      const credential = await global.navigator.credentials.create({ publicKey: decodeCreationOptions(start.options) });
      if (!credential) throw new Error("The device registration was cancelled");
      const result = await this.request("/biometric-passkey/devices/verify", { username, response: serializeCredential(credential) });

      this._emit("registered", { username, device: result.device });
      return result;
    }

    // ----- Authentication (swipe-to-unlock) -----

    /**
     * Full authentication flow:
     *  1. Request a locked swipe task from the server
     *  2. Browser prompts biometric/PIN to unlock the private key
     *  3. Private key signs the challenge
     *  4. Server verifies → session token returned
     *
     * @param {object} options
     * @param {string} options.username
     * @param {string} [options.purpose="login"]
     * @param {function} [options.onTask] — called with the task object before biometric prompt
     * @param {number} [options.timeout=120000] — max ms to wait for biometric (matches task TTL)
     */
    async authenticate({ username, purpose = "login", onTask, timeout = 120000 } = {}) {
      this.ensureSupported();

      // Step 1 — get a locked task + WebAuthn options
      const start = await this.request("/biometric-passkey/authentication/tasks", { username, purpose });
      if (typeof onTask === "function") await onTask(start.task);

      // Step 2 — biometric prompt (the OS/browser unlocks the private key)
      let credential;
      try {
        const ac = typeof AbortController !== "undefined" ? new AbortController() : null;
        const timer = ac ? setTimeout(() => ac.abort(), timeout) : null;

        credential = await global.navigator.credentials.get({
          publicKey: decodeRequestOptions(start.options),
          signal: ac ? ac.signal : undefined,
        });

        if (timer) clearTimeout(timer);
      } catch (err) {
        this._emit("error", { phase: "biometric_prompt", error: err });
        throw err;
      }

      if (!credential) throw new Error("The authentication task was cancelled");

      // Step 3 — send signed assertion to server
      const result = await this.request(
        `/biometric-passkey/authentication/tasks/${encodeURIComponent(start.task.id)}/verify`,
        { username, response: serializeCredential(credential) }
      );

      // Step 4 — store session
      if (result.token) {
        this._token = result.token;
        this._username = username;
        this._saveState();
      }

      this._emit("authenticated", { username, task: result.task, token: result.token });
      return result;
    }

    // ----- Device Management -----

    /** List all registered devices for the authenticated user */
    async listDevices() {
      return this.request("/biometric-passkey/devices", undefined, { method: "GET" });
    }

    /** Revoke a device by credential ID */
    async revokeDevice(credentialId, { force = false } = {}) {
      const qs = force ? "?force=true" : "";
      return this.request(`/biometric-passkey/devices/${encodeURIComponent(credentialId)}${qs}`, undefined, { method: "DELETE" });
    }

    // ----- Status -----

    /** Check if a username has registered biometric devices */
    async getStatus(username) {
      return this.request(`/biometric-passkey/status?username=${encodeURIComponent(username)}`, undefined, { method: "GET" });
    }

    // ----- Logout -----

    async logout() {
      try {
        await this.request("/biometric-passkey/logout", {});
      } catch { /* server may already be gone */ }
      const username = this._username;
      this._clearState();
      this._emit("logout", { username });
      return { loggedOut: true };
    }
  }

  // =========================================================================
  // Public API
  // =========================================================================

  global.BiometricPasskey = {
    createClient(options) { return new BiometricPasskeyClient(options); },
    BiometricPasskeyClient,
    /** Quick check: does this browser support passkeys at all? */
    isSupported() {
      return !!(global.PublicKeyCredential && global.navigator && global.navigator.credentials);
    },
  };
})(window);
