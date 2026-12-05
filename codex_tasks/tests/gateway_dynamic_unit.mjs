import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import test from 'node:test';
import { searchPath } from '../../site/assets/js/gateway/pathfinding.js';
import { generateMap, nextSeed } from '../../site/assets/js/gateway/maps.js';
import { blockTarget, createSimulation, fromMap, placeObstacle, stepSimulation, toggleObstacle, vehicle }
  from '../../site/assets/js/gateway/simulation.js';

function reference(board, start, goal) {
  const area = board.width * board.height;
  if (![start, goal].every(id => Number.isInteger(id) && id >= 0 && id < area && !board.blocked.has(id))) return null;
  const distances = new Int16Array(area).fill(-1);
  const queue = [start];
  distances[start] = 0;
  for (let index = 0; index < queue.length; index++) {
    const source = queue[index];
    if (source === goal) return distances[source];
    const x = source % board.width;
    const y = Math.floor(source / board.width);
    for (const [tx, ty] of [[x, y + 1], [x, y - 1], [x + 1, y], [x - 1, y]]) {
      if (tx < 0 || ty < 0 || tx >= board.width || ty >= board.height) continue;
      const target = ty * board.width + tx;
      if (distances[target] !== -1 || board.blocked.has(target)) continue;
      distances[target] = distances[source] + 1;
      queue.push(target);
    }
  }
  return null;
}

function checkPath(board, start, goal) {
  const result = searchPath(board, start, goal);
  assert.equal(result.cost, reference(board, start, goal));
  assert(Number.isInteger(result.explored) && result.explored >= 0 && result.explored <= board.width * board.height);
  if (!result.route) assert.equal(result.cost, null);
  else {
    assert.equal(result.route[0], start);
    assert.equal(result.route.at(-1), goal);
    assert.equal(result.route.length - 1, result.cost);
    assert.equal(new Set(result.route).size, result.route.length);
    assert(result.route.every(id => id >= 0 && id < board.width * board.height && !board.blocked.has(id)));
    for (let i = 1; i < result.route.length; i++) {
      const a = result.route[i - 1], b = result.route[i];
      const horizontal = Math.abs(a % board.width - b % board.width);
      const vertical = Math.abs(Math.floor(a / board.width) - Math.floor(b / board.width));
      assert.equal(horizontal + vertical, 1);
    }
  }
  return result;
}

function mixture(seed) {
  let state = seed | 0;
  return max => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return (state >>> 0) % max;
  };
}

test('A* equals independent BFS on arbitrary seeded maps and generated start maps', () => {
  const samples = [];
  const failures = [];
  for (let i = 0; i < 192; i++) {
    const seed = nextSeed(i + 0x8b7500);
    const draw = mixture(seed);
    const width = 3 + draw(18), height = 3 + draw(13), area = width * height;
    const start = draw(area), goal = draw(area);
    const density = [0, 12, 25, 39, 55, 68][i % 6];
    const blocked = new Set();
    for (let id = 0; id < area; id++) if (id !== start && id !== goal && draw(100) < density) blocked.add(id);
    try {
      const found = checkPath({ width, height, blocked }, start, goal);
      samples.push({ kind: 'arbitrary', seed, width, height, density, start, goal, cost: found.cost, explored: found.explored });
    } catch (error) { failures.push({ kind: 'arbitrary', seed, message: error.message }); }
  }
  const distinct = new Set();
  let seed = 15109217;
  for (let i = 0; i < 128; i++) {
    seed = nextSeed(seed);
    try {
      const map = generateMap(seed);
      assert.deepEqual(map, generateMap(seed));
      const actual = checkPath(map, map.start, map.goal);
      assert(actual.route && !map.blocked.has(map.start) && !map.blocked.has(map.goal));
      distinct.add([...map.blocked].join(','));
      samples.push({ kind: 'generator', seed, start: map.start, goal: map.goal, cost: actual.cost, explored: actual.explored });
    } catch (error) { failures.push({ kind: 'generator', seed, message: error.message }); }
  }
  if (process.env.TSIS_BFS_RESULTS) writeFileSync(process.env.TSIS_BFS_RESULTS,
    JSON.stringify({ total: samples.length + failures.length, samples, failures }, null, 2) + '\n');
  assert.deepEqual(failures, []);
  assert.equal(samples.length, 320);
  assert.equal(distinct.size, 128);
  assert(samples.some(sample => sample.cost === null));
});

