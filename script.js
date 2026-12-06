document.addEventListener('DOMContentLoaded', () => {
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

  const revealTargets = document.querySelectorAll('.segment-item, .material-list article, .catalogue-item, .application-list article, .split-feature');
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const observer = new IntersectionObserver((entries, current) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) { entry.target.classList.add('is-visible'); current.unobserve(entry.target); }
      });
    }, { threshold: 0.12 });
    revealTargets.forEach((node) => { node.classList.add('reveal'); observer.observe(node); });
  }
});
