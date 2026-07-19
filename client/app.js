// ---------------------------------------------------------------------------
// client/app.js — Core UI Application Logic
// ---------------------------------------------------------------------------

const ORGANIZATION_ID = "ocean-bank-demo";
let activePolicyId = null;

document.addEventListener("DOMContentLoaded", () => {
  if (!window.BiometricPasskey) {
    console.error("BiometricPasskey SDK not loaded.");
    return;
  }
  
  window.auth = BiometricPasskey.createClient({ apiBase: "/api" });

  const isDashboard = window.location.pathname.includes('dashboard.html');

  if (isDashboard) {
    if (!window.auth.isAuthenticated()) {
      window.location.href = '/index.html';
      return;
    }
    initDashboard();
  } else {
    if (window.auth.isAuthenticated()) {
      window.location.href = '/dashboard.html';
      return;
    }
    initLogin();
  }

  window.auth.on("logout", () => {
    window.location.href = '/index.html';
  });
});

// =========================================================================
// Login / Registration Page Logic
// =========================================================================

function initLogin() {
  const usernameInput = document.getElementById('username');
  const alertBox = document.getElementById('alertBox');
  const alertText = document.getElementById('alertText');

  // Passkey elements
  const passkeySection = document.getElementById('passkeySection');
  const btnRegister = document.getElementById('btnRegister');
  const btnLogin = document.getElementById('btnLogin');
  const linkTotpFallback = document.getElementById('linkTotpFallback');

  // TOTP elements
  const totpSection = document.getElementById('totpSection');
  const btnTotpRegister = document.getElementById('btnTotpRegister');
  const btnTotpLogin = document.getElementById('btnTotpLogin');
  const totpCodeInput = document.getElementById('totpCode');
  const totpRegisterFlow = document.getElementById('totpRegisterFlow');
  const totpQrImage = document.getElementById('totpQrImage');
  const totpSecretCode = document.getElementById('totpSecretCode');
  const linkPasskeyFallback = document.getElementById('linkPasskeyFallback');

  function showAlert(msg, isError = false) {
    alertBox.className = `alert ${isError ? 'alert-error' : 'alert-success'}`;
    alertText.textContent = msg;
    alertBox.classList.remove('hidden');
  }

  function setBtnLoading(btn, isLoading) {
    btn.disabled = isLoading;
    if (isLoading) {
      if (!btn.dataset.original) btn.dataset.original = btn.innerHTML;
      btn.innerHTML = `<span class="loader"></span>`;
    } else {
      if (btn.dataset.original) btn.innerHTML = btn.dataset.original;
    }
  }

  // Auto-switch to TOTP if Passkeys are completely unsupported
  if (!BiometricPasskey.isSupported()) {
    passkeySection.classList.add('hidden');
    totpSection.classList.remove('hidden');
    linkPasskeyFallback.classList.add('hidden'); // Hide back link
    showAlert("Passkeys are not supported on this device/network. Please use TOTP.", true);
  }

  // --- Toggle Views ---
  linkTotpFallback.addEventListener('click', (e) => {
    e.preventDefault();
    passkeySection.classList.add('hidden');
    totpSection.classList.remove('hidden');
    alertBox.classList.add('hidden');
  });

  linkPasskeyFallback.addEventListener('click', (e) => {
    e.preventDefault();
    totpSection.classList.add('hidden');
    passkeySection.classList.remove('hidden');
    alertBox.classList.add('hidden');
  });

  // --- Passkey Flow ---
  btnRegister.addEventListener('click', async () => {
    const username = usernameInput.value.trim();
    if (!username) return showAlert('Please enter a username', true);

    try {
      setBtnLoading(btnRegister, true);
      alertBox.classList.add('hidden');
      await window.auth.registerDevice({ username, deviceName: "Web Browser" });
      showAlert('Device registered! You can now log in.', false);
    } catch (err) {
      showAlert(err.message, true);
    } finally {
      setBtnLoading(btnRegister, false);
    }
  });

  btnLogin.addEventListener('click', async () => {
    const username = usernameInput.value.trim();
    if (!username) return showAlert('Please enter a username', true);

    try {
      setBtnLoading(btnLogin, true);
      alertBox.classList.add('hidden');
      await window.auth.authenticate({ username });
      window.location.href = '/dashboard.html';
    } catch (err) {
      showAlert(err.message, true);
    } finally {
      setBtnLoading(btnLogin, false);
    }
  });

  // --- TOTP Flow ---
  btnTotpRegister.addEventListener('click', async () => {
    const username = usernameInput.value.trim();
    if (!username) return showAlert('Please enter a username', true);

    try {
      setBtnLoading(btnTotpRegister, true);
      alertBox.classList.add('hidden');
      
      const { secret, qr } = await window.api.totp.register(username);
      
      totpQrImage.src = qr;
      totpSecretCode.textContent = secret;
      totpRegisterFlow.classList.remove('hidden');
      
      showAlert('Scan the QR code, then enter the 6-digit code to verify and login.', false);
      btnTotpRegister.classList.add('hidden');
    } catch (err) {
      showAlert(err.message, true);
    } finally {
      setBtnLoading(btnTotpRegister, false);
    }
  });

  btnTotpLogin.addEventListener('click', async () => {
    const username = usernameInput.value.trim();
    const code = totpCodeInput.value.trim();
    if (!username || !code) return showAlert('Username and 6-digit code required', true);

    try {
      setBtnLoading(btnTotpLogin, true);
      alertBox.classList.add('hidden');
      
      const { token } = await window.api.totp.login(username, code);
      // Manually set session token in our SDK instance since we bypassed the SDK login
      window.auth._setSession(username, token);
      
      window.location.href = '/dashboard.html';
    } catch (err) {
      showAlert(err.message, true);
    } finally {
      setBtnLoading(btnTotpLogin, false);
    }
  });
}

