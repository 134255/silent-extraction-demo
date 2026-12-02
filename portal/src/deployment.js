globalThis.createStationDeployment = function createStationDeployment(world, geometry, tileSize, patrolSightRange) {
  const { spawn, supplyDraws, tiles, rooms, patrolCount, objective } = world;
  const minimumPatrolDistance = 6;
  const minimumPatrolSpacing = 2;
  const minimumSiteSpacing = 2;
  const preferredRoomLimit = 2;
  const minimumExitDistance = 12;
  const minimumExitSteps = 22;
  const positionKey = ({ x, y }) => `${x},${y}`;
  const toWorldPoint = ({ x, y }) => ({ x: (x + 0.5) * tileSize, y: (y + 0.5) * tileSize });
  const roomIndex = ({ x, y }) => rooms.findIndex(room =>
    x >= room.x && x < room.x + room.w && y >= room.y && y < room.y + room.h);
  const spawnPoint = toWorldPoint(spawn);
  const walkingDistance = geometry.distancesFrom(spawn);
  const spawnRoom = roomIndex(spawn);
  const openingCandidates = [];
  const supplyCandidates = rooms.map(() => []);
  const exitCandidates = [];
  const reachable = [];
  let previousExit = null;

  function distance(first, second) {
    return Math.hypot(first.x - second.x, first.y - second.y);
  }

  function canWatch(origin, point) {
    // Evaluate every possible patrol heading so a later scan cannot expose the opening route.
    return geometry.isVisible(origin, point, 0, Math.PI, patrolSightRange);
  }

  function shuffle(candidates, random) {
    for (let index = candidates.length - 1; index > 0; index -= 1) {
      const other = Math.floor(random() * (index + 1));
      [candidates[index], candidates[other]] = [candidates[other], candidates[index]];
    }
  }

  for (let y = 0; y < tiles.length; y += 1) {
    for (let x = 0; x < tiles[y].length; x += 1) {
      if (tiles[y][x] === '+' || (x === spawn.x && y === spawn.y)) continue;
      const tile = { x, y };
      const steps = walkingDistance(tile);
      if (steps < 0) continue;

      const point = toWorldPoint(tile);
      const room = roomIndex(tile);
      const distanceFromSpawn = distance(spawn, tile);
      if (distanceFromSpawn >= minimumExitDistance && steps >= minimumExitSteps) exitCandidates.push(tile);
      if (distanceFromSpawn >= minimumPatrolDistance) reachable.push({ tile, point, room });
      if (room === spawnRoom && steps >= 2 && steps <= 4 &&
        geometry.isVisible(spawnPoint, point, spawn.angle, Math.PI / 3, 120)) {
        openingCandidates.push({ tile, route: geometry.findPath(spawn, tile) });
      }
      if (room >= 0 && room !== spawnRoom) supplyCandidates[room].push(tile);
    }
  }

  const protectedPoints = new Map([[positionKey(spawnPoint), spawnPoint]]);
  const samplesPerTile = Math.ceil(tileSize);
  for (const { route } of openingCandidates) {
    let start = spawnPoint;
    for (const step of route) {
      const end = toWorldPoint(step);
      for (let sample = 1; sample <= samplesPerTile; sample += 1) {
        const progress = sample / samplesPerTile;
        const point = { x: start.x + (end.x - start.x) * progress, y: start.y + (end.y - start.y) * progress };
        protectedPoints.set(positionKey(point), point);
      }
      start = end;
    }
  }
  const protectedRoute = [...protectedPoints.values()];
  const patrolCandidates = reachable.filter(({ point }) =>
    !protectedRoute.some(protectedPoint => canWatch(point, protectedPoint)));

  if (!openingCandidates.length || !exitCandidates.length || patrolCandidates.length < patrolCount) {
    throw new Error('The station needs enough reachable tiles for a safe deployment.');
  }

  function placeSupplies(exit, random) {
    const opening = openingCandidates[Math.floor(random() * openingCandidates.length)].tile;
    const activeRooms = supplyCandidates
      .map(candidates => candidates.filter(tile => distance(tile, exit) >= minimumSiteSpacing))
      .filter(candidates => candidates.length >= 2);
    if (activeRooms.length < 3) throw new Error('The station needs three rooms for supplies away from the exit.');
    shuffle(activeRooms, random);
    const roomCount = Math.min(activeRooms.length, 3 + Math.floor(random() * 2));
    const lootSites = [{ ...opening, id: 'signal', draws: supplyDraws[0] }];

    for (let index = 1; index < supplyDraws.length; index += 1) {
      const candidates = activeRooms[(index - 1) % roomCount];
      const spaced = candidates.filter(tile =>
        lootSites.every(site => distance(tile, site) >= minimumSiteSpacing));
      const pool = spaced.length ? spaced : candidates;
      const tile = pool[Math.floor(random() * pool.length)];
      candidates.splice(candidates.indexOf(tile), 1);
      const site = { ...tile, id: `supply-${index + 1}`, draws: supplyDraws[index] };
      if (index === 1 && objective) site.guaranteedItem = objective;
      lootSites.push(site);
    }
    return lootSites;
  }

  return function nextLayout(random = Math.random) {
    const allowedExits = exitCandidates.length > 1
      ? exitCandidates.filter(candidate => candidate !== previousExit)
      : exitCandidates;
    const exit = allowedExits[Math.floor(random() * allowedExits.length)];
    const lootSites = placeSupplies(exit, random);
    const reserved = new Set([exit, ...lootSites].map(positionKey));
    const exitPoint = toWorldPoint(exit);
    const eligible = patrolCandidates.filter(candidate => !reserved.has(positionKey(candidate.tile)));
    const spacedFromExit = eligible.filter(candidate => distance(candidate.tile, exit) >= minimumPatrolSpacing);
    const sheltered = spacedFromExit.filter(candidate => !canWatch(candidate.point, exitPoint));
    const available = sheltered.length >= patrolCount ? sheltered : spacedFromExit;
    if (available.length < patrolCount) throw new Error('The station needs enough patrol tiles clear of the exit.');

    // Shuffle before spreading patrols out so both room and tile selection can vary.
    shuffle(available, random);

    const patrols = [];
    const roomCounts = new Map();
    while (patrols.length < patrolCount) {
      const spaced = available.filter(candidate =>
        patrols.every(patrol => distance(candidate.tile, patrol) >= minimumPatrolSpacing));
      const pool = spaced.length ? spaced : available;
      const pick = pool.find(candidate => (roomCounts.get(candidate.room) ?? 0) < preferredRoomLimit) ?? pool[0];
      available.splice(available.indexOf(pick), 1);
      roomCounts.set(pick.room, (roomCounts.get(pick.room) ?? 0) + 1);
      patrols.push({ ...pick.tile, angle: (random() * 2 - 1) * Math.PI });
    }

    previousExit = exit;
    return { exit: { ...exit }, patrols, lootSites, protectedRoute };
  };
};
