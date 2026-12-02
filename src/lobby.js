globalThis.createStationLobby = function createStationLobby(profile, { start }) {
  const equipment = globalThis.stationEquipment;
  const { tileSize } = globalThis.stationMap;
  const loot = globalThis.stationLoot;
  const redIds = globalThis.stationRedLoot;
  const stages = globalThis.stationStages;
  const kinds = { weapon: 'Weapons', pack: 'Packs', armor: 'Armor' };
  const families = { pistol: 'Pistol', smg: 'SMG', rifle: 'Rifle', sniper: 'Sniper' };
  const rarityNames = { common: 'Common', uncommon: 'Uncommon', rare: 'Rare', purple: 'Epic', gold: 'Legendary', red: 'Relic' };
  const number = new Intl.NumberFormat('en-US');
  const byId = id => document.getElementById(id);
  const home = byId('station-lobby');
  const raid = byId('raid-screen');
  const launch = byId('launch-raid');
  const stagePicker = byId('lobby-stage-picker');
  const stageNumber = byId('lobby-stage-number');
  const stageName = byId('lobby-stage-name');
  const stageObjective = byId('lobby-stage-objective');
  const wallet = byId('lobby-balance');
  const cargoCount = byId('lobby-cargo-count');
  const redCount = byId('lobby-red-count');
  const saveNote = byId('lobby-save-note');
  const weaponRisk = byId('lobby-weapon-risk');
  const dialog = byId('lobby-dialog');
  const sheetTitle = byId('sheet-title');
  const sheetSummary = byId('sheet-summary');
  const sheetStatus = byId('sheet-status');
  const sheetBody = byId('sheet-body');
  const sheetClose = byId('sheet-close');
  const prepBlueprint = blueprintCanvas('prep-blueprint');
  const stageRequirement = element('section', 'stage-requirement');
  const stageRequirementCopy = element('div', 'stage-requirement-copy');
  const stageBlueprint = element('figure', 'stage-blueprint');
  const stageBlueprintCanvas = blueprintCanvas();
  const stageBlueprintCaption = element('figcaption');
  const stageLayoutName = element('strong');
  const gearCards = home.querySelectorAll('[data-gear]');
  let section = null;
  let kind = 'weapon';
  let family = 'pistol';
  let changing = false;
  let selectedStage;
  let inspectedStage;

  home.querySelector('.prep-radar').replaceWith(prepBlueprint);
  stageBlueprintCaption.append(stageLayoutName, element('span', null, 'Walls and paths'));
  stageBlueprint.append(stageBlueprintCanvas, stageBlueprintCaption);
  stageRequirement.hidden = true;
  stageRequirement.setAttribute('aria-label', 'Stage unlock requirements');
  stageRequirementCopy.setAttribute('aria-live', 'polite');
  sheetBody.before(stageRequirement);

  function element(tag, className, label) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (label !== undefined) node.textContent = label;
    return node;
  }

  function button(label, variant = 'button-quiet') {
    const control = element('button', `button ${variant}`, label);
    control.type = 'button';
    return control;
  }

  function price(value) {
    return `${number.format(value)} UD`;
  }

  function equipmentPreview(type, id, canvas = element('canvas')) {
    canvas.width = 64;
    canvas.height = 40;
    canvas.setAttribute('aria-hidden', 'true');
    globalThis.drawStationEquipment(canvas.getContext('2d'), type, id);
    return canvas;
  }

  function lootPreview(id, locked = false) {
    const canvas = element('canvas');
    canvas.width = 32;
    canvas.height = 32;
    canvas.setAttribute('aria-hidden', 'true');
    globalThis.drawStationLoot(canvas.getContext('2d'), id, { locked });
    return canvas;
  }

  function blueprintCanvas(className) {
    const canvas = element('canvas', className);
    canvas.width = 160;
    canvas.height = 100;
    canvas.setAttribute('aria-hidden', 'true');
    return canvas;
  }

  function drawBlueprint(canvas, stage) {
    if (canvas.dataset.blueprintStage === String(stage.id)) return;
    const context = canvas.getContext('2d');
    const { tiles } = stage.world;
    const columns = tiles[0].length;
    const rows = tiles.length;
    const fit = Math.min((canvas.width - 8) / columns, (canvas.height - 8) / rows);
    const cell = fit < 1 ? fit : Math.floor(fit);
    const left = Math.floor((canvas.width - columns * cell) / 2);
    const top = Math.floor((canvas.height - rows * cell) / 2);
    const colors = { '#': '#8cabb3', '+': '#b6e8d2', '.': '#466671', K: '#142a36', L: '#142a36', T: '#142a36', S: '#142a36' };
    context.clearRect(0, 0, canvas.width, canvas.height);
    for (let y = 0; y < rows; y += 1) {
      for (let x = 0; x < columns; x += 1) {
        const tile = tiles[y][x];
        if (tile === ' ') continue;
        context.fillStyle = colors[tile] ?? '#294855';
        context.fillRect(left + x * cell, top + y * cell, cell, cell);
      }
    }
    canvas.dataset.blueprintStage = String(stage.id);
  }

  function gearStat(type, gear) {
    if (type === 'weapon') return `${gear.familyName} · ${number.format(gear.range / tileSize)} tiles`;
    if (type === 'pack') return `${gear.capacity} slots`;
    return gear.protection ? `Absorbs ${gear.protection} damage` : 'No extra protection';
  }

  function stageLabel(id) {
    return `Stage ${String(id).padStart(2, '0')}`;
  }

  function unlockedStage(id) {
    return stages.find(stage => stage.id === id && stage.id <= profile.unlockedStage);
  }

  function lobbyStage(preferredStage) {
    selectedStage = unlockedStage(preferredStage) ?? unlockedStage(selectedStage?.id) ??
      unlockedStage(profile.unlockedStage) ?? stages[0];
    return selectedStage;
  }

  function renderHome() {
    const stage = lobbyStage();
    const target = loot[stage.objective];
    drawBlueprint(prepBlueprint, stage);
    stageNumber.textContent = stageLabel(stage.id);
    stageName.textContent = stage.name;
    stageObjective.textContent = `Extract ${target.name}`;
    stagePicker.setAttribute('aria-label', `Choose stage. Current stage ${stage.id}, ${stage.name}. Extract ${target.name}.`);
    wallet.textContent = price(profile.balance);
    const count = Object.values(profile.inventory).reduce((sum, amount) => sum + amount, 0);
    cargoCount.textContent = `${number.format(count)} to sell`;
    const collected = profile.collected;
    const unlocked = redIds.filter(id => collected[id] > 0).length;
    redCount.textContent = `${unlocked} / ${redIds.length} collected`;
    saveNote.hidden = profile.saved;

    const loadout = profile.loadout;
    weaponRisk.hidden = Object.entries(loadout).every(([kind, id]) => equipment[kind][id].price === 0);
    for (const card of gearCards) {
      const type = card.dataset.gear;
      const id = loadout[type];
      const gear = equipment[type][id];
      card.querySelector('.gear-card-name').textContent = gear.name;
      card.querySelector('.gear-card-stat').textContent = gearStat(type, gear);
      card.setAttribute('aria-label', `Change gear. Current ${gear.name}.`);
      equipmentPreview(type, id, card.querySelector('canvas'));
    }
  }

  function filters(options, selected, className, key, label) {
    const group = element('div', className);
    group.setAttribute('role', 'group');
    group.setAttribute('aria-label', label);
    for (const [id, name] of Object.entries(options)) {
      const option = button(name);
      option.dataset[key] = id;
      option.setAttribute('aria-pressed', String(id === selected));
      group.append(option);
    }
    return group;
  }

  function renderShop() {
    sheetTitle.textContent = 'Gear Shop';
    sheetSummary.textContent = `Balance ${price(profile.balance)}`;
    sheetBody.append(filters(kinds, kind, 'shop-tabs', 'category', 'Gear type'));
    if (kind === 'weapon') sheetBody.append(filters(families, family, 'weapon-filters', 'family', 'Weapon type'));

    const list = element('ul', 'shop-list');
    const owned = new Set(profile.owned[kind]);
    const equipped = profile.loadout[kind];
    for (const [id, gear] of Object.entries(equipment[kind])) {
      if (kind === 'weapon' && gear.family !== family) continue;
      const row = element('li', 'shop-row');
      row.dataset.equipped = String(id === equipped);
      const info = element('div', 'row-copy');
      info.append(element('h3', null, gear.name), element('p', null, gear.description));
      if (kind === 'weapon') {
        info.append(
          element('p', 'gear-detail', `Range ${number.format(gear.range / tileSize)} tiles`),
          element('p', 'gear-detail', `${gear.damage} damage · ${(gear.cooldown / 1000).toFixed(2)} s between shots`)
        );
      } else {
        info.append(element('p', 'gear-detail', gearStat(kind, gear)));
      }

      const available = owned.has(id);
      const control = available
        ? button(id === equipped ? 'Equipped' : 'Equip', id === equipped ? 'button-quiet' : 'button-exit')
        : button(`Buy ${price(gear.price)}`, 'button-collection');
      control.dataset.action = available ? 'equip' : 'buy';
      control.dataset.id = id;
      control.disabled = id === equipped || (!available && profile.balance < gear.price);
      if (id === equipped) control.setAttribute('aria-label', `${gear.name} equipped`);
      else if (available) control.setAttribute('aria-label', `Equip ${gear.name}`);
      else if (control.disabled) info.append(element('p', 'gear-detail', `Need ${price(gear.price - profile.balance)} more`));
      else control.setAttribute('aria-label', `Buy ${gear.name} for ${price(gear.price)}`);
      row.append(equipmentPreview(kind, id), info, control);
      list.append(row);
    }
    sheetBody.append(list);
  }

  function renderInventory() {
    const inventory = profile.inventory;
    const stock = Object.entries(inventory).filter(([id, count]) => loot[id] && count > 0);
    stock.sort(([left], [right]) => loot[right].value - loot[left].value);
    sheetTitle.textContent = 'Cargo Storage';
    sheetSummary.textContent = `Balance ${price(profile.balance)}`;
    if (!stock.length) {
      sheetBody.append(element('p', 'sheet-empty', 'Storage is empty. Extract loot to sell it here for UD.'));
      return;
    }

    const ordinaryValue = stock.reduce((sum, [id, count]) => sum + (loot[id].rarity === 'red' ? 0 : loot[id].value * count), 0);
    if (ordinaryValue > 0) {
      const bulk = element('div', 'cargo-bulk');
      const sell = button('Sell All Non-Relics', 'button-exit');
      sell.dataset.action = 'sell-ordinary';
      bulk.append(element('span', null, `Non-relic value ${price(ordinaryValue)}`), sell);
      sheetBody.append(bulk);
    }

    const list = element('ul', 'cargo-list');
    for (const [id, count] of stock) {
      const item = loot[id];
      const row = element('li', 'cargo-row');
      row.dataset.rarity = item.rarity;
      const info = element('div', 'row-copy');
      info.append(element('h3', null, item.name), element('p', null, `${rarityNames[item.rarity] ?? 'Loot'} · ×${number.format(count)}`));
      const sell = button(`Sell 1 · ${price(item.value)}`, 'button-quiet');
      sell.dataset.action = 'sell';
      sell.dataset.id = id;
      sell.setAttribute('aria-label', `Sell one ${item.name} for ${price(item.value)}`);
      row.append(lootPreview(id), info, sell);
      list.append(row);
    }
    sheetBody.append(list);
  }

  function renderCollection() {
    const collected = profile.collected;
    const unlocked = redIds.filter(id => collected[id] > 0).length;
    sheetTitle.textContent = 'Relic Collection';
    sheetSummary.textContent = `${unlocked} / ${redIds.length} collected`;
    sheetBody.append(element('p', 'sheet-help', 'Extract relics to add them to your collection. Collection records are kept after a sale.'));
    const exhibits = element('ul', 'red-grid');
    for (const id of redIds) {
      const item = loot[id];
      const count = collected[id] ?? 0;
      const exhibit = element('li', 'red-card');
      exhibit.dataset.unlocked = String(count > 0);
      exhibit.append(lootPreview(id, count === 0), element('h3', null, item.name));
      const note = count > 0 ? `Extracted ×${number.format(count)}` : 'Uncollected';
      exhibit.append(element('p', null, note));
      if (count > 0 && item.description) exhibit.append(element('p', null, item.description));
      exhibits.append(exhibit);
    }
    sheetBody.append(exhibits);
  }

  function showStageRequirement(stage) {
    inspectedStage = stage;
    const available = stage.id <= profile.unlockedStage;
    const completed = profile.completedStages.includes(stage.id);
    const previous = stages[stage.id - 2];
    const condition = available
      ? `Extract with ${loot[stage.objective].name} to clear this stage.`
      : `Or extract ${loot[previous.objective].name} from ${stageLabel(previous.id)}.`;
    const status = completed ? 'Cleared' : available ? 'Ready' : 'Locked';
    stageRequirementCopy.replaceChildren(
      element('strong', 'stage-requirement-title', `${stageLabel(stage.id)} ${stage.name} · ${status}`),
      element('span', 'stage-requirement-detail', condition),
    );
    stageLayoutName.textContent = stage.world.layoutName ?? '';
    stageLayoutName.hidden = !stage.world.layoutName;
    drawBlueprint(stageBlueprintCanvas, stage);
    stageRequirement.replaceChildren(stageRequirementCopy, stageBlueprint);
    if (!available) {
      const next = stage.id === profile.unlockedStage + 1;
      const shortfall = stage.unlockPrice - profile.balance;
      const buy = button(`Unlock ${price(stage.unlockPrice)}`, 'button-collection');
      buy.dataset.action = 'buy-stage';
      buy.dataset.id = stage.id;
      buy.disabled = !next || shortfall > 0;
      buy.setAttribute('aria-label', `Unlock ${stageLabel(stage.id)} for ${price(stage.unlockPrice)}`);
      const actions = element('div', 'stage-requirement-purchase');
      actions.append(buy);
      const note = !next ? 'Unlock in order' : shortfall > 0 ? `Need ${price(shortfall)} more` : '';
      if (note) actions.append(element('span', 'stage-price-note', note));
      stageRequirement.append(actions);
    }
    stageRequirement.hidden = false;
    sheetBody.querySelector('.stage-option[data-inspected]')?.removeAttribute('data-inspected');
    sheetBody.querySelector(`.stage-option[data-stage="${stage.id}"]`)?.setAttribute('data-inspected', '');
  }

  function renderStages() {
    sheetTitle.textContent = 'Choose Stage';
    const actualCompletions = new Set(profile.completedStages);
    sheetSummary.textContent = `${actualCompletions.size} / ${stages.length} cleared · Balance ${price(profile.balance)}`;
    const options = element('div', 'stage-grid');
    options.setAttribute('role', 'group');
    options.setAttribute('aria-label', 'Stage progress');
    for (const stage of stages) {
      const available = stage.id <= profile.unlockedStage;
      const completed = actualCompletions.has(stage.id);
      const status = completed ? 'Cleared' : available ? 'Ready' : 'Locked';
      const option = button('');
      option.classList.add('stage-option');
      option.dataset.stage = stage.id;
      option.dataset.state = completed ? 'complete' : available ? 'available' : 'locked';
      option.setAttribute('aria-pressed', String(stage.id === selectedStage.id));
      const action = available ? status : 'Locked. View unlock requirements.';
      option.setAttribute('aria-label', `${stageLabel(stage.id)} ${stage.name}. ${action}`);
      option.append(element('span', 'stage-option-number', String(stage.id).padStart(2, '0')),
        element('span', 'stage-option-state', status));
      options.append(option);
    }
    sheetBody.append(options);
    showStageRequirement(inspectedStage ?? stages[profile.unlockedStage] ?? selectedStage);
  }

  function renderSheet(note = '') {
    sheetStatus.hidden = !note;
    sheetStatus.textContent = note;
    stageRequirement.hidden = true;
    sheetBody.replaceChildren();
    if (section === 'shop') renderShop();
    else if (section === 'inventory') renderInventory();
    else if (section === 'collection') renderCollection();
    else renderStages();
  }

  function refresh(preferredStage) {
    profile.refresh(false);
    lobbyStage(preferredStage);
    renderHome();
    if (dialog.open) renderSheet();
  }

  function open(nextSection, nextKind = 'weapon') {
    profile.refresh(false);
    renderHome();
    section = nextSection;
    inspectedStage = undefined;
    kind = nextKind;
    family = equipment.weapon[profile.loadout.weapon].family;
    dialog.dataset.section = section;
    renderSheet();
    sheetBody.scrollTop = 0;
    if (!dialog.open) dialog.showModal();
    if (section === 'stages') {
      sheetBody.querySelector('[aria-pressed="true"]')?.scrollIntoView({ block: 'nearest' });
    }
    sheetClose.focus({ preventScroll: true });
  }

  function show(preferredStage) {
    if (dialog.open) dialog.close();
    raid.hidden = true;
    home.hidden = false;
    refresh(preferredStage);
    launch.focus({ preventScroll: true });
  }

  function hide() {
    if (dialog.open) dialog.close();
    home.hidden = true;
    raid.hidden = false;
    raid.querySelector('#map-view').focus({ preventScroll: true });
  }

  function changeShopFilter(control) {
    const { category, family: nextFamily } = control.dataset;
    if (category) kind = category;
    if (nextFamily) family = nextFamily;
    renderSheet();
    const sameFilter = [...sheetBody.querySelectorAll(category ? '[data-category]' : '[data-family]')]
      .find(option => option.dataset.category === category && option.dataset.family === nextFamily);
    sameFilter?.focus({ preventScroll: true });
  }

  async function buyStage(stage, control) {
    let purchased;
    changing = true;
    control.disabled = true;
    try {
      purchased = await profile.withWriteLock(() => profile.purchaseStage(stage.id));
    } finally {
      changing = false;
    }
    if (purchased) lobbyStage(stage.id);
    renderHome();
    if (!dialog.open || section !== 'stages') return;
    if (!purchased) {
      renderSheet('Check your balance and stage progress.');
      (stageRequirement.querySelector('button:not(:disabled)') ?? sheetClose).focus({ preventScroll: true });
      return;
    }
    dialog.close();
    stagePicker.focus({ preventScroll: true });
  }

  dialog.addEventListener('click', async event => {
    const control = event.target.closest('button');
    if (!control || control.disabled || changing) return;
    const { action, id, category, family: nextFamily } = control.dataset;
    if (section === 'stages') {
      const stage = stages[Number(action === 'buy-stage' ? id : control.dataset.stage) - 1];
      if (!stage) return;
      if (action === 'buy-stage') {
        await buyStage(stage, control);
        return;
      }
      if (stage.id > profile.unlockedStage) {
        showStageRequirement(stage);
        return;
      }
      selectedStage = stage;
      renderHome();
      dialog.close();
      stagePicker.focus({ preventScroll: true });
      return;
    }
    if (category || nextFamily) {
      changeShopFilter(control);
      return;
    }
    if (!action) return;
    const currentKind = kind;
    const currentSection = section;
    let note;
    changing = true;
    try {
      note = await profile.withWriteLock(() => {
        if (action === 'buy') {
          const name = equipment[currentKind][id].name;
          return profile.purchase(currentKind, id) ? `Bought ${name}. Equip it for your next raid.` : 'Already owned or insufficient UD.';
        }
        if (action === 'equip') {
          return profile.equip(currentKind, id) ? `Equipped ${equipment[currentKind][id].name}.` : 'Buy this gear before equipping it.';
        }
        const earned = action === 'sell' ? profile.sell(id) : profile.sellOrdinary();
        return earned > 0 ? `Sold loot for ${price(earned)}.` : 'No loot to sell.';
      });
    } finally {
      changing = false;
    }
    renderHome();
    if (!dialog.open || kind !== currentKind || section !== currentSection) return;
    renderSheet(note);
    const followupAction = action === 'buy' ? 'equip' : action;
    const followup = [...sheetBody.querySelectorAll('button[data-action]')].find(option =>
      option.dataset.action === followupAction && option.dataset.id === id && !option.disabled);
    (followup ?? sheetClose).focus({ preventScroll: true });
  });

  for (const control of home.querySelectorAll('[data-open]')) {
    control.addEventListener('click', () => open(control.dataset.open));
  }
  for (const card of gearCards) {
    card.addEventListener('click', () => open('shop', card.dataset.gear));
  }
  launch.addEventListener('click', () => start(lobbyStage().id));

  renderHome();
  return { show, hide, open, refresh };
};
