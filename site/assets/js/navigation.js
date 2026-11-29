const sections = new Set(['home', 'profile', 'projects', 'roadmap', 'contact', 'privacy']);
const primaryLinks = document.querySelectorAll('[data-section-link]');
const languageLinks = [...document.querySelectorAll('[data-locale]')].map(link => ({
  link,
  path: link.getAttribute('href').split('#')[0],
}));

function updateNavigation() {
  const fragment = window.location.hash.slice(1);
  const section = sections.has(fragment) ? fragment : 'home';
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

updateNavigation();
window.addEventListener('hashchange', updateNavigation);
