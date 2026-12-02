globalThis.createStationRaid = function createStationRaid(lootSites, {
  capacity = 3,
  duration = 180_000,
  random = Math.random,
} = {}) {
  const rollLoot = globalThis.rollStationLoot;
  const searchDuration = 1000;
  const exitDuration = 2000;
  const sites = new Map(lootSites.map(site => [site.id, site]));
  const searched = new Set();
  const piles = new Map();
  const pending = [];
  let state = 'active';
  let failure = null;
  let remaining = duration;
  let bag = [];
  let action = null;

  function begin(kind, siteId = null) {
    if (state !== 'active' || action || pending.length) return false;
    if (kind !== 'search' && kind !== 'exit') return false;
    if (kind === 'search' && (!sites.has(siteId) || searched.has(siteId))) return false;
    const duration = kind === 'search' ? searchDuration : exitDuration;
    action = { kind, siteId, duration, elapsed: 0 };
    return true;
  }

  function tick(elapsedMs, interrupted = false, simulatedMs = elapsedMs) {
    if (state !== 'active') return null;
    const channelStep = Math.min(elapsedMs, simulatedMs);
    const timeToFinish = action ? action.duration - action.elapsed : Infinity;
    const wallTimeToFinish = elapsedMs - channelStep + timeToFinish;
    const exitsBeforeDeadline = action?.kind === 'exit' && !interrupted &&
      timeToFinish <= channelStep && wallTimeToFinish < remaining;
    if (exitsBeforeDeadline) {
      remaining -= wallTimeToFinish;
      action = null;
      piles.clear();
      state = 'extracted';
      return 'extracted';
    }
    remaining = Math.max(0, remaining - elapsedMs);
    if (remaining === 0) {
      fail('timeout');
      return 'timeout';
    }
    if (!action) return null;
    if (action.kind === 'exit' && interrupted) {
      cancel();
      return 'interrupted';
    }
    action.elapsed += channelStep;
    if (action.elapsed < action.duration) return null;

    const { siteId } = action;
    action = null;
    searched.add(siteId);
    const site = sites.get(siteId);
    const items = site.items ? [...site.items] : Array.from({ length: site.draws }, () => rollLoot(random));
    if (site.guaranteedItem) items.unshift(site.guaranteedItem);
    const space = capacity - bag.length;
    bag = [...bag, ...items.slice(0, space)];
    pending.push(...items.slice(space).map(item => ({ item, x: site.x, y: site.y })));
    return 'searched';
  }

  function cancel() {
    const cancelled = action !== null;
    action = null;
    return cancelled;
  }

  function hasSlot(items, index) {
    return Number.isInteger(index) && index >= 0 && index < items.length;
  }

  function putOnGround(item, x, y) {
    const id = `${x},${y}`;
    let pile = piles.get(id);
    if (!pile) {
      pile = { id, x, y, items: [] };
      piles.set(id, pile);
    }
    pile.items.push(item);
  }

  function drop(slotIndex, cell) {
    if (state !== 'active' || action || pending.length || !hasSlot(bag, slotIndex)) return false;
    if (!Number.isSafeInteger(cell?.x) || !Number.isSafeInteger(cell?.y)) return false;
    putOnGround(bag[slotIndex], cell.x, cell.y);
    bag = bag.filter((_, index) => index !== slotIndex);
    return true;
  }

  function pickUp(pileId, itemIndex) {
    if (state !== 'active' || action || pending.length) return false;
    const pile = piles.get(pileId);
    if (!pile || !hasSlot(pile.items, itemIndex)) return false;

    const [item] = pile.items.splice(itemIndex, 1);
    if (!pile.items.length) piles.delete(pileId);
    if (bag.length < capacity) {
      bag = [...bag, item];
    } else {
      pending.push({ item, x: pile.x, y: pile.y });
    }
    return true;
  }

  function chooseLoot(slotIndex) {
    if (state !== 'active' || !pending.length) return false;
    if (slotIndex !== null && !hasSlot(bag, slotIndex)) return false;

    const { item, x, y } = pending.shift();
    if (slotIndex === null) {
      putOnGround(item, x, y);
    } else {
      putOnGround(bag[slotIndex], x, y);
      bag = bag.map((stored, index) => index === slotIndex ? item : stored);
    }
    return true;
  }

  function fail(reason = 'health') {
    if (state !== 'active') return false;
    state = 'failed';
    failure = reason;
    bag = [];
    pending.length = 0;
    piles.clear();
    cancel();
    return true;
  }

  return {
    get state() { return state; },
    get failure() { return failure; },
    get remaining() { return remaining; },
    get bag() { return bag; },
    get ground() {
      return Array.from(piles.values(), pile => ({ ...pile, items: [...pile.items] }));
    },
    get pendingLoot() { return pending[0]?.item ?? null; },
    get action() {
      if (!action) return null;
      const { kind, siteId, elapsed, duration } = action;
      return { kind, siteId, progress: elapsed / duration };
    },
    begin,
    tick,
    cancel,
    drop,
    pickUp,
    chooseLoot,
    isSearched: siteId => searched.has(siteId),
    fail,
  };
};
