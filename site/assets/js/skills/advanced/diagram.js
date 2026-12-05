const svgNS = 'http://www.w3.org/2000/svg';
const icons = {
  languages: 'm8 5-5 7 5 7m8-14 5 7-5 7m-3-16-2 18',
  engineering: 'M5 5h5v5H5zm9 9h5v5h-5zm-9-4v6a2 2 0 0 0 2 2h7m-4-11h6a2 2 0 0 1 2 2v5',
  web: 'M3 4h18v13H3zm0 4h18M5 20h14m-7-3v3',
  math: 'M18 5H6l7 7-7 7h12M17 3v4m0 10v4',
  ml: 'm3 17 5-7 5 4 7-8M3 20h18M4 4v16',
  deep: 'M5 5h2v2H5zm12 0h2v2h-2zM5 17h2v2H5zm12 0h2v2h-2zM6 7l6 5 6-5m-12 10 6-5 6 5m-6-7v4',
  tools: 'M4 4h16v6H4zm0 10h16v6H4zm3-7h2m-2 10h2m6-10h2m-2 10h2',
  autonomy: 'M4 18h6l3-11h7M4 15v6m-3-3h6m13-14v6m-3-3h6',
  root: 'M12 3 21 8v8l-9 5-9-5V8zm0 0v18M3 8l9 5 9-5',
};

function shape(tag, attrs) {
  const node = document.createElementNS(svgNS, tag);
  for (const [name, value] of Object.entries(attrs)) node.setAttribute(name, value);
  return node;
}

export function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function icon(name) {
  const image = shape('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true' });
  image.append(shape('path', { d: icons[name] }));
  return image;
}

function place(node, { x, y, width }) {
  node.style.left = x + 'px';
  node.style.top = y + 'px';
  node.style.width = width + 'px';
}

export function drawNetwork(world, layout, branch, metadata, text, locale, marks) {
  world.style.width = layout.width + 'px';
  world.style.height = layout.height + 'px';
  const paths = shape('svg', { class: 'adv-wires', width: layout.width, height: layout.height, 'aria-hidden': 'true' });
  for (const path of layout.wires) paths.append(shape('path', { d: path }));
  const hub = element('div', branch ? 'adv-focus-hub' : 'adv-origin');
  place(hub, layout.hub);
  const token = element(branch ? 'button' : 'span', 'adv-node-circle');
  token.append(icon(branch?.id ?? 'root'));
  if (branch) {
    token.type = 'button';
    token.dataset.skillRoot = branch.id;
    token.title = text.returnToOverview;
    token.setAttribute('aria-label', text.returnToOverview);
    token.setAttribute('aria-controls', 'adv-skill-map');
    hub.append(token);
  } else {
    hub.append(token, element('span', 'adv-origin-from', text.rootA),
      element('span', 'adv-origin-arrow', '↓'), element('strong', '', text.rootB));
    hub.setAttribute('role', 'group');
    hub.setAttribute('aria-label', text.theme);
  }

  const fragment = document.createDocumentFragment();
  fragment.append(paths, hub);
  for (const heading of layout.headings) {
    const row = element('p', 'adv-group-heading', branch.groups.find(group => group.id === heading.id).title[locale]);
    place(row, heading);
    fragment.append(row);
  }

  const buttons = new Map();
  for (const node of layout.nodes) {
    const item = metadata.get(node.id);
    const button = element('button', 'adv-node adv-' + node.kind);
    button.type = 'button';
    button.dataset.node = node.id;
    button.tabIndex = -1;
    place(button, node);

    const circle = element('span', 'adv-node-circle');
    circle.setAttribute('aria-hidden', 'true');
    if (node.kind === 'skill') {
      button.dataset.skill = node.id;
      button.dataset.level = item.level;
      button.setAttribute('aria-haspopup', 'dialog');
      button.setAttribute('aria-label', item.name[locale] + ', ' + text.levels[item.level]);
      circle.append(element('span', 'adv-node-mark', item.mark), element('span', 'adv-node-glyph', marks[item.level]));
      button.append(circle, element('span', 'adv-node-name', item.name[locale]));
    } else {
      button.dataset.branch = node.id;
      button.toggleAttribute('data-direction', item.direction);
      circle.append(icon(node.id));
      button.append(circle, element('span', 'adv-node-name', item.title[locale]), element('span', 'adv-node-count'));
    }
    buttons.set(node.id, button);
    fragment.append(button);
  }
  world.replaceChildren(fragment);
  return buttons;
}
