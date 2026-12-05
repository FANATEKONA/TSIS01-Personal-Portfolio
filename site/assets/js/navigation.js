const header = document.querySelector('.site-header');
const scrollRoot = document.documentElement;
const sectionIds = new Set(['home', 'profile', 'skills', 'projects', 'roadmap', 'contact', 'privacy']);
const sections = [...document.querySelectorAll('main [id]')]
  .filter(section => sectionIds.has(section.id))
  .reverse();
const primaryLinks = document.querySelectorAll('[data-section-link]');
const languageLinks = [...document.querySelectorAll('[data-locale]')].map(link => ({
  link,
  path: link.getAttribute('href').split('#')[0],
}));
const anchorTolerance = 2;
const readingLineRatio = 0.24;
const stickyHeightLimit = 0.5;

let activeSection;
let pendingFrame;
let headerHeight;

function measureHeader() {
  const height = header.getBoundingClientRect().height;
  header.toggleAttribute('data-header-in-flow', height > window.innerHeight * stickyHeightLimit);
  headerHeight = window.getComputedStyle(header).position === 'sticky' ? height : 0;
  scrollRoot.style.setProperty('--header-height', `${headerHeight}px`);
}

function updateNavigation(section) {
  if (section === activeSection) return;
  activeSection = section;
  const primarySection = section === 'privacy' ? 'contact' : section === 'skills' ? 'profile' : section;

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
  if (sectionIds.has(fragment)) return fragment;
  if (document.getElementById(fragment)?.matches('#projects [data-project-id]')) return 'projects';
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

  const scrollY = window.scrollY;
  const margin = parseFloat(window.getComputedStyle(requested).scrollMarginTop);
  const top = scrollY + requested.getBoundingClientRect().top - margin;
  const maxTop = scrollRoot.scrollHeight - window.innerHeight;
  // Two adjacent anchors can share the last reachable scroll position.
  const destination = Math.max(0, Math.min(top, maxTop));
  if (Math.abs(scrollY - destination) <= anchorTolerance) return requested.id;
}

function sectionAtScrollPosition() {
  const fragment = fragmentAtScrollPosition();
  if (fragment) return fragment;

  const readingLine = headerHeight + (window.innerHeight - headerHeight) * readingLineRatio;
  const visible = sections.find(section => section.getBoundingClientRect().top <= readingLine);
  return visible?.id ?? 'home';
}

function followScroll() {
  if (pendingFrame !== undefined) return;
  pendingFrame = window.requestAnimationFrame(() => {
    pendingFrame = undefined;
    updateNavigation(sectionAtScrollPosition());
  });
}

measureHeader();
new ResizeObserver(measureHeader).observe(header);
window.addEventListener('resize', measureHeader);
followFragment();
window.addEventListener('hashchange', followFragment);
window.addEventListener('scroll', followScroll, { passive: true });

if (document.querySelector('[data-ascii-runner], [data-project-explorer]')) {
  import('./portfolio-v2.js?v=skills-10-4').catch(() => {
    // Native navigation, the runner poster and the catalog remain usable.
  });
}
