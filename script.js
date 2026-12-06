const CHARMSVILLE_CONSENT_KEY = 'charmsville-cookie-consent';
const CHARMSVILLE_CONSENT_VERSION = 1;

function initCookieConsent() {
  const banner = document.createElement('aside');
  banner.className = 'cookie-banner';
  banner.hidden = true;
  banner.setAttribute('aria-labelledby', 'cookie-banner-title');
  banner.innerHTML = `
    <div class="cookie-banner-copy">
      <p class="eyebrow">Your privacy choices</p>
      <h2 id="cookie-banner-title">A little more control, by design.</h2>
      <p>This website stores your privacy choice in your browser. No analytics or advertising tools are currently configured. If optional tools are added later, you can choose whether they may run. <a href="privacy.html">Read our Privacy Policy.</a></p>
    </div>
    <div class="cookie-banner-actions" aria-label="Cookie consent choices">
      <button class="cookie-button cookie-accept" type="button" data-cookie-accept>Accept All</button>
      <button class="cookie-button cookie-reject" type="button" data-cookie-reject>Reject Optional Cookies</button>
      <button class="cookie-button cookie-settings" type="button" data-cookie-open>Cookie Settings</button>
    </div>
    <p class="cookie-status" role="status" aria-live="polite"></p>`;

  const dialog = document.createElement('dialog');
  dialog.className = 'cookie-dialog';
  dialog.setAttribute('aria-labelledby', 'cookie-settings-title');
  dialog.setAttribute('aria-describedby', 'cookie-settings-description');
  dialog.innerHTML = `
    <div class="cookie-dialog-inner">
      <div class="cookie-dialog-header">
        <div><p class="eyebrow">Privacy preferences</p><h2 id="cookie-settings-title">Cookie Settings</h2></div>
        <button type="button" class="cookie-close" data-cookie-close aria-label="Close cookie settings">×</button>
      </div>
      <p id="cookie-settings-description" class="cookie-dialog-intro">Choose whether optional categories may be used. No analytics or advertising integrations are currently configured on this website.</p>
      <div class="cookie-category"><div><h3>Strictly Necessary</h3><p>Always active. Stores your consent choice in this browser so the preference is remembered.</p></div><label class="cookie-switch"><input type="checkbox" checked disabled aria-label="Strictly Necessary always active"><span aria-hidden="true"></span><b>Always on</b></label></div>
      <div class="cookie-category"><div><h3>Analytics</h3><p>Allows analytics tools to run only if they are added and you opt in.</p></div><label class="cookie-switch"><input type="checkbox" data-cookie-analytics><span aria-hidden="true"></span><b class="switch-state">Off</b></label></div>
      <div class="cookie-category"><div><h3>Advertising / Marketing</h3><p>Allows advertising or marketing tools to run only if they are added and you opt in.</p></div><label class="cookie-switch"><input type="checkbox" data-cookie-advertising><span aria-hidden="true"></span><b class="switch-state">Off</b></label></div>
      <p class="cookie-dialog-policy">Read the <a href="privacy.html">Privacy Policy</a> for details.</p>
      <p class="cookie-dialog-status" role="status" aria-live="polite"></p>
      <div class="cookie-dialog-actions"><button type="button" class="cookie-button cookie-reject" data-cookie-dialog-reject>Reject Optional Cookies</button><button type="button" class="cookie-button cookie-accept" data-cookie-save>Save Preferences</button></div>
    </div>`;
  document.body.append(banner, dialog);

  const status = banner.querySelector('.cookie-status');
  const analyticsInput = dialog.querySelector('[data-cookie-analytics]');
  const advertisingInput = dialog.querySelector('[data-cookie-advertising]');
  const dialogStatus = dialog.querySelector('.cookie-dialog-status');
  let current = null;
  let opener = null;

  function readConsent() {
    try {
      const value = JSON.parse(localStorage.getItem(CHARMSVILLE_CONSENT_KEY));
      if (!value || value.version !== CHARMSVILLE_CONSENT_VERSION || value.necessary !== true || typeof value.analytics !== 'boolean' || typeof value.advertising !== 'boolean') return null;
      return value;
    } catch (_) { return null; }
  }

  function publishConsent(value) {
    current = value;
    window.charmsvilleConsent = {
      getPreferences: () => current,
      allows: (category) => category === 'necessary' || Boolean(current && current[category === 'marketing' ? 'advertising' : category] === true)
    };
    window.dispatchEvent(new CustomEvent('charmsville:consentchange', { detail: value }));
  }

  function updateSwitchLabels() {
    dialog.querySelectorAll('.cookie-category input:not(:disabled)').forEach((input) => {
      const label = input.closest('.cookie-switch');
      const text = label && label.querySelector('.switch-state');
      if (text) text.textContent = input.checked ? 'On' : 'Off';
    });
  }

  function render() {
    banner.hidden = Boolean(current);
    analyticsInput.checked = Boolean(current && current.analytics);
    advertisingInput.checked = Boolean(current && current.advertising);
    updateSwitchLabels();
  }

  function save(analytics, advertising) {
    const value = { version: CHARMSVILLE_CONSENT_VERSION, necessary: true, analytics, advertising, updatedAt: new Date().toISOString() };
    try {
      localStorage.setItem(CHARMSVILLE_CONSENT_KEY, JSON.stringify(value));
      publishConsent(value);
      status.textContent = '';
      dialogStatus.textContent = '';
      render();
      if (dialog.open) dialog.close();
    } catch (_) {
      const message = 'Your browser did not save this choice. Check its storage settings and try again.';
      status.textContent = message;
      dialogStatus.textContent = message;
    }
  }

  function openSettings(trigger) {
    opener = trigger || document.activeElement;
    analyticsInput.checked = Boolean(current && current.analytics);
    advertisingInput.checked = Boolean(current && current.advertising);
    render();
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
  }

  banner.querySelector('[data-cookie-accept]').addEventListener('click', () => save(true, true));
  banner.querySelector('[data-cookie-reject]').addEventListener('click', () => save(false, false));
  banner.querySelector('[data-cookie-open]').addEventListener('click', (event) => openSettings(event.currentTarget));
  dialog.querySelector('[data-cookie-close]').addEventListener('click', () => dialog.close());
  dialog.querySelector('[data-cookie-save]').addEventListener('click', () => save(analyticsInput.checked, advertisingInput.checked));
  dialog.querySelector('[data-cookie-dialog-reject]').addEventListener('click', () => save(false, false));
  [analyticsInput, advertisingInput].forEach((input) => input.addEventListener('change', updateSwitchLabels));
  dialog.addEventListener('close', () => { if (opener && document.contains(opener)) opener.focus(); });
  dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });
  document.addEventListener('click', (event) => {
    const trigger = event.target.closest('[data-cookie-open]');
    if (trigger && !banner.contains(trigger)) { event.preventDefault(); openSettings(trigger); }
  });
  window.addEventListener('storage', (event) => {
    if (event.key !== CHARMSVILLE_CONSENT_KEY) return;
    publishConsent(readConsent());
    render();
  });

  publishConsent(readConsent());
  render();
}

