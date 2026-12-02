globalThis.createStationCombat = function createStationCombat(initialPositions, geometry, random = Math.random) {
  const startingHealth = 5;
  const defaultWeapon = { range: 248, cooldown: 400, pulseSpeed: 400, damage: 1, steady: 0 };
  const targetSight = Object.freeze({ halfAngle: Math.PI / 3, range: 182 });
  const basePatrol = { health: 5, windUp: 680, cooldown: 530, damage: 1 };
  const patrolDirections = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  const targetPulseSpeed = 145;
  const hitRadius = 6;
  const hitFlashDuration = 140;
  const minimumScanDelay = 1600;
  const scanDelayVariation = 1800;
  const scanTurnSpeed = 2.5 * Math.PI;

  let difficulty = basePatrol;
  let scout = null;
  const player = { hp: startingHealth, maxHp: startingHealth, armor: 0, maxArmor: 0, hitUntil: 0 };
  const targets = initialPositions.map(createTarget);
  const shots = [];
  let nextPlayerShot = -Infinity;
  let weapon = defaultWeapon;
  let protection = 0;

  function createTarget(position) {
    return {
      ...position,
      hp: difficulty.health,
      maxHp: difficulty.health,
      hitUntil: 0,
      alerted: false,
      nextScanAt: null,
      scanAngle: null,
      charging: false,
      chargeEndsAt: 0,
      nextChargeAt: 0,
      nextWalkAt: null,
      walkTo: null,
      previousStop: null,
    };
  }

  function scheduleScan(target, now) {
    target.nextScanAt = now + minimumScanDelay + random() * scanDelayVariation;
  }

  function updateScan(target, now, elapsedSeconds) {
    if (target.nextScanAt === null) scheduleScan(target, now);

    let turnSeconds = elapsedSeconds;
    if (now >= target.nextScanAt) {
      const direction = random() < 0.5 ? -1 : 1;
      const turn = Math.PI / 3 + random() * Math.PI / 2;
      target.scanAngle = target.angle + direction * turn;
      turnSeconds = Math.min(elapsedSeconds, (now - target.nextScanAt) / 1000);
      scheduleScan(target, now);
    }

    if (target.scanAngle === null) return;
    const angleRemaining = target.scanAngle - target.angle;
    const maxTurn = scanTurnSpeed * turnSeconds;
    if (Math.abs(angleRemaining) <= maxTurn) {
      target.angle = Math.atan2(Math.sin(target.scanAngle), Math.cos(target.scanAngle));
      target.scanAngle = null;
    } else {
      target.angle += Math.sign(angleRemaining) * maxTurn;
    }
  }

  function canScoutBetween(from, to, startCell, nextCell) {
    const { tileSize, spawn, safety, routes, protectedPoints } = scout;
    const key = [`${from.x},${from.y}`, `${to.x},${to.y}`].sort().join(':');
    if (routes.has(key)) return routes.get(key);
    // Spread uncached visibility checks across frames so several patrols can start together.
    if (scout.checksRemaining === 0) return undefined;
    scout.checksRemaining -= 1;
    if (geometry.findPath(startCell, nextCell)?.length !== 1) {
      routes.set(key, false);
      return false;
    }

    const samples = Math.ceil(tileSize);
    for (let index = 0; index <= samples; index += 1) {
      const progress = index / samples;
      const point = { x: from.x + (to.x - from.x) * progress, y: from.y + (to.y - from.y) * progress };
      if (Math.hypot(point.x - spawn.x, point.y - spawn.y) < safety ||
        protectedPoints.some(protectedPoint => geometry.isVisible(point, protectedPoint, 0, Math.PI, targetSight.range))) {
        routes.set(key, false);
        return false;
      }
    }
    routes.set(key, true);
    return true;
  }

  function isOccupied(target, point) {
    return targets.some(other => other !== target && other.hp &&
      (Math.hypot(other.x - point.x, other.y - point.y) < scout.tileSize * 0.8 ||
      (other.walkTo?.x === point.x && other.walkTo.y === point.y)));
  }

  function choosePatrolStep(target) {
    const { tileSize } = scout;
    const start = { x: Math.floor(target.x / tileSize), y: Math.floor(target.y / tileSize) };
    const candidates = [];
    for (const [dx, dy] of patrolDirections) {
      const next = { x: start.x + dx, y: start.y + dy };
      const point = { x: (next.x + 0.5) * tileSize, y: (next.y + 0.5) * tileSize };
      if (isOccupied(target, point)) continue;
      const safe = canScoutBetween(target, point, start, next);
      if (safe === undefined) return undefined;
      if (safe) candidates.push(point);
    }

    const forward = candidates.filter(point => point.x !== target.previousStop?.x ||
      point.y !== target.previousStop?.y);
    const choices = forward.length ? forward : candidates;
    if (!choices.length) return null;
    target.previousStop = { x: target.x, y: target.y };
    return choices[Math.floor(random() * choices.length)];
  }

  function updateIdle(target, now, elapsedSeconds) {
    if (!scout) {
      updateScan(target, now, elapsedSeconds);
      return;
    }
    if (now < target.hitUntil) return;
    if (target.nextWalkAt === null) target.nextWalkAt = now + 640 + random() * 900;
    if (!target.walkTo && now >= target.nextWalkAt) {
      const step = choosePatrolStep(target);
      if (step === undefined) {
        updateScan(target, now, elapsedSeconds);
        return;
      }
      target.walkTo = step;
      if (target.walkTo) {
        target.scanAngle = null;
        target.nextScanAt = null;
      } else {
        target.nextWalkAt = now + 300 + random() * 500;
      }
    }
    if (!target.walkTo) {
      updateScan(target, now, elapsedSeconds);
      return;
    }

    const dx = target.walkTo.x - target.x;
    const dy = target.walkTo.y - target.y;
    const distance = Math.hypot(dx, dy);
    const step = scout.speed * Math.min(elapsedSeconds, (now - target.nextWalkAt) / 1000);
    if (distance > 0) target.angle = Math.atan2(dy, dx);
    if (distance <= step) {
      target.x = target.walkTo.x;
      target.y = target.walkTo.y;
      target.walkTo = null;
      target.nextWalkAt = now + 220 + random() * 650;
    } else {
      target.x += dx * step / distance;
      target.y += dy * step / distance;
    }
  }

  function queuePulse(origin, destination, kind, speed, range, damage = 1) {
    const angle = Math.atan2(destination.y - origin.y, destination.x - origin.x);
    shots.push({
      x: origin.x,
      y: origin.y,
      dx: Math.cos(angle) * speed,
      dy: Math.sin(angle) * speed,
      kind,
      speed,
      damage,
      rangeLeft: range,
    });
  }

  function selectTarget(origin, facing, halfAngle, range = weapon.range) {
    return targetNear(origin, origin, facing, halfAngle, range, Infinity);
  }

  function targetNear(point, origin, facing, halfAngle, range, radius) {
    let selected = -1;
    let nearestDistanceSquared = Infinity;
    const radiusSquared = radius * radius;
    const effectiveRange = Math.min(range, weapon.range);

    for (let index = 0; index < targets.length; index += 1) {
      const target = targets[index];
      if (target.hp === 0) continue;
      const dx = target.x - point.x;
      const dy = target.y - point.y;
      const distanceSquared = dx * dx + dy * dy;
      if (distanceSquared > radiusSquared || distanceSquared >= nearestDistanceSquared) continue;
      if (!geometry.isVisible(origin, target, facing, halfAngle, effectiveRange)) continue;

      nearestDistanceSquared = distanceSquared;
      selected = index;
    }

    return selected;
  }

  function playerFireState(now, stationaryMs) {
    if (now < nextPlayerShot) return 'cooldown';
    if (stationaryMs < (weapon.steady ?? 0)) return 'steady';
    return 'ready';
  }

  function shootPlayerPulse(origin, target, now) {
    queuePulse(origin, target, 'player', weapon.pulseSpeed, weapon.range, weapon.damage);
    nextPlayerShot = now + weapon.cooldown;
  }

  function fireAt(index, origin, now, stationaryMs = Infinity) {
    const target = targets[index];
    if (!target?.hp || player.hp === 0 || playerFireState(now, stationaryMs) !== 'ready') return false;
    if (!geometry.isVisible(origin, target, 0, Math.PI, weapon.range)) return false;

    shootPlayerPulse(origin, target, now);
    return true;
  }

  function fireClicked({ point, origin, facing, halfAngle, radius, now, stationaryMs = Infinity }) {
    if (!player.hp) return null;
    const index = targetNear(point, origin, facing, halfAngle, weapon.range, radius);
    if (index === -1) return null;
    const readiness = playerFireState(now, stationaryMs);
    if (readiness !== 'ready') return readiness;

    shootPlayerPulse(origin, targets[index], now);
    return 'fired';
  }

  function firstContact(shot, unitX, unitY, limit, actor) {
    const dx = actor.x - shot.x;
    const dy = actor.y - shot.y;
    const projection = dx * unitX + dy * unitY;
    const side = dx * unitY - dy * unitX;
    const contactOffsetSquared = hitRadius * hitRadius - side * side;
    if (contactOffsetSquared < 0) return Infinity;

    const contactOffset = Math.sqrt(contactOffsetSquared);
    const entry = projection - contactOffset;
    if (projection + contactOffset < 0 || entry > limit) return Infinity;
    return Math.max(0, entry);
  }

  function advanceShot(shot, now, elapsedSeconds, position) {
    const step = Math.min(shot.rangeLeft, shot.speed * elapsedSeconds);
    if (step === 0) return true;
    const unitX = shot.dx / shot.speed;
    const unitY = shot.dy / shot.speed;
    let hit = null;
    let stopAt = step;

    if (shot.kind === 'player') {
      for (const target of targets) {
        if (target.hp === 0) continue;
        const contact = firstContact(shot, unitX, unitY, stopAt, target);
        if (contact === Infinity) continue;
        hit = target;
        stopAt = contact;
      }
    } else if (player.hp > 0) {
      const contact = firstContact(shot, unitX, unitY, step, position);
      if (contact !== Infinity) {
        hit = player;
        stopAt = contact;
      }
    }

    // Probe just past the endpoint so a pulse cannot stop exactly on a wall and pass it next frame.
    const probe = {
      x: shot.x + unitX * (stopAt + 0.001),
      y: shot.y + unitY * (stopAt + 0.001),
    };
    if (!geometry.isVisible(shot, probe, 0, Math.PI, stopAt + 1)) return false;

    if (hit) {
      hit.hitUntil = now + hitFlashDuration;
      if (hit === player) {
        const absorbed = Math.min(player.armor, shot.damage);
        player.armor -= absorbed;
        player.hp = Math.max(0, player.hp - (shot.damage - absorbed));
      } else {
        hit.hp = Math.max(0, hit.hp - shot.damage);
        if (hit.hp === 0) hit.charging = false;
        else if (!hit.alerted) {
          hit.angle = Math.atan2(-unitY, -unitX);
          hit.scanAngle = null;
          hit.nextScanAt = null;
        }
      }
      return false;
    }

    shot.x += unitX * step;
    shot.y += unitY * step;
    shot.rangeLeft -= step;
    return shot.rangeLeft > 0;
  }

  function update(now, elapsedSeconds, position) {
    for (let index = shots.length - 1; index >= 0 && player.hp > 0; index -= 1) {
      if (!advanceShot(shots[index], now, elapsedSeconds, position)) shots.splice(index, 1);
    }
    if (player.hp === 0) {
      shots.length = 0;
      for (const target of targets) target.charging = false;
      return;
    }

    if (scout) scout.checksRemaining = 1;
    for (const target of targets) {
      if (target.hp === 0) continue;
      if (!target.alerted) updateIdle(target, now, elapsedSeconds);
      if (!geometry.isVisible(target, position, target.angle, targetSight.halfAngle, targetSight.range)) {
        if (target.alerted) {
          target.alerted = false;
          target.scanAngle = null;
          scheduleScan(target, now);
        }
        target.charging = false;
        continue;
      }

      target.alerted = true;
      target.angle = Math.atan2(position.y - target.y, position.x - target.x);
      if (now < target.nextChargeAt) continue;
      if (!target.charging) {
        target.charging = true;
        target.chargeEndsAt = now + difficulty.windUp;
      } else if (now >= target.chargeEndsAt) {
        queuePulse(target, position, 'patrol', targetPulseSpeed, targetSight.range, difficulty.damage);
        target.charging = false;
        target.nextChargeAt = now + difficulty.cooldown;
      }
    }
  }

  function equip(nextWeapon = defaultWeapon, armor) {
    weapon = nextWeapon;
    protection = armor?.protection ?? 0;
  }

  function configureStage(stageId = 1, { tileSize, spawn, protectedRoute = [] } = {}) {
    const stage = Math.max(1, Math.min(50, Math.trunc(stageId) || 1));
    const scoutLevel = Math.max(0, stage - 10);
    const earlyLevel = stage - 1;
    difficulty = {
      health: basePatrol.health + Math.floor((stage - 1) / 5),
      windUp: basePatrol.windUp - (scoutLevel ? 20 + scoutLevel * 5 : earlyLevel * 2),
      cooldown: basePatrol.cooldown - (scoutLevel ? 30 + scoutLevel * 4 : earlyLevel * 3),
      damage: basePatrol.damage + Number(stage >= 11) + Number(stage >= 36),
    };
    scout = null;
    if (scoutLevel && tileSize && spawn) {
      scout = {
        tileSize,
        spawn,
        speed: 20 + scoutLevel * 0.45,
        safety: 6 * tileSize,
        protectedPoints: [spawn, ...protectedRoute.filter(point => point.x !== spawn.x || point.y !== spawn.y)],
        routes: new Map(),
        checksRemaining: 0,
      };
    }
  }

  function reset(positions = initialPositions) {
    player.hp = startingHealth;
    player.armor = protection;
    player.maxArmor = protection;
    player.hitUntil = 0;
    nextPlayerShot = -Infinity;
    shots.length = 0;
    positions.forEach((placement, index) => {
      const startingState = createTarget(placement);
      if (targets[index]) Object.assign(targets[index], startingState);
      else targets.push(startingState);
    });
    targets.length = positions.length;
  }

  return {
    player,
    targets,
    shots,
    targetSight,
    get playerRange() { return weapon.range; },
    selectTarget,
    fireAt,
    fireClicked,
    playerFireState,
    update,
    equip,
    configureStage,
    reset,
  };
};
