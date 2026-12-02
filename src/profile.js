globalThis.createStationProfile = function createStationProfile(storage = null) {
  const catalog = globalThis.stationLoot;
  const equipment = globalThis.stationEquipment;
  const starter = globalThis.stationStartingLoadout;
  const stages = globalThis.stationStages;
  const kinds = Object.keys(starter);
  const key = 'night-shift-station.profile.v2';
  const legacyKey = 'night-shift-station.collection.v1';
  const pending = [];
  const issued = new WeakMap();
  const manualClearBonus = 60;
  let persisted = emptyProfile();
  let state = copy(persisted);
  let saved = false;

  function emptyProfile() {
    return {
      balance: 0,
      unlockedStage: Math.min(1, stages.length),
      completedStages: [],
      inventory: {},
      collected: {},
      owned: Object.fromEntries(kinds.map(kind => [kind, [starter[kind]]])),
      loadout: { ...starter },
    };
  }

  function copy(profile) {
    return {
      balance: profile.balance,
      unlockedStage: profile.unlockedStage,
      completedStages: [...profile.completedStages],
      inventory: { ...profile.inventory },
      collected: { ...profile.collected },
      owned: Object.fromEntries(kinds.map(kind => [kind, [...profile.owned[kind]]])),
      loadout: { ...profile.loadout },
    };
  }

  function parse(raw) {
    try {
      const data = JSON.parse(raw);
      return data && typeof data === 'object' && !Array.isArray(data) ? data : null;
    } catch {
      return null;
    }
  }

  function count(value) {
    return Number.isSafeInteger(value) && value > 0 ? value : 0;
  }

  function decode(data) {
    const profile = emptyProfile();
    profile.balance = count(data.balance);
    const legacyCompletion = Math.min(stages.length, count(data.completedStage));
    const recorded = Array.isArray(data.completedStages) ? data.completedStages : null;
    const legacyUnlocked = recorded ? 1 : legacyCompletion + 1;
    profile.unlockedStage = Math.min(stages.length, Math.max(legacyUnlocked, count(data.unlockedStage)));
    const completed = recorded ?? Array.from({ length: legacyCompletion }, (_, index) => index + 1);
    profile.completedStages = [...new Set(completed.filter(id => count(id) && id <= profile.unlockedStage))]
      .sort((first, second) => first - second);
    for (const [id, item] of Object.entries(catalog)) {
      const amount = count(data.inventory?.[id]);
      const found = count(data.collected?.[id]);
      if (amount) profile.inventory[id] = amount;
      if (found && item.rarity === 'red') profile.collected[id] = found;
    }
    for (const kind of kinds) {
      const owned = data.owned?.[kind];
      if (Array.isArray(owned)) {
        const valid = owned.filter(id => typeof id === 'string' && Object.hasOwn(equipment[kind], id));
        profile.owned[kind] = [...new Set([starter[kind], ...valid])];
      }
      if (profile.owned[kind].includes(data.loadout?.[kind])) profile.loadout[kind] = data.loadout[kind];
    }
    return profile;
  }

  function writePending() {
    if (!storage) return;
    try {
      if (pending.length) {
        storage.setItem(key, JSON.stringify(state));
        persisted = copy(state);
        pending.length = 0;
      }
      saved = true;
    } catch {
      saved = false;
    }
  }

  function apply(profile, operation) {
    if (operation.type === 'purchase-stage') {
      if (operation.stageId !== profile.unlockedStage + 1) return false;
      const stage = stages[operation.stageId - 1];
      if (stage?.id !== operation.stageId || !count(stage.unlockPrice) || profile.balance < stage.unlockPrice) {
        return false;
      }
      profile.balance -= stage.unlockPrice;
      profile.unlockedStage = stage.id;
      return true;
    }

    if (operation.type === 'issue-loadout') {
      let changed = false;
      for (const entry of operation.reservations) {
        const { kind, id } = entry;
        const slot = profile.owned[kind].indexOf(id);
        entry.reserved = slot !== -1;
        if (!entry.reserved) continue;
        profile.owned[kind].splice(slot, 1);
        if (profile.loadout[kind] === id) profile.loadout[kind] = starter[kind];
        changed = true;
      }
      return changed;
    }

    if (operation.type === 'extract') {
      for (const id of operation.items) {
        profile.inventory[id] = Math.min(Number.MAX_SAFE_INTEGER, (profile.inventory[id] ?? 0) + 1);
        if (catalog[id].rarity === 'red') {
          profile.collected[id] = Math.min(Number.MAX_SAFE_INTEGER, (profile.collected[id] ?? 0) + 1);
        }
      }
      const stage = Number.isSafeInteger(operation.stageId) && stages[operation.stageId - 1];
      const cleared = stage && stage.id === operation.stageId && stage.id <= profile.unlockedStage &&
        operation.items.includes(stage.objective);
      operation.manualBonus = cleared && operation.fireMode === 'manual'
        ? Math.min(manualClearBonus, Number.MAX_SAFE_INTEGER - profile.balance) : 0;
      profile.balance += operation.manualBonus;
      if (cleared && !profile.completedStages.includes(stage.id)) {
        profile.completedStages.push(stage.id);
        profile.completedStages.sort((first, second) => first - second);
        if (stage.id === profile.unlockedStage) profile.unlockedStage = Math.min(stages.length, stage.id + 1);
      }
      let changed = operation.items.length > 0;
      for (const { kind, id, reserved } of operation.reservations) {
        // Another tab may have taken this item before a pending reservation could be saved.
        if (!reserved) continue;
        if (profile.owned[kind].includes(id)) {
          const price = equipment[kind][id].price;
          profile.balance = Math.min(Number.MAX_SAFE_INTEGER, profile.balance + price);
        } else {
          profile.owned[kind].push(id);
        }
        if (profile.loadout[kind] === starter[kind]) profile.loadout[kind] = id;
        changed = true;
      }
      return changed;
    }

    if (operation.type === 'sale') {
      let earnings = 0;
      for (const [id, amount] of operation.lines) {
        if ((profile.inventory[id] ?? 0) < amount) return 0;
        earnings += catalog[id].value * amount;
      }
      if (!Number.isSafeInteger(profile.balance + earnings)) return 0;
      for (const [id, amount] of operation.lines) {
        profile.inventory[id] -= amount;
        if (!profile.inventory[id]) delete profile.inventory[id];
      }
      profile.balance += earnings;
      return earnings;
    }

    const { kind, id } = operation;
    const owned = profile.owned[kind];
    if (operation.type === 'equip') {
      if (!owned.includes(id)) return false;
      profile.loadout[kind] = id;
      return true;
    }
    const price = equipment[kind][id].price;
    if (owned.includes(id) || profile.balance < price) return false;
    profile.balance -= price;
    owned.push(id);
    return true;
  }

  function refresh(flush = true) {
    if (!storage) return;
    try {
      const raw = storage.getItem(key);
      const data = parse(raw);
      if (data) persisted = decode(data);
      else if (raw === null) persisted = decode({ inventory: parse(storage.getItem(legacyKey)) });
      state = copy(persisted);
      for (const operation of pending) apply(state, operation);
      if (flush || !pending.length) writePending();
    } catch {
      saved = false;
    }
  }

  async function withWriteLock(operation) {
    const locks = globalThis.navigator?.locks;
    if (!locks) return operation();
    let started = false;
    try {
      return await locks.request(key, () => {
        started = true;
        return operation();
      });
    } catch (error) {
      if (started) throw error;
      return operation();
    }
  }

  function commit(operation) {
    const result = apply(state, operation);
    if (result && storage) {
      pending.push(operation);
      writePending();
    }
    return result;
  }

  function select(type, kind, id) {
    if (!kinds.includes(kind) || !Object.hasOwn(equipment[kind], id)) return false;
    refresh();
    return commit({ type, kind, id });
  }

  function issueGear(fullLoadout, fireMode = 'auto') {
    refresh();
    const { weapon: id, pack: packId, armor: armorId } = state.loadout;
    const deployed = [{ kind: 'weapon', id }];
    if (fullLoadout) deployed.push({ kind: 'pack', id: packId }, { kind: 'armor', id: armorId });
    const reservations = deployed.filter(gear => equipment[gear.kind][gear.id].price > 0);
    if (reservations.length && !commit({ type: 'issue-loadout', reservations })) return null;
    const receipt = Object.freeze(fullLoadout ? { id, packId, armorId } : { id });
    issued.set(receipt, { reservations, fireMode });
    return receipt;
  }

  function settleExtraction(items, stageId = null, receipt) {
    const deployment = issued.get(receipt);
    if (receipt !== undefined && !deployment) return { itemCount: 0, manualBonus: 0 };
    const valid = items.filter(id => Object.hasOwn(catalog, id));
    if (receipt) issued.delete(receipt);
    refresh();
    const operation = {
      type: 'extract', items: valid, stageId, reservations: deployment?.reservations ?? [], fireMode: deployment?.fireMode,
    };
    commit(operation);
    return { itemCount: valid.length, manualBonus: operation.manualBonus };
  }

  refresh();
  return {
    get balance() { return state.balance; },
    get completedStage() { return state.completedStages.at(-1) ?? 0; },
    get completedStages() { return [...state.completedStages]; },
    get unlockedStage() { return state.unlockedStage; },
    get inventory() { return { ...state.inventory }; },
    get collected() { return { ...state.collected }; },
    get loadout() { return { ...state.loadout }; },
    get owned() { return Object.fromEntries(kinds.map(kind => [kind, [...state.owned[kind]]])); },
    get saved() { return saved; },
    refresh,
    withWriteLock,
    issueWeapon: () => issueGear(false),
    issueLoadout: ({ fireMode } = {}) => issueGear(true, fireMode),
    recordExtraction: (items, stageId, receipt) => settleExtraction(items, stageId, receipt).itemCount,
    settleExtraction,
    forfeitWeapon: receipt => issued.delete(receipt),
    sell(id, amount = 1) {
      if (!Object.hasOwn(catalog, id) || !count(amount)) return 0;
      refresh();
      return commit({ type: 'sale', lines: [[id, amount]] });
    },
    sellOrdinary() {
      refresh();
      const lines = Object.entries(state.inventory).filter(([id]) => catalog[id].rarity !== 'red');
      return commit({ type: 'sale', lines });
    },
    purchaseStage(stageId) {
      refresh();
      return commit({ type: 'purchase-stage', stageId });
    },
    purchase: (kind, id) => select('purchase', kind, id),
    equip: (kind, id) => select('equip', kind, id),
  };
};
