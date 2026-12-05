export function cell(x, y, width) { return y * width + x; }
export function point(index, width) { return { x: index % width, y: Math.floor(index / width) }; }

export function searchPath({ width, height, blocked }, start, goal) {
  const valid = id => Number.isInteger(id) && id >= 0 && id < width * height && !blocked.has(id);
  if (!valid(start) || !valid(goal)) return { route: null, cost: null, explored: 0 };
  const target = point(goal, width);
  const estimate = id => {
    const p = point(id, width);
    return Math.abs(p.x - target.x) + Math.abs(p.y - target.y);
  };
  const open = [{ id: start, cost: 0, h: estimate(start) }];
  const best = new Map([[start, 0]]);
  const parents = new Map();
  let explored = 0;
  while (open.length) {
    open.sort((a, b) => (b.cost + b.h) - (a.cost + a.h) || b.h - a.h);
    const { id, cost } = open.pop();
    if (cost !== best.get(id)) continue;
    explored++;
    if (id === goal) {
      const route = [goal];
      while (route.at(-1) !== start) route.push(parents.get(route.at(-1)));
      return { route: route.reverse(), cost, explored };
    }
    const { x, y } = point(id, width);
    const neighbours = [
      x > 0 ? id - 1 : -1, y + 1 < height ? id + width : -1,
      y > 0 ? id - width : -1, x + 1 < width ? id + 1 : -1,
    ];
    for (const next of neighbours) {
      if (!valid(next) || cost + 1 >= (best.get(next) ?? Infinity)) continue;
      best.set(next, cost + 1);
      parents.set(next, id);
      open.push({ id: next, cost: cost + 1, h: estimate(next) });
    }
  }
  return { route: null, cost: null, explored };
}

export function findPath(board, start, goal) { return searchPath(board, start, goal).route; }
