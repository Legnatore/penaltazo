/**
 * Gestión de consentimiento (Google Consent Mode v2 Básico + Guía AEPD / LSSI-CE Art. 22.2)
 * Bloquea por completo la carga de Google Tag Manager (GTM-ND5TQ7BW) hasta que el usuario
 * otorgue consentimiento expreso para analítica y medición de tráfico.
 */
(function () {
  'use strict';

  const GTM_ID = 'GTM-ND5TQ7BW';
  const STORAGE_KEY = 'penaltazo_cookie_consent';
  const CONSENT_VERSION = '1';
  const CONSENT_MAX_AGE_MS = 365 * 24 * 60 * 60 * 1000; // 12 meses

  let gtmLoaded = false;
  let initialized = false;

  function ensureGtag() {
    window.dataLayer = window.dataLayer || [];
    if (typeof window.gtag !== 'function') {
      window.gtag = function gtag() {
        window.dataLayer.push(arguments);
      };
    }
  }

  function safeRemoveStorage() {
    try {
      if (typeof localStorage !== 'undefined' && localStorage) {
        localStorage.removeItem(STORAGE_KEY);
      }
    } catch (e) {}
  }

  function readStoredConsent() {
    try {
      if (typeof localStorage === 'undefined' || !localStorage) return null;
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') {
        safeRemoveStorage();
        return null;
      }
      if (parsed.version !== CONSENT_VERSION || typeof parsed.analytics !== 'boolean') {
        safeRemoveStorage();
        return null;
      }
      const updatedMs = Date.parse(parsed.updatedAt);
      if (!Number.isFinite(updatedMs) || (Date.now() - updatedMs) > CONSENT_MAX_AGE_MS || updatedMs > Date.now() + 86400000) {
        safeRemoveStorage();
        return null;
      }
      return parsed;
    } catch (e) {
      safeRemoveStorage();
      return null;
    }
  }

  function saveConsent(analyticsGranted) {
    const payload = {
      analytics: Boolean(analyticsGranted),
      version: CONSENT_VERSION,
      updatedAt: new Date().toISOString()
    };
    try {
      if (typeof localStorage !== 'undefined' && localStorage) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      }
    } catch (e) {}
    return payload;
  }

  function getConsentState() {
    const stored = readStoredConsent();
    if (!stored) return 'pending';
    return stored.analytics ? 'granted' : 'denied';
  }

  function updateGoogleConsent(analyticsGranted) {
    ensureGtag();
    window.gtag('consent', 'update', {
      analytics_storage: analyticsGranted ? 'granted' : 'denied',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
      functionality_storage: 'granted',
      security_storage: 'granted'
    });
  }

  function hasGtmScriptTag() {
    if (typeof document === 'undefined' || !document || typeof document.querySelector !== 'function') {
      return false;
    }
    return Boolean(document.querySelector(`script[data-gtm-id="${GTM_ID}"]`));
  }

  function loadGtmScript() {
    if (gtmLoaded || hasGtmScriptTag()) {
      gtmLoaded = true;
      return false;
    }
    if (typeof document === 'undefined' || !document || typeof document.createElement !== 'function') {
      return false;
    }
    ensureGtag();
    window.dataLayer.push({
      'gtm.start': Date.now(),
      event: 'gtm.js'
    });
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`;
    script.setAttribute('data-gtm-id', GTM_ID);
    const parent = document.head || document.documentElement;
    if (parent && typeof parent.appendChild === 'function') {
      parent.appendChild(script);
      gtmLoaded = true;
      return true;
    }
    return false;
  }

  function clearAnalyticsCookies() {
    try {
      if (typeof document === 'undefined' || !document || typeof document.cookie !== 'string' || !document.cookie) {
        return;
      }
      const hostname = (window.location && window.location.hostname) ? window.location.hostname : '';
      const domains = [''];
      if (hostname && hostname !== 'localhost' && !/^\d{1,3}(\.\d{1,3}){3}$/.test(hostname)) {
        domains.push(hostname, `.${hostname}`);
        const parts = hostname.split('.');
        if (parts.length >= 3) {
          domains.push(`.${parts.slice(-2).join('.')}`);
        }
      }
      const expiry = 'Thu, 01 Jan 1970 00:00:00 GMT';
      const cookies = document.cookie.split(';');
      cookies.forEach((entry) => {
        const eqIdx = entry.indexOf('=');
        const name = (eqIdx >= 0 ? entry.slice(0, eqIdx) : entry).trim();
        if (!name) return;
        const isAnalyticsCookie = (
          name === '_ga' ||
          name === '_gid' ||
          name === '_gat' ||
          name.startsWith('_ga_') ||
          name.startsWith('_gat_') ||
          name.startsWith('_gcl_')
        );
        if (!isAnalyticsCookie) return;
        domains.forEach((domain) => {
          const domainPart = domain ? `; domain=${domain}` : '';
          document.cookie = `${name}=; path=/; expires=${expiry}${domainPart}; SameSite=Lax`;
        });
      });
    } catch (e) {}
  }

  function dispatchConsentChanged(state, userInitiated) {
    try {
      if (typeof window.dispatchEvent === 'function' && typeof CustomEvent === 'function') {
        window.dispatchEvent(new CustomEvent('penaltazo:consent-changed', {
          detail: { state, userInitiated: Boolean(userInitiated) }
        }));
      }
    } catch (e) {}
  }

  function syncUI() {
    if (typeof document === 'undefined' || !document || typeof document.getElementById !== 'function') {
      return;
    }
    const state = getConsentState();
    const banner = document.getElementById('cookie-consent-banner');
    if (banner && banner.classList) {
      banner.classList.toggle('hidden', state !== 'pending');
    }

    const statusEl = document.getElementById('cookie-consent-status');
    if (statusEl) {
      if (statusEl.classList) {
        statusEl.classList.remove('status-pending', 'status-granted', 'status-denied');
        statusEl.classList.add(`status-${state}`);
      }
      if (state === 'granted') {
        statusEl.textContent = '✅ Analítica aceptada (Google Tag Manager activo)';
      } else if (state === 'denied') {
        statusEl.textContent = '🚫 Analítica rechazada (Google Tag Manager bloqueado)';
      } else {
        statusEl.textContent = '⏳ Pendiente de elección (Google Tag Manager bloqueado)';
      }
    }

    const acceptBtn = document.getElementById('modal-accept-analytics-btn');
    if (acceptBtn) {
      acceptBtn.setAttribute('aria-pressed', String(state === 'granted'));
      if (acceptBtn.classList) {
        acceptBtn.classList.toggle('active', state === 'granted');
      }
    }

    const rejectBtn = document.getElementById('modal-reject-analytics-btn');
    if (rejectBtn) {
      rejectBtn.setAttribute('aria-pressed', String(state === 'denied'));
      if (rejectBtn.classList) {
        rejectBtn.classList.toggle('active', state === 'denied');
      }
    }
  }

  function acceptAnalytics() {
    saveConsent(true);
    updateGoogleConsent(true);
    loadGtmScript();
    ensureGtag();
    window.dataLayer.push({
      event: 'penaltazo_consent_updated',
      analytics_storage: 'granted'
    });
    syncUI();
    dispatchConsentChanged('granted', true);
    return 'granted';
  }

  function rejectAnalytics() {
    saveConsent(false);
    updateGoogleConsent(false);
    clearAnalyticsCookies();
    ensureGtag();
    window.dataLayer.push({
      event: 'penaltazo_consent_updated',
      analytics_storage: 'denied'
    });
    syncUI();
    dispatchConsentChanged('denied', true);
    return 'denied';
  }

  function resetConsent() {
    safeRemoveStorage();
    updateGoogleConsent(false);
    clearAnalyticsCookies();
    syncUI();
    dispatchConsentChanged('pending', false);
    return 'pending';
  }

  function bindButton(id, handler) {
    if (typeof document === 'undefined' || !document || typeof document.getElementById !== 'function') {
      return;
    }
    const el = document.getElementById(id);
    if (el && typeof el.addEventListener === 'function') {
      el.addEventListener('click', handler);
    }
  }

  function init() {
    const state = getConsentState();
    if (state === 'granted') {
      updateGoogleConsent(true);
      loadGtmScript();
    }
    if (!initialized) {
      initialized = true;
      bindButton('cookie-accept-btn', acceptAnalytics);
      bindButton('cookie-reject-btn', rejectAnalytics);
      bindButton('modal-accept-analytics-btn', acceptAnalytics);
      bindButton('modal-reject-analytics-btn', rejectAnalytics);
    }
    syncUI();
    return state;
  }

  window.PenaltazoConsent = {
    GTM_ID,
    STORAGE_KEY,
    CONSENT_VERSION,
    getConsentState,
    acceptAnalytics,
    rejectAnalytics,
    resetConsent,
    syncUI,
    init
  };

  if (typeof document !== 'undefined' && document) {
    if (document.readyState === 'loading' && typeof document.addEventListener === 'function') {
      document.addEventListener('DOMContentLoaded', init);
    } else {
      init();
    }
  }
})();
