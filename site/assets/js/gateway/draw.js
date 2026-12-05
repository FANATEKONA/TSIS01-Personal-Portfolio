import { point } from './pathfinding.js';
import { vehicle } from './simulation.js';
const dashedLine = [.14, .11];
const solidLine = [];

export function gridGeometry(width, height, state) {
  const scale = Math.min(width / state.width, height / state.height);
  return { scale, originX: (width - state.width * scale) / 2, originY: (height - state.height * scale) / 2 };
}

export function draw(ctx, state, width, height, cursor = null) {
  const { scale, originX, originY } = gridGeometry(width, height, state);
  ctx.fillStyle = '#141716';
  ctx.fillRect(0, 0, width, height);
  ctx.save();
  ctx.translate(originX, originY);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#444c47';
  for (let y = 0; y <= state.height; y++) for (let x = 0; x <= state.width; x++) {
    ctx.fillRect(x - .016, y - .016, .032, .032);
  }
  for (const id of state.blocked) {
    const { x, y } = point(id, state.width);
    ctx.fillStyle = id === state.detour ? '#766850' : '#343b38';
    ctx.fillRect(x + .09, y + .09, .82, .82);
    ctx.strokeStyle = id === state.detour ? '#e8c48b' : '#87928b';
    ctx.lineWidth = .035;
    ctx.strokeRect(x + .12, y + .12, .76, .76);
    ctx.beginPath();
    ctx.moveTo(x + .25, y + .75);
    ctx.lineTo(x + .75, y + .25);
    ctx.stroke();
  }
  function trail(path, color, dashed) {
    if (!path.length) return;
    ctx.strokeStyle = color;
    ctx.lineWidth = dashed ? .055 : .07;
    ctx.setLineDash(dashed ? dashedLine : solidLine);
    ctx.beginPath();
    for (const id of path) {
      const { x, y } = point(id, state.width);
      if (id === path[0]) ctx.moveTo(x + .5, y + .5);
      else ctx.lineTo(x + .5, y + .5);
    }
    if (!dashed) {
      const current = point(state.current, state.width);
      ctx.lineTo(current.x + .5, current.y + .5);
    }
    ctx.stroke();
    ctx.setLineDash(solidLine);
  }
  trail(state.turns, '#6b7770', false);
  trail(state.route, '#a9d8b8', true);
  const goal = point(state.goal, state.width);
  ctx.strokeStyle = '#c5e8d0';
  ctx.lineWidth = .07;
  ctx.strokeRect(goal.x + .18, goal.y + .18, .64, .64);
  ctx.fillStyle = '#c5e8d0';
  ctx.fillRect(goal.x + .4, goal.y + .4, .2, .2);
  if (cursor !== null) {
    const { x, y } = point(cursor, state.width);
    ctx.strokeStyle = '#f3e6a6';
    ctx.lineWidth = .07;
    ctx.strokeRect(x + .06, y + .06, .88, .88);
  }

  const pose = vehicle(state);
  ctx.translate(pose.x + .5, pose.y + .5);
  ctx.rotate(pose.heading);
  ctx.fillStyle = '#dfebe3';
  ctx.beginPath();
  ctx.roundRect(-.38, -.24, .76, .48, [.09, .19, .19, .09]);
  ctx.fill();
  ctx.fillStyle = '#40554a';
  ctx.fillRect(.03, -.158, .17, .316);
  ctx.fillRect(-.22, -.15, .12, .3);
  ctx.fillStyle = '#779681';
  ctx.fillRect(-.09, -.15, .11, .3);
  ctx.fillStyle = '#fff7e7';
  ctx.fillRect(.29, -.17, .045, .08);
  ctx.fillRect(.29, .09, .045, .08);
  ctx.restore();
}
