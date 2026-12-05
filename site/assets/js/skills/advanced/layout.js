// Graph geometry stays independent of proficiency, search and selected skill.
export function overviewLayout(width, unit, branches) {
  const nodes = [];
  const wires = [];
  const wide = width >= 730 * unit;
  const columns = wide ? 4 : width >= 248 * unit ? 2 : 1;
  const cell = width / columns;
  const hub = { x: width / 2, y: (wide ? 215 : 47) * unit, width: Math.min(width - 16, 245 * unit) };

  branches.forEach((branch, index) => {
    const row = Math.floor(index / columns);
    const x = cell * (index % columns + .5);
    const y = (wide ? 60 + row * 290 : 172 + row * 132) * unit;
    nodes.push({ kind: 'branch', id: branch.id, x, y, width: cell - 12 });
    if (wide) {
      const bend = (hub.y + y) / 2;
      wires.push(`M${hub.x} ${hub.y} C${hub.x} ${bend} ${x} ${bend} ${x} ${y}`);
    } else {
      const trunk = columns === 2 ? hub.x : 13;
      wires.push(`M${hub.x} ${hub.y} H${trunk} V${y} H${x}`);
    }
  });
  const height = (wide ? 460 : 172 + (Math.ceil(branches.length / columns) - 1) * 132 + 112) * unit;
  return { width, height, hub, nodes, wires, headings: [] };
}

export function branchLayout(width, unit, branch, skills) {
  const nodes = [];
  const wires = [];
  const headings = [];
  const rail = Math.min(20 * unit, width * .066);
  const left = Math.min(44 * unit, width * .2);
  const usable = Math.max(1, width - left - 8);
  const capacity = Math.max(1, Math.floor(usable / (112 * unit)));
  let y = 94 * unit;
  const relativeWidth = width / unit;
  const rowHeight = (relativeWidth >= 700 ? 91 : relativeWidth < 182 ? 165 : relativeWidth < 410 ? 123 : 106) * unit;

  for (const group of branch.groups) {
    const members = skills.filter(skill => skill.group === group.id);
    if (members.length === 0) continue;
    headings.push({ id: group.id, x: left, y, width: usable });
    wires.push(`M${rail} ${y + 10 * unit} H${left - 8 * unit}`);
    y += 56 * unit;

    const columns = Math.min(members.length, capacity);
    const cell = usable / columns;
    members.forEach((skill, index) => {
      const column = index % columns;
      const x = left + (column + .5) * cell;
      const nodeY = y + Math.floor(index / columns) * rowHeight;
      const bus = nodeY - 31 * unit;
      if (column === 0) wires.push(`M${rail} ${bus} H${x + Math.min(columns - 1, members.length - index - 1) * cell}`);
      wires.push(`M${x} ${bus} V${nodeY}`);
      nodes.push({ kind: 'skill', id: skill.id, x, y: nodeY, width: cell - 8 });
    });
    y += Math.ceil(members.length / columns) * rowHeight + 8 * unit;
  }
  wires.unshift(`M${rail} ${62 * unit} V${y - rowHeight - 39 * unit}`);
  return { width, height: y - 7 * unit, hub: { x: left, y: 23 * unit, width: usable }, nodes, wires, headings };
}

export function nearestNode(nodes, current, [dx, dy], enabled) {
  const start = nodes.find(node => node.id === current);
  if (!start) return;
  let best;
  let distance = Infinity;
  for (const node of nodes) {
    if (node === start || !enabled.has(node.id)) continue;
    const x = node.x - start.x;
    const y = node.y - start.y;
    const forward = x * dx + y * dy;
    const score = forward + 2 * Math.abs(x * dy - y * dx);
    if (forward > 0 && score < distance) {
      best = node.id;
      distance = score;
    }
  }
  return best;
}
