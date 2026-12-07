// Loads the wodby.com Google Tag Manager container under the same rules as the
// rest of the site, and shows the site's cookie banner where it is required.
// The docs share the wodby.com origin, so a choice made here or on the site is
// stored in one place and applies to both. The site's region check decides
// whether a visitor must opt in before analytics loads.
(function () {
  var GTM_ID = 'GTM-PL6SM6';
  var CONSENT_KEY = 'wodby-cookie-consent';

  if (window.wodbyAnalyticsStarted) {
    return;
  }
  window.wodbyAnalyticsStarted = true;

  // Unknown until the region check answers.
  var requiresConsent = null;
  var tagManagerLoaded = false;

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

  function saveChoice(analytics) {
    try {
      window.localStorage.setItem(
        CONSENT_KEY,
        JSON.stringify({ version: 1, analytics: analytics })
      );
    } catch (e) {}
    closeBanner();
    apply();
  }

  function loadTagManager() {
    if (tagManagerLoaded) return;
    tagManagerLoaded = true;
    var w = window;
    w.dataLayer = w.dataLayer || [];
    w.dataLayer.push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });
    var script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtm.js?id=' + GTM_ID;
    var first = document.getElementsByTagName('script')[0];
    first.parentNode.insertBefore(script, first);
  }

  function apply() {
    var choice = storedChoice();
    if (choice === true || (choice === null && requiresConsent === false)) {
      loadTagManager();
    }
  }

  // The banner follows the one on the main site: an overview with "Customize"
  // and "Accept all", and a second view with a switch per category.
  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function button(text, primary, onClick) {
    var node = el(
      'button',
      'wodby-consent__button' + (primary ? ' wodby-consent__button--primary' : ''),
      text
    );
    node.type = 'button';
    node.addEventListener('click', onClick);
    return node;
  }

  function closeBanner() {
    var existing = document.getElementById('wodby-consent');
    if (existing) existing.parentNode.removeChild(existing);
  }

  function showBanner() {
    closeBanner();
    var analytics = storedChoice() === true;

    var overlay = el('div', 'wodby-consent');
    overlay.id = 'wodby-consent';
    var dialog = el('div', 'wodby-consent__dialog');
    dialog.setAttribute('role', 'dialog');
    dialog.setAttribute('aria-modal', 'true');
    dialog.setAttribute('aria-labelledby', 'wodby-consent-title');
    overlay.appendChild(dialog);

    function overview() {
      dialog.textContent = '';
      dialog.appendChild(el('p', 'wodby-consent__eyebrow', 'Cookie Preferences'));
      var title = el('h2', 'wodby-consent__title', 'Choose how cookies are used');
      title.id = 'wodby-consent-title';
      dialog.appendChild(title);
      var text = el('p', 'wodby-consent__text');
      text.appendChild(document.createTextNode(
        'We use necessary cookies for site functionality and offer optional ' +
        'analytics cookies to understand how the website is used. You can ' +
        'review details in our '
      ));
      var link = el('a', '', 'Cookie Notice');
      link.href = '/cookies';
      text.appendChild(link);
      text.appendChild(document.createTextNode(
        ' and update your choice any time from the footer.'
      ));
      dialog.appendChild(text);
      var actions = el('div', 'wodby-consent__actions');
      actions.appendChild(button('Customize', false, customize));
      var accept = button('Accept all', true, function () { saveChoice(true); });
      actions.appendChild(accept);
      dialog.appendChild(actions);
      accept.focus();
    }

    function category(name, description, checked, disabled, onChange) {
      var box = el('div', 'wodby-consent__category');
      var copy = el('div');
      copy.appendChild(el('h3', 'wodby-consent__category-title', name));
      copy.appendChild(el('p', 'wodby-consent__category-text', description));
      box.appendChild(copy);
      var toggle = el('button', 'wodby-consent__switch');
      toggle.type = 'button';
      toggle.setAttribute('role', 'switch');
      toggle.setAttribute('aria-label', name);
      toggle.setAttribute('aria-checked', checked ? 'true' : 'false');
      toggle.disabled = disabled;
      toggle.appendChild(el('span', 'wodby-consent__knob'));
      if (onChange) {
        toggle.addEventListener('click', function () {
          var next = toggle.getAttribute('aria-checked') !== 'true';
          toggle.setAttribute('aria-checked', next ? 'true' : 'false');
          onChange(next);
        });
      }
      box.appendChild(toggle);
      return box;
    }

    function customize() {
      dialog.textContent = '';
      var head = el('div', 'wodby-consent__head');
      var heading = el('div');
      heading.appendChild(el('p', 'wodby-consent__eyebrow', 'Customize Cookies'));
      var title = el('h2', 'wodby-consent__title', 'Manage consent by category');
      title.id = 'wodby-consent-title';
      heading.appendChild(title);
      head.appendChild(heading);
      var back = button('Back', false, overview);
      head.appendChild(back);
      dialog.appendChild(head);
      dialog.appendChild(category(
        'Necessary cookies',
        'Required for core website functionality, security, and saving your cookie preferences.',
        true,
        true
      ));
      dialog.appendChild(category(
        'Analytics cookies',
        'Help us measure visits and improve the website experience.',
        analytics,
        false,
        function (value) { analytics = value; }
      ));
      var actions = el('div', 'wodby-consent__actions');
      actions.appendChild(button('Reject optional cookies', false, function () { saveChoice(false); }));
      actions.appendChild(button('Save preferences', true, function () { saveChoice(analytics); }));
      dialog.appendChild(actions);
      back.focus();
    }

    document.body.appendChild(overlay);
    overview();
  }

  // The "Cookie settings" link in the footer reopens the banner in any region.
  // Instant navigation replaces the footer, so the listener sits on the document.
  document.addEventListener('click', function (event) {
    var target = event.target;
    var link = target && target.closest ? target.closest('[data-wodby-cookie-settings]') : null;
    if (!link) return;
    event.preventDefault();
    showBanner();
  });

  // A choice made in another tab, on the docs or on the site.
  window.addEventListener('storage', function (event) {
    if (event.key === CONSENT_KEY) {
      closeBanner();
      apply();
    }
  });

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
      requiresConsent = data.requiresConsent !== false;
    })
    .catch(function () {
      requiresConsent = true;
    })
    .then(function () {
      apply();
      if (requiresConsent && storedChoice() === null) {
        showBanner();
      }
    });
})();
