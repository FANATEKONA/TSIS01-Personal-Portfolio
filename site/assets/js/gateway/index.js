import { blockTarget, canEdit, createSimulation, placeObstacle, stepSimulation, toggleObstacle } from './simulation.js';
import { cell, point } from './pathfinding.js';
import { nextSeed } from './maps.js';
import { draw, gridGeometry } from './draw.js';
import { messages } from './messages.js';

const root = document.querySelector('[data-gateway]');
const find = selector => root.querySelector(selector);
const canvas = find('canvas');
const ctx = canvas.getContext('2d');
const preferred = navigator.language?.split('-')[0];
const lang = Object.hasOwn(messages, preferred) ? preferred : 'en';
const text = messages[lang];

if (ctx && window.ResizeObserver && window.IntersectionObserver) {
  let simulation = createSimulation(0, crypto.getRandomValues(new Uint32Array(1))[0]);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let manualPause = false;
  let reducedOverride = false;
  let tabActive = true;
  let visible = false;
  let frame = null;
  let last = null;
  let cursor = null;
  const stage = find('.gateway-frame');
  const controls = find('.gateway-controls');
  const status = find('[data-route-status]');
  const pause = find('[data-pause]');
  const obstacle = find('[data-obstacle]');
  const random = find('[data-random]');
  const reset = find('[data-reset]');
  const feedback = find('#gateway-edit-status');
  const cost = find('[data-cost]');
  const explored = find('[data-explored]');
  const replans = find('[data-replans]');

  const put = (element, value) => {
    const string = String(value);
    if (element.textContent !== string) element.textContent = string;
  };
  for (const [key, selector] of Object.entries({
    caption: '[data-gateway-caption]', key: '[data-gateway-key]', help: '#gateway-edit-help',
    cost: '[data-cost-label]', explored: '[data-explored-label]', replans: '[data-replans-label]',
  })) {
    const label = find(selector);
    label.lang = lang;
    put(label, text[key]);
    if (text[key + 'Help']) label.title = text[key + 'Help'];
  }
  stage.lang = controls.lang = lang;
  put(obstacle, text.block);
  put(random, text.random);
  put(reset, text.reset);

  const wantsMotion = () => !manualPause && (!motion.matches || reducedOverride);
  const canRun = () => wantsMotion() && visible && tabActive && !document.hidden && simulation.status !== 'unreachable';
  function paint() { draw(ctx, simulation, canvas.width, canvas.height, cursor); }
  function resize() {
    const { width, height } = stage.getBoundingClientRect();
    const ratio = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(width * ratio));
    canvas.height = Math.max(1, Math.round(height * ratio));
    paint();
  }
  function reflect() {
    put(status, text[simulation.status]);
    put(cost, simulation.lastSearch.cost ?? '—');
    put(explored, simulation.lastSearch.explored);
    put(replans, simulation.recalculations);
    const disabled = blockTarget(simulation) === null;
    if (obstacle.disabled !== disabled) obstacle.disabled = disabled;
    const seed = String(simulation.seed);
    if (root.dataset.mapSeed !== seed) root.dataset.mapSeed = seed;
    if (status.dataset.state !== simulation.status) status.dataset.state = simulation.status;
  }
  function animate(time) {
    frame = null;
    if (!canRun()) return;
    if (last !== null) {
      const previous = simulation;
      simulation = stepSimulation(previous, Math.min(time - last, 50));
      if (simulation !== previous) {
        cursor = null;
        put(feedback, '');
      }
    }
    last = time;
    paint();
    sync();
  }
  function sync() {
    if (!canRun()) {
      if (frame !== null) cancelAnimationFrame(frame);
      frame = null;
      last = null;
    } else if (frame === null) frame = requestAnimationFrame(animate);
    put(pause, wantsMotion() ? text.pause : text.play);
    reflect();
  }

  function inspect(id) {
    cursor = id;
    const { x, y } = point(id, simulation.width);
    const condition = !canEdit(simulation, id) ? text.protected
      : simulation.blocked.has(id) ? text.occupied : text.clear;
    put(feedback, `${text.cell(x + 1, y + 1)} · ${condition}`);
    paint();
  }
  function edit(id) {
    toggleObstacle(simulation, id);
    inspect(id);
    sync();
  }
  function replaceMap(seed, message) {
    simulation = createSimulation(0, seed);
    cursor = null;
    last = null;
    put(feedback, message);
    paint();
    sync();
  }
  canvas.addEventListener('focus', () => { if (cursor === null) inspect(simulation.current); });
  canvas.addEventListener('click', event => {
    const rect = canvas.getBoundingClientRect();
    const { scale, originX, originY } = gridGeometry(rect.width, rect.height, simulation);
    const x = Math.floor((event.clientX - rect.left - originX) / scale);
    const y = Math.floor((event.clientY - rect.top - originY) / scale);
    if (x >= 0 && y >= 0 && x < simulation.width && y < simulation.height) {
      edit(cell(x, y, simulation.width));
    }
  });
  const keys = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  canvas.addEventListener('keydown', event => {
    const id = cursor ?? simulation.current;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      edit(id);
    } else if (Object.hasOwn(keys, event.key)) {
      event.preventDefault();
      const { x, y } = point(id, simulation.width);
      const [dx, dy] = keys[event.key];
      const nx = Math.max(0, Math.min(simulation.width - 1, x + dx));
      const ny = Math.max(0, Math.min(simulation.height - 1, y + dy));
      inspect(cell(nx, ny, simulation.width));
    }
  });
  pause.addEventListener('click', () => {
    manualPause = wantsMotion();
    reducedOverride = !manualPause && motion.matches;
    sync();
  });
  obstacle.addEventListener('click', () => {
    const target = blockTarget(simulation);
    if (target === null) return;
    placeObstacle(simulation, target);
    inspect(target);
    sync();
  });
  random.addEventListener('click', () => replaceMap(nextSeed(simulation.seed), text.randomized));
  reset.addEventListener('click', () => replaceMap(simulation.seed, text.resetMap));

  const resizeObserver = new ResizeObserver(resize);
  const intersectionObserver = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });
  resizeObserver.observe(stage);
  intersectionObserver.observe(stage);
  window.addEventListener('resize', resize);
  document.addEventListener('visibilitychange', sync);
  motion.addEventListener('change', () => { reducedOverride = false; sync(); });
  window.addEventListener('pagehide', event => {
    tabActive = false;
    sync();
    if (!event.persisted) {
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
    }
  });
  window.addEventListener('pageshow', () => { tabActive = true; sync(); });
  root.dataset.gatewayReady = '';
  controls.hidden = false;
  resize();
  sync();
}