// =========================================================================
// Dashboard (Banking Portal) Logic
// =========================================================================

async function initDashboard() {
  const user = window.auth.getUser();
  document.getElementById('displayUser').textContent = user;
  
  const btnLogout = document.getElementById('btnLogout');
  const alertBox = document.getElementById('alertBox');
  const alertText = document.getElementById('alertText');
  
  function showAlert(msg, isError = false) {
    alertBox.className = `alert ${isError ? 'alert-error' : 'alert-success'} mt-4`;
    alertText.textContent = msg;
    alertBox.classList.remove('hidden');
  }

  function setBtnLoading(btn, isLoading) {
    btn.disabled = isLoading;
    if (isLoading) {
      if (!btn.dataset.original) btn.dataset.original = btn.innerHTML;
      btn.innerHTML = `<span class="loader"></span>`;
    } else {
      if (btn.dataset.original) btn.innerHTML = btn.dataset.original;
    }
  }

  btnLogout.addEventListener('click', () => {
    window.auth.logout();
  });

  // Ensure policy exists
  try {
    const policy = await window.api.trust.getOrCreatePolicy(ORGANIZATION_ID);
    activePolicyId = policy.id;
  } catch (err) {
    console.error("Failed to load Trust Policy", err);
    showAlert("Failed to connect to Trust Engine. Operations may fail.", true);
  }

  // --- Context Simulator Logic ---
  function buildSimulationContext() {
    return {
      device: { trusted: document.getElementById('sim_device').checked },
      location: { matchesKnown: document.getElementById('sim_location').checked },
      time: { withinAllowedWindow: document.getElementById('sim_time').checked },
      network: { reputation: parseInt(document.getElementById('sim_network').value, 10) },
      behavior: { consistency: parseInt(document.getElementById('sim_behavior').value, 10) },
      account: { reputation: parseInt(document.getElementById('sim_reputation').value, 10) },
      session: { ageMinutes: parseInt(document.getElementById('sim_session').value, 10) },
      authentication: { strength: 100 }
    };
  }

  // Bind Activity Buttons
  const activityButtons = document.querySelectorAll('.btn-activity');
  
  activityButtons.forEach(btn => {
    btn.addEventListener('click', async (e) => {
      const actionName = btn.dataset.action;
      const requiredPermission = btn.dataset.permission;
      
      setBtnLoading(btn, true);
      alertBox.classList.add('hidden');

      try {
        if (!activePolicyId) throw new Error("Trust Engine is offline");

        const currentContext = buildSimulationContext();

        const decision = await window.api.trust.evaluate(
          ORGANIZATION_ID, 
          activePolicyId, 
          actionName, 
          0, 
          requiredPermission,
          currentContext
        );

        if (!decision.allowed && !decision.requiresStepUp) {
          throw new Error(`Access Denied (Score: ${decision.trustScore}). Your Trust Class (${decision.trustClass}) lacks the '${requiredPermission}' permission.`);
        }

        // --- Step Up Handling (Passkey or TOTP) ---
        if (decision.requiresStepUp) {
          showAlert(`Your Trust Score (${decision.trustScore}) requires step-up authentication...`, false);
          
          let verified = false;

          // Prefer Passkey if supported, otherwise fallback to TOTP
          if (BiometricPasskey.isSupported()) {
            try {
              const stepUpRes = await window.auth.authenticate({ 
                username: user, 
                purpose: 'stepup',
              });
              if (stepUpRes.stepup && stepUpRes.verified) verified = true;
            } catch (err) {
              console.warn("Passkey step-up failed/cancelled, attempting TOTP fallback", err);
            }
          }

          // TOTP Fallback for Step-Up
          if (!verified) {
            const totpCode = window.prompt(`Step-Up Auth Required.\nEnter your 6-digit Authenticator code for ${user}:`);
            if (!totpCode) throw new Error('Step-up verification cancelled.');
            
            const stepUpRes = await window.api.totp.login(user, totpCode, 'stepup');
            if (stepUpRes.stepup && stepUpRes.verified) verified = true;
          }

          if (verified) {
            showAlert(`Step-up verified! Action '${actionName}' executed successfully.`, false);
          } else {
            throw new Error('Step-up verification failed.');
          }

        } else {
          showAlert(`Action '${actionName}' executed successfully. (Score: ${decision.trustScore}, Class: ${decision.trustClass})`, false);
        }

      } catch (err) {
        showAlert(err.message, true);
      } finally {
        setBtnLoading(btn, false);
      }
    });
  });
}
