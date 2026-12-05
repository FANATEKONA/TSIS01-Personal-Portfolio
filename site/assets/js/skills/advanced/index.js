import { inventory } from './inventory.js';
import { labels, levels } from './copy.js?v=skills-10-4-2';
import { projects } from '../../project-data.js?v=showcase-10-2';
import { fitView, panView, revealPoint, zoomView } from '../viewport.js';
import { overviewLayout, branchLayout, nearestNode } from './layout.js';
import { drawNetwork, element } from './diagram.js?v=skills-10-4-2';
import { buildSkillSearch } from './search.js';

const { branches, skills } = inventory;
const byBranch = new Map(branches.map(branch => [branch.id, skills.filter(skill => skill.branch === branch.id)]));
const branchById = new Map(branches.map(branch => [branch.id, branch]));
const skillById = new Map(skills.map(skill => [skill.id, skill]));
const projectById = new Map(projects.map(project => [project.id, project]));

const arrows = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
const format = (template, found, total) => template.replace('{found}', found).replace('{total}', total);

function mount(root, locale) {
  const text = labels[locale];
  const app = root.querySelector('[data-skill-app]');
  const map = root.querySelector('[data-skill-map]');
  const form = root.querySelector('form');
  const query = form.elements.search;
  const filter = form.elements.level;
  const branchInput = form.elements.branch;
  const searchArea = root.querySelector('[data-query-results]');
  const searchList = root.querySelector('[data-search-results]');
  const empty = root.querySelector('[data-skill-empty]');
  const count = root.querySelector('[data-skill-count]');
  const branchBar = root.querySelector('[data-branch-bar]');
  const branchTitle = branchBar.querySelector('[data-branch-title]');
  const branchCount = branchBar.querySelector('[data-branch-count]');
  const dialog = root.querySelector('dialog');
  const detail = dialog.querySelector('[data-skill-detail]');
  const zoomIn = root.querySelector('[data-action=in]');
  const zoomOut = root.querySelector('[data-action=out]');
  const zoomLabel = root.querySelector('output');
  const probe = root.querySelector('[data-type-probe]');
  const world = element('div', 'adv-world');
  const search = buildSkillSearch(skills, branches, locale);
  map.append(world);

  let branch;
  let selected;
  let detailOpener;
  let area, layout, view, buttons, metricKey;
  let active = new Set();
  let focusId;
  let drag;
  let suppressClick = false;

  function applyView(next) {
    view = next;
    world.style.transform = `translate(${view.x}px, ${view.y}px) scale(${view.scale})`;
    const zoom = Math.round(view.scale / fitView(area, layout).scale * 100);
    map.dataset.zoom = zoom;
    zoomLabel.value = zoom + '%';
    zoomIn.disabled = zoom >= 400;
    zoomOut.disabled = zoom <= 100;
  }

  function setTab(id, focus = false) {
    buttons.get(focusId)?.setAttribute('tabindex', '-1');
    focusId = id;
    const node = buttons.get(id);
    if (!node) return;
    node.tabIndex = 0;
    if (focus) {
      const { x, y } = layout.nodes.find(item => item.id === id);
      applyView(revealPoint(view, [x, y], area, layout));
      node.focus({ preventScroll: true });
    }
  }

  function refreshGraph(matches) {
    const hits = new Set(matches.map(skill => skill.id));
    active = new Set();
    for (const [id, node] of buttons) {
      if (branch) {
        const match = hits.has(id);
        node.toggleAttribute('data-muted', !match);
        if (match) active.add(id);
        if (!match) node.setAttribute('aria-disabled', 'true');
        else node.removeAttribute('aria-disabled');
        node.setAttribute('aria-pressed', String(id === selected));
      } else {
        const available = byBranch.get(id);
        const total = available.length;
        const found = available.filter(skill => hits.has(skill.id)).length;
        node.querySelector('.adv-node-count').textContent = found === total ? String(total) : found + ' / ' + total;
        node.toggleAttribute('data-muted', found === 0);
        active.add(id);
      }
    }
    setTab(active.has(focusId) ? focusId : active.values().next().value);
    const global = format(text.results, matches.length, skills.length);
    const branchMatches = branch ? matches.filter(skill => skill.branch === branch.id).length : 0;
    const local = branch ? format(text.branchResults, branchMatches, byBranch.get(branch.id).length) : '';
    const message = branch && branchMatches === 0 ? global + ' · ' + text.noBranch : global;
    if (count.textContent !== message) count.textContent = message;
    count.hidden = !filter.value && !query.value.trim();
    branchTitle.textContent = branch?.title[locale] ?? '';
    branchCount.textContent = local;
    branchBar.hidden = !branch;
  }

  function refresh({ results = true } = {}) {
    const matches = search(query.value, filter.value);
    if (selected && !matches.some(skill => skill.id === selected)) selected = undefined;
    refreshGraph(matches);
    if (!results) return;
    const searching = query.value.trim().length > 0;
    form.querySelector('[data-action=clear]').disabled = !searching;
    searchArea.hidden = !searching && matches.length > 0;
    empty.hidden = matches.length > 0;
    const items = document.createDocumentFragment();
    for (const skill of searching ? matches : []) {
      const item = element('li');
      const button = element('button', 'adv-search-result', skill.name[locale]);
      button.type = 'button';
      button.dataset.result = skill.id;
      button.append(element('small', '', branchById.get(skill.branch).title[locale] + ' · ' + text.levels[skill.level]));
      item.append(button);
      items.append(item);
    }
    searchList.replaceChildren(items);
  }

  function arrange(force = false) {
    const width = map.clientWidth;
    const unit = Math.max(.8, probe.getBoundingClientRect().width / 16);
    const key = width + ':' + unit;
    if (!width || (!force && key === metricKey)) return;
    metricKey = key;
    const previousFocus = document.activeElement?.dataset;
    layout = branch ? branchLayout(width, unit, branch, byBranch.get(branch.id)) : overviewLayout(width, unit, branches);
    map.style.height = Math.ceil(layout.height) + 'px';
    area = { width: map.clientWidth, height: map.clientHeight };
    buttons = drawNetwork(world, layout, branch, branch ? skillById : branchById, text, locale, levels);
    applyView(fitView(area, layout));
    refresh({ results: false });
    if (previousFocus?.skillRoot && previousFocus.skillRoot === branch?.id) {
      map.querySelector('[data-skill-root]').focus({ preventScroll: true });
    } else if (active.has(previousFocus?.node)) {
      setTab(previousFocus.node, true);
    }
  }

  function chooseBranch(id, moveFocus) {
    const old = branch?.id;
    branch = branchById.get(id);
    if (old === branch?.id) return;
    selected = undefined;
    branchInput.value = branch?.id ?? '';
    arrange(true);
    if (moveFocus) {
      const next = branch ? focusId : old;
      if (next) setTab(next, true);
      else map.focus({ preventScroll: true });
    }
  }

  function returnToOverview() {
    if (dialog.open) dialog.close();
    chooseBranch('', true);
    const margin = parseFloat(getComputedStyle(map).scrollMarginTop);
    const overview = map.querySelector('.adv-origin').getBoundingClientRect();
    if (overview.top < margin || overview.bottom > innerHeight) {
      map.scrollIntoView({ block: 'start', behavior: 'instant' });
    }
    const focused = document.activeElement;
    if (map.contains(focused)) {
      const rect = focused.getBoundingClientRect();
      if (rect.bottom <= margin || rect.top >= innerHeight) map.focus({ preventScroll: true });
    }
  }

  function showSkill(id, opener) {
    const skill = skillById.get(id);
    if (!skill || !search(query.value, filter.value).some(match => match.id === id)) return;
    chooseBranch(skill.branch, false);
    selected = id;
    detailOpener = opener;
    refresh({ results: false });
    setTab(id);
    if (opener.hasAttribute('data-result')) {
      const { x, y } = layout.nodes.find(node => node.id === id);
      applyView(revealPoint(view, [x, y], area, layout));
    }

    const heading = element('h4', '', skill.name[locale]);
    heading.id = 'skill-detail-name';
    const level = element('span', 'adv-detail-level', levels[skill.level] + ' ' + text.levels[skill.level]);
    level.dataset.level = skill.level;
    const meta = element('p', 'adv-dialog-meta');
    meta.append(element('span', '', branch.title[locale]), level);
    detail.replaceChildren(heading, meta, element('p', 'adv-description', skill.description[locale]));
    if (skill.links.length) {
      const list = element('ul', 'adv-relations');
      for (const { project, type } of skill.links) {
        const entry = projectById.get(project);
        const link = element('a', '', entry.name);
        link.href = '#project-' + project;
        const row = element('li');
        row.dataset.relation = type;
        row.append(link, element('span', '', text.relation[type]));
        if (entry.status === 'planned') row.append(element('small', '', text.projectPlanned));
        list.append(row);
      }
      detail.append(element('h5', '', text.related), list);
    }
    dialog.showModal();
  }

  function zoom(direction) {
    applyView(zoomView(view, direction, { x: area.width / 2, y: area.height / 2 }, area, layout));
  }

  form.addEventListener('submit', event => event.preventDefault());
  form.addEventListener('input', event => { if (event.target === query) refresh(); });
  form.addEventListener('change', event => {
    if (event.target === branchInput) chooseBranch(branchInput.value, false);
    if (event.target === filter) refresh();
  });
  form.addEventListener('reset', event => {
    event.preventDefault();
    query.value = '';
    filter.value = '';
    branchInput.value = '';
    selected = undefined;
    chooseBranch('', false);
    applyView(fitView(area, layout));
    refresh();
  });

  app.addEventListener('click', event => {
    const action = event.target.closest('[data-action]')?.dataset.action;
    if (action === 'clear') {
      query.value = '';
      refresh();
      query.focus();
    } else if (action === 'fit') {
      applyView(fitView(area, layout));
    } else if (action === 'in' || action === 'out') {
      zoom(action === 'in' ? 1 : -1);
    }
  });
  searchList.addEventListener('click', event => {
    const result = event.target.closest('button[data-result]');
    if (result) showSkill(result.dataset.result, result);
  });

  map.addEventListener('click', event => {
    const afterDrag = suppressClick && event.detail > 0;
    suppressClick = false;
    if (afterDrag) return;
    const button = event.target.closest('button[data-skill-root], button[data-node]');
    if (!button) return;
    if (button.dataset.skillRoot) returnToOverview();
    else if (button.dataset.branch) chooseBranch(button.dataset.branch, true);
    else showSkill(button.dataset.skill, button);
  });

  map.addEventListener('keydown', event => {
    const direction = arrows[event.key];
    const node = event.target.closest('[data-node]');
    if (direction && node) {
      const next = nearestNode(layout.nodes, node.dataset.node, direction, active);
      if (next) setTab(next, true);
    } else if (direction && event.target === map) {
      applyView(panView(view, { x: -44 * direction[0], y: -44 * direction[1] }, area, layout));
    } else if (event.key === '+' || event.key === '=') {
      zoom(1);
    } else if (event.key === '-') {
      zoom(-1);
    } else if (event.key === 'Home') {
      applyView(fitView(area, layout));
    } else return;
    event.preventDefault();
  });

  map.addEventListener('focusin', event => {
    if (selected || !event.target.matches(':focus-visible')) return;
    if (event.target.dataset.skillRoot) {
      const { x, y } = layout.hub;
      applyView(revealPoint(view, [x + event.target.offsetWidth / 2, y + event.target.offsetHeight / 2], area, layout));
    } else if (event.target.dataset.node) {
      const { x, y } = layout.nodes.find(node => node.id === event.target.dataset.node);
      applyView(revealPoint(view, [x, y], area, layout));
    }
  });

  map.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    suppressClick = false;
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, view, moved: false, touch: event.pointerType === 'touch' };
  });
  map.addEventListener('pointermove', event => {
    if (drag?.id !== event.pointerId) return;
    const delta = { x: event.clientX - drag.x, y: event.clientY - drag.y };
    if (!drag.moved) {
      if (Math.hypot(delta.x, delta.y) < 8) return;
      // A vertical-first touch gesture belongs to normal page scrolling.
      if (drag.touch && Math.abs(delta.y) >= Math.abs(delta.x)) {
        drag = undefined;
        suppressClick = true;
        return;
      }
      drag.moved = true;
      map.setPointerCapture(event.pointerId);
      map.toggleAttribute('data-dragging', true);
    }
    applyView(panView(drag.view, delta, area, layout));
  });
  function endDrag(event) {
    if (drag?.id !== event.pointerId) return;
    suppressClick = drag.moved;
    drag = undefined;
    map.removeAttribute('data-dragging');
  }
  for (const event of ['pointerup', 'pointercancel', 'lostpointercapture', 'pointerleave']) {
    map.addEventListener(event, endDrag);
  }
  map.addEventListener('wheel', event => {
    if (!event.altKey || event.ctrlKey || !event.deltaY) return;
    event.preventDefault();
    const rect = map.getBoundingClientRect();
    applyView(zoomView(view, event.deltaY < 0 ? 1 : -1,
      { x: event.clientX - rect.left, y: event.clientY - rect.top }, area, layout));
  }, { passive: false });

  dialog.addEventListener('click', event => {
    if (event.target.closest('a[href^="#project-"]')) detailOpener = undefined;
    if (event.target.closest('[data-skill-close], a[href^="#project-"]')) dialog.close();
  });
  dialog.addEventListener('close', () => {
    if (dialog.open) return;
    if (detailOpener?.isConnected) detailOpener.focus({ preventScroll: true });
    detailOpener = undefined;
    selected = undefined;
    refresh({ results: false });
  });

  app.hidden = false;
  arrange(true);
  refresh();
  const observer = new ResizeObserver(() => arrange());
  observer.observe(map);
  observer.observe(probe);
}

for (const root of document.querySelectorAll('[data-skill-tree]')) mount(root, document.documentElement.lang);
