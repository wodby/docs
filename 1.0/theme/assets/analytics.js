// Loads the wodby.com Google Tag Manager container under the same rules as the
// rest of the site. The docs share the wodby.com origin, so they read the
// visitor's choice from the site's own storage and ask the site whether the
// visitor's region needs opt-in consent. The docs show no banner of their own:
// where consent is needed and no choice is stored, nothing is loaded.
(function () {
  var GTM_ID = 'GTM-PL6SM6';
  var CONSENT_KEY = 'wodby-cookie-consent';

  if (window.wodbyAnalyticsStarted) {
    return;
  }
  window.wodbyAnalyticsStarted = true;

  // true or false when the visitor made a choice, null when they did not.
  function storedChoice() {
    var value;
    try {
      value = window.localStorage.getItem(CONSENT_KEY);
    } catch (e) {
      return null;
    }
    if (value === 'accepted') return true;
    if (value === 'rejected') return false;
    if (!value) return null;
    try {
      var parsed = JSON.parse(value);
      if (parsed && parsed.version === 1 && typeof parsed.analytics === 'boolean') {
        return parsed.analytics;
      }
    } catch (e) {}
    return null;
  }

  function loadTagManager() {
    var w = window;
    w.dataLayer = w.dataLayer || [];
    w.dataLayer.push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });
    var script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtm.js?id=' + GTM_ID;
    var first = document.getElementsByTagName('script')[0];
    first.parentNode.insertBefore(script, first);
  }

  function start(requiresConsent) {
    var choice = storedChoice();
    var allowed = requiresConsent ? choice === true : choice !== false;
    if (allowed) {
      loadTagManager();
    }
  }

  // A visitor who refused analytics on the site is never asked about region.
  if (storedChoice() === false) {
    return;
  }

  // When the region lookup fails, assume consent is needed, as the site does.
  fetch('/api/cookie-consent', { cache: 'no-store' })
    .then(function (response) {
      if (!response.ok) throw new Error('consent lookup failed');
      return response.json();
    })
    .then(function (data) {
      start(data.requiresConsent !== false);
    })
    .catch(function () {
      start(true);
    });
})();
