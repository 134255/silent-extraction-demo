globalThis.createStationGeometry = function createStationGeometry(tiles, tileSize) {
  const width = tiles[0].length;
  const height = tiles.length;
  const solidTiles = new Set([' ', '#', 'K', 'L', 'T', 'S']);
  const neighbors = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  const horizontalEdges = [];
  const verticalEdges = [];
  const corners = new Map();
  const epsilon = 1e-6;

  function isBlocked(x, y) {
    return x < 0 || y < 0 || x >= width || y >= height || solidTiles.has(tiles[y][x]);
  }

  function addEdge(x1, y1, x2, y2) {
    const horizontal = y1 === y2;
    const edges = horizontal ? horizontalEdges : verticalEdges;
    edges.push(horizontal ? [y1, x1, x2] : [x1, y1, y2]);
    corners.set(`${x1},${y1}`, { x: x1, y: y1 });
    corners.set(`${x2},${y2}`, { x: x2, y: y2 });
  }

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (!isBlocked(x, y)) continue;
      const left = x * tileSize;
      const top = y * tileSize;
      const right = left + tileSize;
      const bottom = top + tileSize;
      if (!isBlocked(x, y - 1)) addEdge(left, top, right, top);
      if (!isBlocked(x, y + 1)) addEdge(left, bottom, right, bottom);
      if (!isBlocked(x - 1, y)) addEdge(left, top, left, bottom);
      if (!isBlocked(x + 1, y)) addEdge(right, top, right, bottom);
    }
  }

  function castRay(origin, dx, dy, range) {
    let length = range;
    if (Math.abs(dx) > epsilon) {
      for (const [x, top, bottom] of verticalEdges) {
        const distance = (x - origin.x) / dx;
        if (distance < epsilon || distance >= length) continue;
        const y = origin.y + dy * distance;
        if (y >= top - epsilon && y <= bottom + epsilon) length = distance;
      }
    }
    if (Math.abs(dy) > epsilon) {
      for (const [y, left, right] of horizontalEdges) {
        const distance = (y - origin.y) / dy;
        if (distance < epsilon || distance >= length) continue;
        const x = origin.x + dx * distance;
        if (x >= left - epsilon && x <= right + epsilon) length = distance;
      }
    }
    return length;
  }

  function angleDelta(angle, facing) {
    const delta = angle - facing;
    return Math.atan2(Math.sin(delta), Math.cos(delta));
  }

  function isVisible(origin, target, facing, halfAngle, range) {
    const dx = target.x - origin.x;
    const dy = target.y - origin.y;
    const distance = Math.hypot(dx, dy);
    if (distance < epsilon) return true;
    if (distance > range || Math.abs(angleDelta(Math.atan2(dy, dx), facing)) > halfAngle) return false;
    return castRay(origin, dx / distance, dy / distance, distance) >= distance - epsilon;
  }

  function visionPolygon(origin, facing, halfAngle, range) {
    const rayCount = 80;
    const edgeOffset = 0.0001;
    const angles = Array.from({ length: rayCount + 1 }, (_, index) =>
      -halfAngle + (2 * halfAngle * index) / rayCount);

    // Extra rays either side of a corner preserve the edge of its shadow.
    for (const corner of corners.values()) {
      const dx = corner.x - origin.x;
      const dy = corner.y - origin.y;
      if (dx * dx + dy * dy > range * range) continue;
      const offset = angleDelta(Math.atan2(dy, dx), facing);
      if (Math.abs(offset) > halfAngle) continue;
      angles.push(Math.max(-halfAngle, offset - edgeOffset), Math.min(halfAngle, offset + edgeOffset));
    }

    angles.sort((a, b) => a - b);
    return [origin, ...angles.map(offset => {
      const dx = Math.cos(facing + offset);
      const dy = Math.sin(facing + offset);
      const length = castRay(origin, dx, dy, range);
      return { x: origin.x + dx * length, y: origin.y + dy * length };
    })];
  }

  function searchFrom(startIndex, targetIndex = null) {
    const parents = new Int16Array(width * height).fill(-1);
    const queue = [startIndex];
    parents[startIndex] = startIndex;

    for (let head = 0; head < queue.length && (targetIndex === null || parents[targetIndex] === -1); head += 1) {
      const current = queue[head];
      const x = current % width;
      const y = Math.floor(current / width);
      for (const [dx, dy] of neighbors) {
        const nextX = x + dx;
        const nextY = y + dy;
        const nextIndex = nextY * width + nextX;
        if (isBlocked(nextX, nextY) || parents[nextIndex] !== -1) continue;
        parents[nextIndex] = current;
        queue.push(nextIndex);
      }
    }
    return { parents, queue };
  }

  function findPath(start, target) {
    if (isBlocked(start.x, start.y) || isBlocked(target.x, target.y)) return null;
    const startIndex = start.y * width + start.x;
    const targetIndex = target.y * width + target.x;
    const { parents } = searchFrom(startIndex, targetIndex);
    if (parents[targetIndex] === -1) return null;
    const path = [];
    for (let index = targetIndex; index !== startIndex; index = parents[index]) {
      path.push({ x: index % width, y: Math.floor(index / width) });
    }
    return path.reverse();
  }

  function distancesFrom(start) {
    const distances = new Int16Array(width * height).fill(-1);
    if (!isBlocked(start.x, start.y)) {
      const startIndex = start.y * width + start.x;
      const { parents, queue } = searchFrom(startIndex);
      distances[startIndex] = 0;
      for (let index = 1; index < queue.length; index += 1) {
        const cell = queue[index];
        distances[cell] = distances[parents[cell]] + 1;
      }
    }
    return ({ x, y }) => isBlocked(x, y) ? -1 : distances[y * width + x];
  }

  return { isVisible, visionPolygon, findPath, distancesFrom };
};
