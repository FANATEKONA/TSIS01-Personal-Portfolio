const factor = 1.3;
const maximum = 4;

export function fitView(area, world) {
  const scale = Math.min(area.width / world.width, area.height / world.height);
  return { scale, x: (area.width - world.width * scale) / 2, y: (area.height - world.height * scale) / 2 };
}

export function boundView(view, area, world) {
  const axis = (offset, available, extent) => {
    const slack = Math.min(available * .18, 100);
    return extent <= available ? (available - extent) / 2
      : Math.max(available - extent - slack, Math.min(slack, offset));
  };
  return { scale: view.scale, x: axis(view.x, area.width, world.width * view.scale),
    y: axis(view.y, area.height, world.height * view.scale) };
}

export function panView(view, delta, area, world) {
  return boundView({ scale: view.scale, x: view.x + delta.x, y: view.y + delta.y }, area, world);
}

export function zoomView(view, direction, anchor, area, world) {
  const minimum = fitView(area, world).scale;
  const scale = Math.max(minimum, Math.min(maximum * minimum, view.scale * factor ** direction));
  const relative = scale / view.scale;
  return boundView({ scale, x: anchor.x - (anchor.x - view.x) * relative,
    y: anchor.y - (anchor.y - view.y) * relative }, area, world);
}

export function revealPoint(view, [x, y], area, world) {
  const screenX = x * view.scale + view.x;
  const screenY = y * view.scale + view.y;
  const gutter = 40;
  if (screenX >= gutter && screenX <= area.width - gutter && screenY >= gutter && screenY <= area.height - gutter) {
    return view;
  }
  return boundView({ scale: view.scale, x: area.width / 2 - x * view.scale,
    y: area.height / 2 - y * view.scale }, area, world);
}
