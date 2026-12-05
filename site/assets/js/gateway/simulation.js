import { point, searchPath } from './pathfinding.js';
import { generateMap, nextSeed } from './maps.js';

const interval = 340;
const arrivalDelay = 1700;
const defaultSeed = 0x27a91;

export function fromMap(map, cycle = 0) {
  const { start, goal, width, height, seed } = map;
  const blocked = new Set(map.blocked);
  const initial = searchPath({ width, height, blocked }, start, goal);
  return {
    width, height, seed, blocked, start, current: start, goal, cycle,
    moves: 0, elapsed: 0, pause: 0, detour: null, autoAttempted: false,
    turns: [], status: start === goal ? 'arrived' : initial.route ? 'tracking' : 'unreachable',
    route: initial.route?.slice() ?? [], lastSearch: initial, recalculations: 0, stopAfterEdge: false,
  };
}

export function createSimulation(cycle = 0, seed = defaultSeed) {
  return fromMap(generateMap(seed), cycle);
}

export function canEdit(state, id) {
  return Number.isInteger(id) && id >= 0 && id < state.width * state.height
    && id !== state.current && id !== state.goal && !(state.elapsed > 0 && id === state.route[1]);
}

function applyPlan(state, report, onEdge) {
  const committed = onEdge ? state.route[1] : state.current;
  state.lastSearch = report;
  state.recalculations++;
  state.stopAfterEdge = !report.route && onEdge;
  state.route = onEdge ? [state.current, ...(report.route ?? [committed])] : (report.route?.slice() ?? []);
  state.status = state.current === state.goal ? 'arrived'
    : report.route ? 'rerouted' : onEdge ? 'stopping' : 'unreachable';
}

function replan(state) {
  const onEdge = state.elapsed > 0;
  applyPlan(state, searchPath(state, onEdge ? state.route[1] : state.current, state.goal), onEdge);
}

export function placeObstacle(state, id) {
  if (!canEdit(state, id) || state.blocked.has(id)) return false;
  state.blocked.add(id);
  if (state.route.includes(id)) {
    state.detour = id;
    replan(state);
  }
  return true;
}

export function toggleObstacle(state, id) {
  if (!canEdit(state, id)) return false;
  if (!state.blocked.delete(id)) return placeObstacle(state, id);
  if (state.detour === id) state.detour = null;
  replan(state);
  return true;
}

export function blockTarget(state) {
  const index = state.elapsed > 0 ? 2 : 1;
  const cell = state.route[index];
  return cell !== undefined && canEdit(state, cell) ? cell : null;
}

function automaticObstacle(state) {
  state.autoAttempted = true;
  const id = blockTarget(state);
  if (id === null) return;
  const blocked = new Set(state.blocked);
  blocked.add(id);
  const report = searchPath({ ...state, blocked }, state.current, state.goal);
  if (!report.route) return;
  state.blocked = blocked;
  state.detour = id;
  applyPlan(state, report, false);
}

export function stepSimulation(state, delta) {
  if (state.status === 'unreachable') return state;
  if (state.status === 'arrived') {
    state.pause += delta;
    return state.pause >= arrivalDelay ? createSimulation(state.cycle + 1, nextSeed(state.seed)) : state;
  }
  if (state.elapsed === 0 && state.moves >= 4 && !state.autoAttempted) automaticObstacle(state);
  if (state.route.length <= 1) return state;
  state.elapsed += delta;
  if (state.elapsed < interval) return state;

  const from = point(state.current, state.width);
  state.turns.push(state.current);
  state.route.shift();
  state.current = state.route[0];
  const to = point(state.current, state.width);
  state.heading = Math.atan2(to.y - from.y, to.x - from.x);
  state.elapsed = 0;
  state.moves++;
  if (state.current === state.goal) state.status = 'arrived';
  else if (state.stopAfterEdge) {
    state.route = [];
    state.stopAfterEdge = false;
    state.status = 'unreachable';
  }
  return state;
}

export function vehicle(state) {
  const from = point(state.current, state.width);
  const next = state.route[1];
  if (next === undefined) return { ...from, heading: state.heading ?? 0 };
  const to = point(next, state.width);
  const progress = Math.min(1, state.elapsed / interval);
  return { x: from.x + (to.x - from.x) * progress, y: from.y + (to.y - from.y) * progress,
    heading: Math.atan2(to.y - from.y, to.x - from.x) };
}
