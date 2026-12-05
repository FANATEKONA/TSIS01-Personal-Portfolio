import { cell, searchPath } from './pathfinding.js';

const width = 18;
const height = 13;
const attempts = 12;

export function nextSeed(seed) {
  return (Math.imul(seed, 1664525) + 1013904223) >>> 0;
}

export function generateMap(seed, limit = attempts) {
  let bits = seed >>> 0;
  const draw = max => {
    bits = nextSeed(bits);
    return Math.floor((bits / 4294967296) * max);
  };
  const start = cell(draw(3), 1 + draw(height - 2), width);
  const goal = cell(width - 3 + draw(3), 1 + draw(height - 2), width);
  const map = { width, height, seed: seed >>> 0, start, goal, blocked: new Set() };
  for (let attempt = 0; attempt < Math.min(attempts, limit); attempt++) {
    map.blocked.clear();
    for (let id = 0; id < width * height; id++) {
      if (id !== start && id !== goal && draw(100) < 19) map.blocked.add(id);
    }
    if (searchPath(map, start, goal).route) return map;
  }
  map.blocked.clear();
  return map;
}
