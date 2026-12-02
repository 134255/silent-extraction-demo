(() => {
  const stages = globalThis.stationStages;
  let world = stages[0].world;
  const { tileSize } = world;
  const pixelRatio = 2;
  const walkingSpeed = 84;
  const aimDeadZone = 7;
  const viewAngle = 120;
  const halfAngle = viewAngle * Math.PI / 360;
  let mapWidth = world.tiles[0].length * tileSize;
  let mapHeight = world.tiles.length * tileSize;
  const canvas = document.getElementById('map-view');
  const context = canvas.getContext('2d');
  const portrait = window.matchMedia('(max-width: 760px) and (orientation: portrait)');
  const camera = { x: 0, y: 0, width: mapWidth, height: mapHeight };
  const sectorLabel = document.getElementById('sector-name');
  const healthLabel = document.getElementById('player-health');
  const healthMeter = document.getElementById('player-health-meter');
  const timerLabel = document.getElementById('raid-timer');
  const armorLabel = document.getElementById('raid-armor');
  const stageLabel = document.getElementById('raid-stage');
  const objectiveLabel = document.getElementById('raid-objective');
  const defeatedCount = document.getElementById('defeated-count');
  const status = document.getElementById('status-text');
  const resetButton = document.getElementById('reset-map');
  const launchButton = document.getElementById('launch-raid');
  const weaponLabel = document.getElementById('raid-weapon');
  const exitButton = document.getElementById('go-exit');
  const inventory = document.getElementById('inventory');
  const progress = document.getElementById('action-progress');
  const result = document.getElementById('raid-result');
  const resultTitle = document.getElementById('result-title');
  const resultText = document.getElementById('result-text');
  const retryButton = document.getElementById('result-retry');
  const resultBriefButton = document.getElementById('result-brief');
  const resultCollectionButton = document.getElementById('result-collection');
  const resultMarketButton = document.getElementById('result-market');
  const lootChoice = document.getElementById('loot-choice');
  const choiceText = document.getElementById('choice-text');
  const replaceButton = document.getElementById('replace-loot');
  const skipButton = document.getElementById('skip-loot');
  const dropButton = document.getElementById('drop-loot');
  const closeLootButton = document.getElementById('close-loot');
  const groundItems = document.getElementById('ground-items');
  const items = globalThis.stationLoot;
  const equipment = globalThis.stationEquipment;
  let storage = null;
  try {
    storage = window.localStorage;
  } catch {
    // Some browsers block storage in embedded or private sessions.
  }
  const profile = globalThis.createStationProfile(storage);

  const cellCenter = ({ x, y }) => ({ x: (x + 0.5) * tileSize, y: (y + 0.5) * tileSize });
  const cellAt = ({ x, y }) => ({ x: Math.floor(x / tileSize), y: Math.floor(y / tileSize) });
  let geometry;
  let art;
  let combat;
  let player;
  let targets;
  let targetSight;
  let shots;
  let deploy;
  const position = cellCenter(world.spawn);
  const exit = { kind: 'exit', id: 'exit', point: null };
  let sites = [];
  const lootIcons = new Map();
  let selectedSlot = -1;
  let openGroundId = null;
  let displayedGroundItems = '';
  let stage = stages[0];
  let objectiveRoom = '';
  let patrolCones = new WeakMap();
  let raid = null;
  let raidEquipment = null;
  let loadout = null;
  let facing = world.spawn.angle;
  let path = [];
  let destination = null;
  let interaction = null;
  let aimPoint = null;
  let faceAlongPath = false;
  let touch = null;
  let activeFireMode = 'auto';
  let autoTarget = -1;
  let steadyTime = 0;
  let message = '';
  let needsRender = true;
  let lastFrame = 0;
  let lastRender = -Infinity;
  let frameId = 0;
  let clock = 0;
  const lobby = globalThis.createStationLobby(profile, { start: startRaid });

  function prepareMap(nextWorld) {
    if (world === nextWorld && deploy) return;
    world = nextWorld;
    mapWidth = world.tiles[0].length * tileSize;
    mapHeight = world.tiles.length * tileSize;
    canvas.style.setProperty('--world-ratio', mapWidth / mapHeight);
    geometry = globalThis.createStationGeometry(world.tiles, tileSize);
    art = globalThis.createStationArt(world, tileSize, pixelRatio);
    combat = globalThis.createStationCombat([], geometry);
    ({ player, targets, targetSight, shots } = combat);
    deploy = globalThis.createStationDeployment(world, geometry, tileSize, targetSight.range);
  }

  function roomAt(cell) {
    return world.rooms.find(({ x, y, w, h }) =>
      cell.x >= x && cell.y >= y && cell.x < x + w && cell.y < y + h)?.name ?? 'Main Hall';
  }

  function resizeCamera() {
    const { width, height } = canvas.getBoundingClientRect();
    if (!width || !height) return;
    const ratio = width / height;
    camera.width = portrait.matches ? Math.min(328, mapWidth, mapHeight * ratio) : mapWidth;
    camera.height = portrait.matches ? camera.width / ratio : mapHeight;
    const pixelWidth = Math.round(camera.width * pixelRatio);
    const pixelHeight = Math.round(camera.height * pixelRatio);
    if (canvas.width !== pixelWidth) canvas.width = pixelWidth;
    if (canvas.height !== pixelHeight) canvas.height = pixelHeight;
    needsRender = true;
    if (raid) scheduleFrame();
  }

  function screenToMap(event) {
    const bounds = canvas.getBoundingClientRect();
    return {
      x: camera.x + (event.clientX - bounds.left) * camera.width / bounds.width,
      y: camera.y + (event.clientY - bounds.top) * camera.height / bounds.height,
    };
  }

  function lookAt(point) {
    const dx = point.x - position.x;
    const dy = point.y - position.y;
    if (Math.hypot(dx, dy) >= aimDeadZone) facing = Math.atan2(dy, dx);
  }

  function canPlay() {
    return raid?.state === 'active';
  }

  function canSee(point) {
    return geometry.isVisible(position, point, facing, halfAngle, combat.playerRange);
  }

  function groundMarker({ x, y }) {
    const point = cellCenter({ x, y });
    return { x: point.x + 7, y: point.y + 7 };
  }

  function canSeePile(pile) {
    const cell = cellAt(position);
    return (cell.x === pile.x && cell.y === pile.y) || canSee(cellCenter(pile));
  }

  function lootIcon(id) {
    if (!lootIcons.has(id)) {
      const icon = document.createElement('canvas');
      icon.width = 32;
      icon.height = 32;
      globalThis.drawStationLoot(icon.getContext('2d'), id);
      lootIcons.set(id, icon);
    }
    return lootIcons.get(id);
  }

  function patrolSightInRange(patrol) {
    return patrol.hp > 0 &&
      Math.hypot(patrol.x - position.x, patrol.y - position.y) <= combat.playerRange + targetSight.range;
  }

  function tapMap(event) {
    const point = screenToMap(event);
    const fromTouch = event.pointerType !== 'mouse';
    if (activeFireMode === 'manual') {
      const hitRadius = Math.min(15, Math.max(8, camera.width * (fromTouch ? 15 : 10) / canvas.clientWidth));
      const fireResult = combat.fireClicked({
        point, origin: position, facing, halfAngle, radius: hitRadius,
        now: clock, stationaryMs: path.length ? 0 : steadyTime,
      });
      if (fireResult !== null) {
        needsRender = true;
        return;
      }
    }

    let nearestDistance = Math.min(22, Math.max(10, camera.width * 22 / canvas.clientWidth));
    let touched;
    const piles = raid.ground.filter(canSeePile).map(pile => ({
      id: pile.id, kind: 'pickup', point: cellCenter(pile), marker: groundMarker(pile),
    }));
    for (const place of [exit, ...sites, ...piles]) {
      if (place.kind === 'search' && (raid.isSearched(place.id) || !canSee(place.point))) continue;
      const marker = place.marker ?? place.point;
      const distance = Math.hypot(marker.x - point.x, marker.y - point.y);
      if (distance > nearestDistance) continue;
      nearestDistance = distance;
      touched = place;
    }
    moveTo(touched?.point ?? point, fromTouch || Boolean(touched), touched);
  }

  function moveTo(point, followPath, place = null) {
    if (!canPlay()) return;
    if (place && raid.pendingLoot) {
      message = 'Swap or leave the item before searching or extracting.';
      needsRender = true;
      return;
    }
    if (place && ((place.kind === interaction?.kind && place.id === interaction.id) ||
      (raid.action?.kind === place.kind && raid.action.siteId === place.id))) return;
    const start = cellAt(position);
    const target = cellAt(point);
    const route = geometry.findPath(start, target);
    if (!route) {
      if (!raid.action && !interaction) {
        aimPoint = followPath ? null : point;
        lookAt(point);
        needsRender = true;
      }
      return;
    }

    const currentCenter = cellCenter(start);
    path = route.map(cellCenter);
    if (Math.hypot(currentCenter.x - position.x, currentCenter.y - position.y) > 0.1) {
      path.unshift(currentCenter);
    }
    if (raid.action && !path.length && !place) return;
    raid.cancel();
    openGroundId = null;
    selectedSlot = -1;
    interaction = place;
    message = '';
    destination = path.at(-1) ?? null;
    faceAlongPath = followPath;
    aimPoint = followPath ? null : point;
    lookAt(path[0] ?? point);
    needsRender = true;
  }

  function advance(distanceLeft) {
    while (path.length && distanceLeft > 0) {
      const step = path[0];
      const dx = step.x - position.x;
      const dy = step.y - position.y;
      const remaining = Math.hypot(dx, dy);
      if (faceAlongPath && remaining > 0) facing = Math.atan2(dy, dx);

      if (remaining > distanceLeft) {
        position.x += dx * distanceLeft / remaining;
        position.y += dy * distanceLeft / remaining;
        break;
      }

      position.x = step.x;
      position.y = step.y;
      path.shift();
      distanceLeft -= remaining;
    }
    if (aimPoint) lookAt(aimPoint);
    if (!path.length) destination = null;
  }

  function updateLootControls() {
    const active = canPlay();
    const incoming = active ? items[raid.pendingLoot] : null;
    const pile = active ? raid.ground.find(entry => entry.id === openGroundId) : null;
    const selected = active ? items[raid.bag[selectedSlot]] : null;
    const choosingPile = !incoming && Boolean(pile);
    const managingSlot = !incoming && !pile && Boolean(selected) && !raid.action;
    lootChoice.hidden = !incoming && !choosingPile && !managingSlot;
    replaceButton.hidden = !incoming;
    replaceButton.disabled = !selected;
    skipButton.hidden = !incoming;
    dropButton.hidden = !managingSlot;
    closeLootButton.hidden = !choosingPile && !managingSlot;
    groundItems.hidden = !choosingPile;

    if (incoming) {
      choiceText.textContent = selected
        ? `Swap ${selected.name} for ${incoming.name}?`
        : `Pack full. Choose a slot for ${incoming.name}.`;
    } else if (choosingPile) {
      choiceText.textContent = 'Loot on the ground';
    } else if (managingSlot) {
      choiceText.textContent = `${selected.name} · ${selected.value} UD`;
    }

    const groundKey = choosingPile ? `${pile.id}:${pile.items.join(',')}` : '';
    if (groundKey === displayedGroundItems) return;
    displayedGroundItems = groundKey;
    const options = choosingPile ? pile.items.map((id, index) => {
      const item = items[id];
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'ground-item';
      button.dataset.index = index;
      button.dataset.rarity = item.rarity;
      const icon = document.createElement('canvas');
      icon.width = 32;
      icon.height = 32;
      icon.setAttribute('aria-hidden', 'true');
      icon.getContext('2d').drawImage(lootIcon(id), 0, 0);
      const label = document.createElement('span');
      label.textContent = item.name;
      button.append(icon, label);
      return button;
    }) : [];
    groundItems.replaceChildren(...options);
  }

  function updateHud() {
    const roomName = roomAt(cellAt(position));
    const defeated = targets.filter(target => target.hp === 0).length;
    const objective = items[stage.objective].name;
    const hasObjective = raid.bag.includes(stage.objective);
    const seconds = Math.ceil(raid.remaining / 1000);
    const minutesText = String(Math.floor(seconds / 60)).padStart(2, '0');
    const secondsText = String(seconds % 60).padStart(2, '0');
    const textUpdates = [
      [sectorLabel, roomName],
      [stageLabel, 'First Raid'],
      [objectiveLabel, hasObjective ? `${objective} secured · Extract` : `Recover ${objective} · ${objectiveRoom}`],
      [healthLabel, `${player.hp} / ${player.maxHp}`],
      [armorLabel, player.maxArmor ? `${player.armor} / ${player.maxArmor}` : '—'],
      [timerLabel, `${minutesText}:${secondsText}`],
      [defeatedCount, String(defeated)],
    ];
    for (const [element, text] of textUpdates) {
      if (element.textContent !== text) element.textContent = text;
    }
    if (weaponLabel) {
      const weapon = equipment.weapon[loadout.weapon];
      const rate = Number((1000 / weapon.cooldown).toFixed(1));
      const readiness = combat.playerFireState(clock, path.length ? 0 : steadyTime);
      const readinessLabel = { ready: 'Ready', cooldown: 'Cycling', steady: 'Hold still' }[readiness];
      const modeLabel = activeFireMode === 'manual' ? 'Manual' : 'Auto';
      const text = `${modeLabel} · ${weapon.name} · ${rate}/s${canPlay() ? ` · ${readinessLabel}` : ''}`;
      if (weaponLabel.textContent !== text) weaponLabel.textContent = text;
    }
    timerLabel.dataset.urgent = String(seconds <= 30);
    objectiveLabel.dataset.complete = String(hasObjective);
    healthMeter.value = player.hp;
    Array.from(inventory.children).forEach((slot, index) => {
      const id = raid.bag[index] ?? '';
      const button = slot.firstElementChild;
      button.disabled = !id || !canPlay() || Boolean(raid.action) || Boolean(openGroundId);
      button.setAttribute('aria-pressed', String(selectedSlot === index));
      if (slot.dataset.item === id) return;
      const item = items[id];
      const icon = button.firstElementChild;
      slot.dataset.item = id;
      slot.dataset.rarity = item?.rarity ?? 'empty';
      button.setAttribute('aria-label', item?.name ?? 'Empty pack slot');
      slot.title = item ? `${item.name} · ${item.value} UD` : '';
      icon.hidden = !item;
      if (item) {
        const pixels = icon.getContext('2d');
        pixels.clearRect(0, 0, icon.width, icon.height);
        pixels.drawImage(lootIcon(id), 0, 0);
      }
    });

    const action = raid.action;
    progress.hidden = !action;
    if (action) {
      progress.value = action.progress;
      progress.setAttribute('aria-label', action.kind === 'exit' ? 'Extraction progress' : 'Search progress');
    }
    updateLootControls();

    let hint = message || 'Search highlighted crates. Extract to keep your loot.';
    if (raid.state === 'extracted') hint = 'Raid complete.';
    else if (raid.failure === 'timeout') hint = 'Time expired. Loot lost.';
    else if (raid.state === 'failed') hint = 'You ran out of health. Loot lost.';
    else if (action) hint = action.kind === 'exit' ? 'Extracting. Moving or taking damage interrupts it.' : 'Searching crate…';
    else if (interaction) {
      if (interaction.kind === 'exit') hint = 'Heading to extraction…';
      else if (interaction.kind === 'pickup') hint = 'Heading to dropped loot…';
      else hint = 'Heading to crate…';
    }
    else if (seconds <= 30) hint = 'Under 30 seconds left. Allow 2 seconds to extract.';
    else if (targets.some(target => target.charging)) hint = 'A patrol drone is charging. Watch the orange cone.';
    else if (!message && raid.bag.length) hint = 'Keep searching or extract with your loot.';
    if (status.textContent !== hint) status.textContent = hint;
    exitButton.disabled = raid.state !== 'active';
  }

  function deployedGearNames() {
    return Object.entries(loadout)
      .map(([kind, id]) => equipment[kind][id])
      .filter(gear => gear.price > 0)
      .map(gear => gear.name)
      .join(', ');
  }

  function showResult(manualBonus = 0) {
    path = [];
    destination = null;
    interaction = null;
    selectedSlot = -1;
    openGroundId = null;
    autoTarget = -1;
    const success = raid.state === 'extracted';
    const cleared = success && raid.bag.includes(stage.objective);
    const upgradedGear = deployedGearNames();
    if (!success) profile.forfeitWeapon(raidEquipment);
    result.dataset.outcome = raid.state;
    const reds = raid.bag.filter(id => items[id].rarity === 'red').length;
    const redMessage = reds ? ` Relics added to the collection: ${reds}.` : '';
    const storageMessage = profile.saved ? 'Sell them from storage for UD.' : 'Stored for this session.';
    resultTitle.textContent = cleared ? 'First Raid Complete' : success ? 'Extraction Complete'
      : raid.failure === 'timeout' ? 'Time Expired' : 'Raid Failed';
    if (!success) resultText.textContent = 'You lost the loot carried on this raid.';
    else if (raid.bag.length) resultText.textContent = `Items extracted: ${raid.bag.length}. ${storageMessage}${redMessage}`;
    else resultText.textContent = 'You extracted safely with an empty pack.';
    if (upgradedGear) resultText.textContent += success ? ` Gear recovered: ${upgradedGear}.` : ` Gear lost: ${upgradedGear}.`;
    if (success && !cleared) {
      resultText.textContent += ` Extract with the ${items[stage.objective].name} to complete the First Raid.`;
    }
    if (manualBonus > 0) resultText.textContent += ` Manual fire bonus: +${manualBonus} UD.`;
    resultMarketButton.hidden = !success || !raid.bag.length;
    resetButton.disabled = true;
    result.hidden = false;
    resultTitle.focus({ preventScroll: true });
    needsRender = true;
    scheduleFrame();
  }

  function drawInteractables() {
    const { x, y } = exit.point;
    context.fillStyle = '#152f32';
    context.fillRect(x - 10, y - 10, 20, 20);
    context.strokeStyle = '#9de2bc';
    context.lineWidth = 1;
    context.strokeRect(x - 9.5, y - 9.5, 19, 19);
    context.fillStyle = '#9de2bc';
    context.fillRect(x - 4, y - 5, 8, 10);
    context.fillStyle = '#152f32';
    context.fillRect(x - 2, y - 3, 4, 7);
    context.fillStyle = '#9de2bc';
    context.fillRect(x + 1, y, 2, 1);
    context.font = '11px "Microsoft YaHei", "PingFang SC", sans-serif';
    context.textAlign = 'center';
    context.fillText('EXIT', x, y + 22);

    for (const site of sites) {
      if (!canSee(site.point)) continue;
      const { x, y } = site.point;
      const searched = raid.isSearched(site.id);
      context.fillStyle = searched ? '#403a35' : '#573b29';
      context.fillRect(x - 9, y - 7, 18, 14);
      context.strokeStyle = searched ? '#86725f' : site.objective ? '#ffdf68' : '#ffd190';
      context.strokeRect(x - 8.5, y - 6.5, 17, 13);
      context.fillStyle = searched ? '#86725f' : '#ffe1a5';
      context.fillRect(x - 8, y - 2, 16, 1);
      if (!searched) {
        context.fillRect(x - 2, y - 3, 4, 4);
        context.fillText(site.objective ? 'TASK' : 'LOOT', x, y - 12);
      }
    }
  }

  function drawDestination() {
    if (!destination) return;
    const { x, y } = destination;
    context.strokeStyle = 'rgba(186, 239, 218, 0.67)';
    context.lineWidth = 1;
    context.strokeRect(x - 3.5, y - 3.5, 7, 7);
    context.fillStyle = '#bbedd8';
    context.fillRect(x, y, 1, 1);
  }

  function drawGroundLoot() {
    for (const pile of raid.ground) {
      if (!canSeePile(pile)) continue;
      const { x, y } = groundMarker(pile);
      context.fillStyle = '#15303d';
      context.fillRect(x - 7, y - 7, 14, 14);
      context.strokeStyle = '#78d4ed';
      context.lineWidth = 1;
      context.strokeRect(x - 6.5, y - 6.5, 13, 13);
      context.drawImage(lootIcon(pile.items[0]), x - 8, y - 8, 16, 16);
      if (pile.items.length > 1) {
        context.font = 'bold 9px monospace';
        context.textAlign = 'left';
        context.fillStyle = '#c6f4ff';
        context.fillText(String(pile.items.length), x + 8, y + 5);
      }
    }
  }

  function drawTarget(target, now, locked) {
    const x = Math.round(target.x);
    const y = Math.round(target.y);
    if (target.hp === 0) {
      context.fillStyle = now < target.hitUntil ? '#ffc887' : '#43505d';
      context.fillRect(x - 4, y - 2, 8, 4);
      context.fillStyle = '#28343f';
      context.fillRect(x - 2, y - 1, 4, 2);
      return;
    }

    art.drawPatrol(context, x, y, target.angle, now);
    if (locked) {
      context.fillStyle = '#a6e6ce';
      for (const side of [-1, 1]) {
        const edge = x + 10 * side;
        const left = Math.min(edge, edge - 2 * side);
        context.fillRect(edge, y - 5, 1, 10);
        context.fillRect(left, y - 5, 3, 1);
        context.fillRect(left, y + 4, 3, 1);
      }
    }
    if (now < target.hitUntil) {
      context.fillStyle = '#ffe3ad';
      context.fillRect(x - 1, y - 7, 2, 3);
      context.fillRect(x + 5, y - 1, 3, 2);
    }

    const pipWidth = 3;
    const barWidth = target.maxHp * (pipWidth + 1) - 1;
    const barLeft = x - Math.floor(barWidth / 2);
    context.fillStyle = '#141927';
    context.fillRect(barLeft - 1, y - 12, barWidth + 2, 5);
    for (let pip = 0; pip < target.maxHp; pip += 1) {
      context.fillStyle = pip < target.hp ? '#ff8e79' : '#594151';
      context.fillRect(barLeft + pip * (pipWidth + 1), y - 11, pipWidth, 3);
    }
    if (target.charging) {
      context.fillStyle = '#ffd593';
      context.fillRect(x - 1, y - 20, 2, 4);
      context.fillRect(x - 1, y - 15, 2, 1);
    }
  }

  function drawShot(shot) {
    const speed = Math.hypot(shot.dx, shot.dy);
    const tailX = shot.dx / speed;
    const tailY = shot.dy / speed;
    const friendly = shot.kind === 'player';
    context.fillStyle = friendly ? '#68cbbc' : '#e87765';
    context.fillRect(Math.round(shot.x - tailX * 5), Math.round(shot.y - tailY * 5), 2, 2);
    context.fillStyle = friendly ? '#c4fff0' : '#ffe0a6';
    context.fillRect(Math.round(shot.x) - 1, Math.round(shot.y) - 1, 3, 3);
  }

  function sightPath(origin, angle, aperture, range) {
    const points = geometry.visionPolygon(origin, angle, aperture, range);
    const path = new Path2D();
    path.moveTo(origin.x, origin.y);
    for (let index = 1; index < points.length; index += 1) {
      path.lineTo(points[index].x, points[index].y);
    }
    path.closePath();
    return path;
  }

  function patrolSightChanged(patrol) {
    const cone = patrolCones.get(patrol);
    return !cone || cone.angle !== patrol.angle || cone.x !== patrol.x || cone.y !== patrol.y;
  }

  function drawPatrolSight(patrol) {
    let cone = patrolCones.get(patrol);
    if (patrolSightChanged(patrol)) {
      cone = {
        angle: patrol.angle,
        x: patrol.x,
        y: patrol.y,
        path: sightPath(patrol, patrol.angle, targetSight.halfAngle, targetSight.range),
      };
      patrolCones.set(patrol, cone);
    }
    context.fillStyle = patrol.charging ? 'rgba(250, 118, 76, 0.34)' : 'rgba(255, 166, 88, 0.28)';
    context.fill(cone.path);
    context.strokeStyle = patrol.charging ? 'rgba(255, 147, 103, 0.95)' : 'rgba(255, 190, 128, 0.85)';
    context.lineWidth = 1.2;
    context.stroke(cone.path);
  }

  function draw(now) {
    camera.x = Math.max(0, Math.min(position.x - camera.width / 2, mapWidth - camera.width));
    camera.y = Math.max(0, Math.min(position.y - camera.height / 2, mapHeight - camera.height));
    context.setTransform(canvas.width / camera.width, 0, 0, canvas.height / camera.height, 0, 0);
    context.translate(-camera.x, -camera.y);
    const visibleArea = sightPath(position, facing, halfAngle, combat.playerRange);
    const visibleTargets = targets.map(canSee);
    context.imageSmoothingEnabled = false;
    context.drawImage(art.background, 0, 0, mapWidth, mapHeight);
    context.fillStyle = 'rgba(4, 9, 19, 0.66)';
    context.fillRect(0, 0, mapWidth, mapHeight);

    context.save();
    context.clip(visibleArea);
    context.drawImage(art.background, 0, 0, mapWidth, mapHeight);
    context.fillStyle = 'rgba(153, 223, 193, 0.08)';
    context.fillRect(0, 0, mapWidth, mapHeight);

    // An unseen patrol can still cast part of its cone into the visible area.
    for (const patrol of targets) {
      if (patrolSightInRange(patrol)) drawPatrolSight(patrol);
    }
    targets.forEach((patrol, index) => {
      if (!visibleTargets[index]) return;
      drawTarget(patrol, now, index === autoTarget);
    });
    shots.forEach(drawShot);
    context.restore();

    drawInteractables();
    drawDestination();
    art.drawOfficer(context, position.x, position.y, facing, now, loadout);
    drawGroundLoot();
    if (now < player.hitUntil) {
      context.strokeStyle = '#e67468';
      context.lineWidth = 3;
      context.strokeRect(camera.x + 1.5, camera.y + 1.5, camera.width - 3, camera.height - 3);
    }
    updateHud();
  }

  function advanceRaid(elapsed, wallTime) {
    clock += elapsed * 1000;
    if (path.length) {
      advance(elapsed * walkingSpeed);
      steadyTime = 0;
    } else {
      steadyTime += elapsed * 1000;
    }
    if (activeFireMode === 'auto') {
      autoTarget = combat.selectTarget(position, facing, halfAngle);
      if (autoTarget !== -1) combat.fireAt(autoTarget, position, clock, steadyTime);
    }
    const previousHealthAndArmor = player.hp + player.armor;
    combat.update(clock, elapsed, position);

    if (!player.hp) {
      raid.fail();
      showResult();
      return;
    }
    const hit = player.hp + player.armor < previousHealthAndArmor;
    const actionEvent = raid.tick(wallTime, hit, elapsed * 1000);
    if (actionEvent === 'extracted') {
      const completedRaid = raid;
      const completedStageId = stage.id;
      const returnedGear = raidEquipment;
      profile.withWriteLock(() => {
        profile.refresh(false);
        const { manualBonus } = profile.settleExtraction(completedRaid.bag, completedStageId, returnedGear);
        return manualBonus;
      }).then(manualBonus => {
        if (raid === completedRaid) showResult(manualBonus);
      });
      return;
    }
    if (actionEvent === 'timeout') {
      showResult();
      return;
    }
    if (actionEvent === 'searched') {
      message = raid.bag.some(id => items[id].rarity === 'red')
        ? 'Extract with the relic to add it to your collection.'
        : 'Search complete.';
    }
    if (actionEvent === 'interrupted') message = 'Extraction interrupted. Select the exit to try again.';
    if (actionEvent) needsRender = true;
    if (interaction && !path.length) {
      if (interaction.kind === 'pickup') {
        const pile = raid.ground.find(entry => entry.id === interaction.id);
        if (pile?.items.length === 1) takeFromGround(pile.id, 0);
        else if (pile) openGroundId = pile.id;
      } else {
        raid.begin(interaction.kind, interaction.id);
      }
      interaction = null;
      needsRender = true;
    }
  }

  function scheduleFrame() {
    if (!frameId) frameId = requestAnimationFrame(frame);
  }

  function frame(now) {
    frameId = 0;
    const wallTime = lastFrame ? Math.max(0, now - lastFrame) : 0;
    const elapsed = Math.min(wallTime / 1000, 0.05);
    const playing = canPlay();
    const moving = playing && path.length > 0;
    const hadShots = playing && shots.length > 0;
    if (playing) advanceRaid(elapsed, wallTime);
    lastFrame = now;
    const patrolTurning = playing && targets.some(patrol =>
      patrolSightInRange(patrol) && patrolSightChanged(patrol));
    if (raid && (moving || hadShots || (playing && shots.length) || patrolTurning ||
      needsRender || (playing && now - lastRender >= 100))) {
      draw(clock);
      lastRender = now;
      needsRender = false;
    }
    if (canPlay()) scheduleFrame();
  }

  canvas.addEventListener('pointerdown', event => {
    if (event.button !== 0 || !event.isPrimary || !canPlay()) return;
    if (event.pointerType === 'mouse') {
      tapMap(event);
      return;
    }

    touch = { id: event.pointerId, x: event.clientX, y: event.clientY, dragged: false };
    canvas.setPointerCapture(event.pointerId);
  });

  canvas.addEventListener('pointermove', event => {
    if (!canPlay()) return;
    if (event.pointerType === 'mouse') {
      aimPoint = screenToMap(event);
      lookAt(aimPoint);
      needsRender = true;
    } else if (touch?.id === event.pointerId) {
      const dx = event.clientX - touch.x;
      const dy = event.clientY - touch.y;
      if (!touch.dragged && Math.hypot(dx, dy) < 8) return;
      touch.dragged = true;
      aimPoint = null;
      faceAlongPath = false;
      if (Math.hypot(dx, dy) >= 1) facing = Math.atan2(dy, dx);
      needsRender = true;
    }
  });

  canvas.addEventListener('pointerup', event => {
    if (touch?.id !== event.pointerId) return;
    if (!touch.dragged && canPlay()) tapMap(event);
    touch = null;
  });

  canvas.addEventListener('pointercancel', event => {
    if (touch?.id === event.pointerId) touch = null;
  });

  async function startRaid(stageId = 1) {
    if (launchButton.disabled || raid) return;
    const chosenFireMode = document.querySelector('input[name="raid-fire-mode"]:checked')?.value === 'manual'
      ? 'manual' : 'auto';
    launchButton.disabled = true;
    try {
      profile.refresh(false);
      const chosenStage = stages[stageId - 1];
      if (!chosenStage || chosenStage.id > profile.unlockedStage) return;
      prepareMap(chosenStage.world);
      const deployment = deploy();
      const issued = await profile.withWriteLock(() => {
        profile.refresh(false);
        if (chosenStage.id > profile.unlockedStage) return null;
        return profile.issueLoadout({ fireMode: chosenFireMode });
      });
      if (!issued) return;
      stage = chosenStage;
      loadout = { weapon: issued.id, pack: issued.packId, armor: issued.armorId };
      raidEquipment = issued;
      try {
        enterRaid(deployment, chosenFireMode);
      } catch (error) {
        await profile.withWriteLock(() => profile.recordExtraction([], null, issued));
        returnToLobby();
        throw error;
      }
    } finally {
      launchButton.disabled = false;
    }
  }

  function enterRaid(deployment, fireMode) {
    const weapon = equipment.weapon[loadout.weapon];
    const pack = equipment.pack[loadout.pack];
    const armor = equipment.armor[loadout.armor];
    exit.point = cellCenter(deployment.exit);
    sites = deployment.lootSites.map(site => ({
      kind: 'search', id: site.id, point: cellCenter(site), objective: Boolean(site.guaranteedItem),
    }));
    objectiveRoom = roomAt(deployment.lootSites.find(site => site.guaranteedItem));
    patrolCones = new WeakMap();
    raid = globalThis.createStationRaid(deployment.lootSites, { capacity: pack.capacity });
    Object.assign(position, cellCenter(world.spawn));
    facing = world.spawn.angle;
    path = [];
    destination = null;
    interaction = null;
    aimPoint = null;
    selectedSlot = -1;
    openGroundId = null;
    faceAlongPath = false;
    touch = null;
    activeFireMode = fireMode;
    autoTarget = -1;
    message = '';
    clock = 0;
    steadyTime = 0;
    combat.equip(weapon, armor);
    combat.configureStage(stage.id, {
      tileSize, spawn: cellCenter(world.spawn), protectedRoute: deployment.protectedRoute,
    });
    combat.reset(deployment.patrols.map(({ x, y, angle }) => ({ ...cellCenter({ x, y }), angle })));
    const slots = Array.from({ length: pack.capacity }, () => {
      const slot = document.createElement('li');
      slot.className = 'inventory-slot';
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'inventory-item';
      const icon = document.createElement('canvas');
      icon.width = 32;
      icon.height = 32;
      icon.hidden = true;
      icon.setAttribute('aria-hidden', 'true');
      button.append(icon);
      slot.append(button);
      return slot;
    });
    inventory.replaceChildren(...slots);
    result.hidden = true;
    resetButton.disabled = false;
    lobby.hide();
    resizeCamera();
    updateHud();
    lastFrame = performance.now();
    needsRender = true;
    scheduleFrame();
  }

  function returnToLobby(section) {
    profile.forfeitWeapon(raidEquipment);
    raid = null;
    raidEquipment = null;
    touch = null;
    if (frameId) cancelAnimationFrame(frameId);
    frameId = 0;
    lobby.show();
    if (section) lobby.open(section);
  }

  function takeFromGround(id, index) {
    if (!raid.pickUp(id, index)) return;
    selectedSlot = -1;
    if (raid.pendingLoot || !raid.ground.some(pile => pile.id === id)) openGroundId = null;
    message = raid.pendingLoot ? 'Pack full. Swap or leave the item.' : 'Picked up dropped loot.';
    updateHud();
    needsRender = true;
  }

  exitButton.addEventListener('click', () => moveTo(exit.point, true, exit));
  resultCollectionButton.addEventListener('click', () => returnToLobby('collection'));
  resultMarketButton.addEventListener('click', () => returnToLobby('inventory'));
  resetButton.addEventListener('click', () => {
    if (!canPlay()) return;
    const lostGear = deployedGearNames();
    const loss = lostGear ? `You will lose your loot and ${lostGear}.` : 'You will lose your loot.';
    if (window.confirm(`Abandon this raid and return to prep? ${loss}`)) returnToLobby();
  });
  resultBriefButton.addEventListener('click', () => returnToLobby());
  retryButton.addEventListener('click', () => {
    returnToLobby();
    startRaid(stage.id);
  });
  inventory.addEventListener('click', event => {
    const slot = event.target.closest('.inventory-slot');
    if (!canPlay() || !slot || raid.action || openGroundId) return;
    const index = Array.from(inventory.children).indexOf(slot);
    if (!raid.bag[index]) return;
    selectedSlot = selectedSlot === index ? -1 : index;
    updateHud();
  });
  groundItems.addEventListener('click', event => {
    const option = event.target.closest('button[data-index]');
    if (canPlay() && openGroundId && option) takeFromGround(openGroundId, Number(option.dataset.index));
  });
  dropButton.addEventListener('click', () => {
    if (!canPlay() || !raid.drop(selectedSlot, cellAt(position))) return;
    selectedSlot = -1;
    message = 'Loot dropped. Select the blue marker to pick it up.';
    updateHud();
    needsRender = true;
  });
  closeLootButton.addEventListener('click', () => {
    selectedSlot = -1;
    openGroundId = null;
    updateHud();
  });
  function finishChoice(slotIndex) {
    if (!canPlay() || !raid.chooseLoot(slotIndex)) return;
    selectedSlot = -1;
    message = 'Loot left on the ground.';
    updateHud();
    needsRender = true;
  }
  replaceButton.addEventListener('click', () => finishChoice(selectedSlot));
  skipButton.addEventListener('click', () => finishChoice(null));

  lobby.refresh();
  new ResizeObserver(resizeCamera).observe(canvas);
})();