test('Empty, dense, narrow, blocked endpoints, multiple optima and bounded fallback', () => {
  const empty = { width: 3, height: 3, blocked: new Set() };
  assert.equal(checkPath(empty, 0, 8).cost, 4);
  assert.equal(checkPath(empty, 8, 8).explored, 1);
  assert.equal(checkPath(empty, -1, 5).explored, 0);
  assert.equal(checkPath(empty, 0, 9).cost, null);
  assert.equal(checkPath({ ...empty, blocked: new Set([1, 2, 3, 4, 5, 7]) }, 0, 8).cost, null);
  assert.equal(checkPath({ ...empty, blocked: new Set([0]) }, 0, 8).explored, 0);
  assert.equal(checkPath({ ...empty, blocked: new Set([1, 2, 4, 5]) }, 0, 8).cost, 4);
  const fallback = generateMap(72811, 0);
  assert.equal(fallback.blocked.size, 0);
  assert(checkPath(fallback, fallback.start, fallback.goal).route);
});

test('In-flight replan starts at the committed cell and keeps both occupied cells safe', () => {
  const state = fromMap({ width: 5, height: 3, start: 5, goal: 9, seed: 7, blocked: new Set() });
  stepSimulation(state, 100);
  assert.equal(state.route[1], 6);
  assert.equal(blockTarget(state), 7);
  const pose = vehicle(state);
  assert(!toggleObstacle(state, 5));
  assert(!toggleObstacle(state, 6));
  assert(!toggleObstacle(state, 9));
  assert(!toggleObstacle(state, 15));
  assert(placeObstacle(state, 7));
  assert.equal(state.lastSearch.route[0], 6);
  assert.equal(state.lastSearch.cost, reference(state, 6, state.goal));
  assert.deepEqual(vehicle(state), pose);
  assert(toggleObstacle(state, 7));
  assert.equal(state.recalculations, 2);
  assert.equal(state.lastSearch.cost, 3);
});

test('No path finishes the reserved edge, remains stopped, and recovers on removal', () => {
  const state = fromMap({ width: 4, height: 1, start: 0, goal: 3, seed: 9, blocked: new Set() });
  stepSimulation(state, 150);
  assert(placeObstacle(state, 2));
  assert.equal(state.status, 'stopping');
  assert.equal(state.lastSearch.cost, null);
  stepSimulation(state, 190);
  assert.equal(state.current, 1);
  assert.equal(state.status, 'unreachable');
  const parked = vehicle(state);
  assert.equal(stepSimulation(state, 30000), state);
  assert.deepEqual(vehicle(state), parked);
  assert(toggleObstacle(state, 2));
  assert.equal(state.status, 'rerouted');
  assert.equal(state.lastSearch.cost, 2);
  assert.equal(state.recalculations, 2);
});

test('Continuous vehicle footprint is collision-free through a seeded run and automatic map change', () => {
  let state = createSimulation(0, 43955);
  const original = state.seed;
  let arrived = false;
  for (let step = 0; step < 750 && state.cycle === 0; step++) {
    const pose = vehicle(state);
    const horizontal = Math.abs(Math.cos(pose.heading)) > .5;
    const hx = horizontal ? .38 : .24;
    const hy = horizontal ? .24 : .38;
    for (const obstacle of state.blocked) {
      const x = obstacle % state.width, y = Math.floor(obstacle / state.width);
      assert(!(pose.x + .5 + hx > x && pose.x + .5 - hx < x + 1 &&
               pose.y + .5 + hy > y && pose.y + .5 - hy < y + 1));
    }
    if (state.status === 'arrived') arrived = true;
    state = stepSimulation(state, 25);
  }
  assert(arrived && state.cycle === 1 && state.seed !== original);
  assert.equal(state.recalculations, 0);
});
