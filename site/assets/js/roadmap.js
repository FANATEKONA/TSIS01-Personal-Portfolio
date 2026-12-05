function mountRoadmap(root) {
  const track = root.querySelector('[data-roadmap-track]');
  const panels = [...root.querySelectorAll('[data-stage]')];
  const current = panels.findIndex(panel => panel.dataset.stageStatus === 'current');
  if (!track || current < 0) return;
  const wide = matchMedia('(min-width: 52rem)');
  let active = current;

  const tabs = panels.map(panel => {
    const item = document.createElement('li');
    item.setAttribute('role', 'presentation');
    const tab = document.createElement('button');
    tab.type = 'button';
    tab.id = 'roadmap-tab-' + panel.dataset.stage;
    tab.dataset.stageStatus = panel.dataset.stageStatus;
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', panel.id);

    const labels = [
      ['roadmap-tab-period', panel.querySelector('[data-stage-period]').textContent],
      ['roadmap-tab-title', panel.querySelector('h3').textContent],
      ['roadmap-tab-status', panel.querySelector('[data-stage-label]').textContent],
    ];
    if (panel.dataset.stageStatus === 'current') {
      tab.setAttribute('aria-current', 'step');
      labels.push(['roadmap-here', root.dataset.currentLabel]);
    }
    for (const [className, label] of labels) {
      const span = document.createElement('span');
      span.className = className;
      span.textContent = label;
      tab.append(span);
    }

    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', tab.id);
    panel.tabIndex = 0;
    item.append(tab);
    track.append(item);
    return tab;
  });

  function select(index, focus = false) {
    active = index;
    tabs.forEach((tab, position) => {
      const selected = position === index;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      panels[position].hidden = !selected;
    });
    if (focus) tabs[index].focus();
  }

  function updateOrientation() {
    track.setAttribute('aria-orientation', wide.matches ? 'horizontal' : 'vertical');
  }
  track.setAttribute('role', 'tablist');
  track.setAttribute('aria-describedby', 'roadmap-keys');
  updateOrientation();
  wide.addEventListener('change', updateOrientation);

  track.addEventListener('click', event => {
    const index = tabs.indexOf(event.target.closest('[role=tab]'));
    if (index >= 0) select(index);
  });
  track.addEventListener('keydown', event => {
    if (!tabs.includes(event.target) || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const previous = wide.matches ? 'ArrowLeft' : 'ArrowUp';
    const next = wide.matches ? 'ArrowRight' : 'ArrowDown';
    const positions = { [previous]: active - 1, [next]: active + 1, Home: 0, End: tabs.length - 1 };
    if (!Object.hasOwn(positions, event.key)) return;
    event.preventDefault();
    select((positions[event.key] + tabs.length) % tabs.length, true);
  });
  select(current);
  root.dataset.roadmapEnhanced = '';
  track.hidden = false;
}

for (const root of document.querySelectorAll('[data-roadmap]')) mountRoadmap(root);