document.addEventListener('DOMContentLoaded', () => {
  initCookieConsent();
  const header = document.querySelector('.site-header');
  if (header) {
    const updateHeader = () => header.classList.toggle('is-scrolled', window.scrollY > 10);
    updateHeader();
    let scrollTick = false;
    window.addEventListener('scroll', () => {
      if (scrollTick) return;
      scrollTick = true;
      requestAnimationFrame(() => { updateHeader(); scrollTick = false; });
    }, { passive: true });
  }
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.primary-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      const open = toggle.getAttribute('aria-expanded') !== 'true';
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
      nav.classList.toggle('open', open);
    });
    nav.addEventListener('click', (event) => {
      if (event.target.closest('a')) {
        nav.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.setAttribute('aria-label', 'Open navigation');
      }
    });
  }
  document.querySelectorAll('[data-year]').forEach((node) => { node.textContent = new Date().getFullYear(); });

  const params = new URLSearchParams(location.search);
  const segment = document.querySelector('#segment');
  const furniture = document.querySelector('#furniture');
  if (segment && params.has('segment')) {
    const requested = params.get('segment');
    const option = [...segment.options].find((item) => item.value === requested || item.text === requested);
    if (option) segment.value = option.value;
  }
  if (furniture && params.has('furniture')) furniture.value = params.get('furniture');

  const form = document.querySelector('#enquiry-form');
  if (form) form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const values = new FormData(form);
    const message = [
      `Hello Charmsville, my name is ${values.get('name')}.`,
      `Phone: ${values.get('phone')}`,
      `Business segment: ${values.get('segment')}`,
      `Furniture requirements: ${values.get('furniture')}`,
      `Message: ${values.get('message')}`
    ].join('\n');
    window.open(`https://wa.me/919846447440?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
  });

  const revealTargets = document.querySelectorAll('.intro-grid, .segment-item, .material-list article, .collection-tile, .catalogue-item, .application-list article, .split-feature, .project-intro, .about-copy, .contact-details, .location-panel, .cta-band');
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const observer = new IntersectionObserver((entries, current) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) { entry.target.classList.add('is-visible'); current.unobserve(entry.target); }
      });
    }, { threshold: 0.12 });
    revealTargets.forEach((node) => { node.classList.add('reveal'); observer.observe(node); });
  }
});
