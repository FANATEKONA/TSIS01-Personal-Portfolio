const header = document.querySelector('.site-header');
const scrollRoot = document.documentElement;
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
let headerHeight;

function measureHeader() {
  headerHeight = header.getBoundingClientRect().height;
  scrollRoot.style.setProperty('--header-height', `${headerHeight}px`);
}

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

function readSectionFragment() {
  const fragment = window.location.hash.slice(1);
  return sectionIds.has(fragment) ? fragment : undefined;
}

function followFragment() {
  window.cancelAnimationFrame(pendingFrame);
  pendingFrame = undefined;
  updateNavigation(readSectionFragment() ?? 'home');
}

function fragmentAtScrollPosition() {
  const fragment = readSectionFragment();
  const requested = sections.find(section => section.id === fragment);
  if (!requested) return;

  // Revealing the header should not change an explicit destination.
  if (window.scrollY <= 2) return requested.id;

  const margin = parseFloat(window.getComputedStyle(requested).scrollMarginTop);
  const top = window.scrollY + requested.getBoundingClientRect().top - margin;
  const maxTop = scrollRoot.scrollHeight - window.innerHeight;
  // Two adjacent anchors can share the last reachable scroll position.
  const destination = Math.max(0, Math.min(top, maxTop));
  if (Math.abs(window.scrollY - destination) <= 2) return requested.id;
}

function followScroll() {
  if (pendingFrame !== undefined) return;
  pendingFrame = window.requestAnimationFrame(() => {
    pendingFrame = undefined;
    const fragment = fragmentAtScrollPosition();
    if (fragment) {
      updateNavigation(fragment);
      return;
    }
    const readingLine = headerHeight + (window.innerHeight - headerHeight) * 0.24;
    const visible = sections.find(section => section.getBoundingClientRect().top <= readingLine);
    updateNavigation(visible?.id ?? 'home');
  });
}

measureHeader();
new ResizeObserver(measureHeader).observe(header);
followFragment();
window.addEventListener('hashchange', followFragment);
window.addEventListener('scroll', followScroll, { passive: true });
