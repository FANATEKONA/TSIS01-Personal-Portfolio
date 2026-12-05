import { projects } from './project-data.js?v=showcase-10-2';
import { createProjectQuery } from './project-query.js?v=showcase-10-2';

const searchLimit = 120;
const fields = { search: 'q', technology: 'tech', category: 'category', status: 'status', sort: 'sort' };

export function mountProjectExplorer(root) {
  const controls = root.querySelector('form');
  const groups = [...root.querySelectorAll('[data-project-group]')].map(section => ({
    section, list: section.querySelector('[data-project-results]'),
  }));
  const count = root.querySelector('[data-project-count]');
  const active = root.querySelector('[data-project-active]');
  const criteria = active.querySelector('span');
  const empty = root.querySelector('[data-project-empty]');
  const rows = groups.flatMap(({ list }) => [...list.children]);
  const items = new Map(rows.map(item => [item.dataset.projectId, item]));
  if (rows.length !== projects.length || items.size !== projects.length ||
    projects.some(project => !items.has(project.id))) return;
  const anchorPrefix = '#project-';
  const linkedNote = document.createElement('p');
  linkedNote.className = 'roadmap-project-note';
  linkedNote.textContent = document.querySelector('[data-skill-tree]')?.dataset.projectFilterHint ??
    document.querySelector('[data-roadmap]')?.dataset.projectFilterHint ?? '';
  let linkedItem;

  const locale = document.documentElement.lang;
  const inputs = Object.fromEntries(Object.keys(fields).map(key => [key, controls.elements.namedItem(key)]));
  const technologies = [...new Set(projects.flatMap(project => project.technologies))];
  technologies.sort(new Intl.Collator(locale).compare);
  for (const technology of technologies) inputs.technology.add(new Option(technology, technology));

  const query = createProjectQuery(projects.map(project => {
    const item = items.get(project.id);
    const description = [...item.querySelectorAll('[data-project-summary], .showcase-detail :is(p, li)')]
      .map(element => element.textContent.trim()).join(' ');
    return { ...project, title: item.querySelector('h4').textContent.trim(),
      subtitle: item.querySelector('.showcase-subtitle')?.textContent.trim(),
      description };
  }), locale);

  function readUrl() {
    const url = new URL(location.href);
    for (const [name, parameter] of Object.entries(fields)) {
      const input = inputs[name];
      const value = url.searchParams.get(parameter) ?? '';
      if (name === 'search') input.value = value.slice(0, searchLimit);
      else input.value = [...input.options].some(option => option.value === value) ? value : '';
    }
  }

  function refresh(writeUrl) {
    if (writeUrl) linkedItem = undefined;
    const values = Object.fromEntries(Object.entries(inputs).map(([key, input]) => [key, input.value.trim()]));
    const ids = query(values);
    const linkedId = linkedItem?.dataset.projectId;
    const outsideFilters = linkedId && !ids.includes(linkedId);
    const presented = outsideFilters ? [linkedId, ...ids] : ids;
    const visible = new Set(presented);
    if (outsideFilters) linkedItem.prepend(linkedNote);
    else linkedNote.remove();
    for (const { section, list } of groups) {
      const groupIds = projects.filter(project => project.group === section.dataset.projectGroup).map(project => project.id);
      const group = new Set(groupIds);
      const matches = presented.filter(id => group.has(id));
      const order = matches.concat(groupIds.filter(id => !visible.has(id)));
      const current = [...list.children].filter(item => !item.hidden).map(item => item.dataset.projectId);
      if (current.join(' ') !== matches.join(' ')) {
        order.forEach((id, index) => {
          const item = items.get(id);
          if (list.children[index] !== item) list.insertBefore(item, list.children[index]);
        });
      }
      for (const id of groupIds) items.get(id).hidden = !visible.has(id);
      section.hidden = matches.length === 0;
    }
    const message = count.dataset.projectCount.replace('{visible}', ids.length).replace('{total}', projects.length);
    if (count.textContent !== message) count.textContent = message;
    const filters = Object.entries(values).filter(([, value]) => value).map(([name, value]) => {
      const input = inputs[name];
      const displayValue = input.selectedOptions?.[0]?.textContent ?? value;
      return input.dataset.filterLabel + ' · ' + displayValue;
    });
    const filterText = filters.join(' / ');
    if (criteria.textContent !== filterText) criteria.textContent = filterText;
    active.hidden = filters.length === 0;
    empty.hidden = ids.length !== 0;
    if (!writeUrl) return;

    const url = new URL(location.href);
    for (const [name, parameter] of Object.entries(fields)) {
      if (values[name]) url.searchParams.set(parameter, values[name]);
      else url.searchParams.delete(parameter);
    }
    if (url.hash.startsWith(anchorPrefix) && items.has(url.hash.slice(anchorPrefix.length))) url.hash = 'projects';
    if (url.href !== location.href) history.replaceState(history.state, '', url);
  }

  function syncLocation() {
    readUrl();
    const fragment = location.hash;
    const target = fragment.startsWith(anchorPrefix) ? items.get(fragment.slice(anchorPrefix.length)) : undefined;
    const changed = target !== linkedItem;
    linkedItem = target;
    refresh(false);
    if (!changed || !target) return;

    const details = target.querySelector('details');
    if (details) details.open = true;
    const heading = target.querySelector('h4');
    heading.tabIndex = -1;
    requestAnimationFrame(() => {
      if (linkedItem !== target) return;
      heading.focus({ preventScroll: true });
      target.scrollIntoView({ block: 'start', behavior: 'instant' });
    });
  }

  controls.addEventListener('input', () => refresh(true));
  controls.addEventListener('submit', event => { event.preventDefault(); refresh(true); });
  controls.addEventListener('reset', event => {
    event.preventDefault();
    if (empty.contains(document.activeElement)) inputs.search.focus();
    for (const input of Object.values(inputs)) input.value = '';
    refresh(true);
  });
  window.addEventListener('popstate', syncLocation);
  window.addEventListener('hashchange', syncLocation);
  controls.hidden = false;
  count.hidden = false;
  syncLocation();
}
