const sectionIds = new Set(['home', 'profile', 'projects', 'roadmap', 'contact', 'privacy']);
const sections = [...document.querySelectorAll('main [id]')]
  .filter(section => sectionIds.has(section.id))
  .reverse();
const primaryLinks = document.querySelectorAll('[data-section-link]');
const languageLinks = [...document.querySelectorAll('[data-locale]')].map(link => ({
  link,
  path: link.getAttribute('href').split('#')[0],
}));

let activeSection;
let pendingFrame;

function updateNavigation(section) {
  if (section === activeSection) return;
  activeSection = section;
  const primarySection = section === 'privacy' ? 'contact' : section;

  for (const { link, path } of languageLinks) {
    link.setAttribute('href', `${path}#${section}`);
  }
  for (const link of primaryLinks) {
    if (link.dataset.sectionLink === primarySection) {
      link.setAttribute('aria-current', 'location');
    } else {
      link.removeAttribute('aria-current');
    }
  }
}

function followFragment() {
  window.cancelAnimationFrame(pendingFrame);
  pendingFrame = undefined;
  const fragment = window.location.hash.slice(1);
  updateNavigation(sectionIds.has(fragment) ? fragment : 'home');
}

function followScroll() {
  if (pendingFrame !== undefined) return;
  pendingFrame = window.requestAnimationFrame(() => {
    pendingFrame = undefined;
    const readingLine = window.innerHeight * 0.24;
    const visible = sections.find(section => section.getBoundingClientRect().top <= readingLine);
    updateNavigation(visible?.id ?? 'home');
  });
}

followFragment();
window.addEventListener('hashchange', followFragment);
window.addEventListener('scroll', followScroll, { passive: true });
