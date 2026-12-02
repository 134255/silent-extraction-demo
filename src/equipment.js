(() => {
  const stationEquipment = {
    weapon: {
      'pistol-relay': {
        name: 'Relay P1', family: 'pistol', familyName: 'Pistol', price: 0,
        description: 'Standard-issue sidearm with a steady firing pace.', range: 136, cooldown: 400, damage: 1, pulseSpeed: 400,
        palette: ['#405b70', '#88a8b3', '#a7ecd3'],
        shape: { body: [19, 23], muzzle: 46, feed: [22, 7, 9], accents: [[34, 17, 6, 2], [22, 27, 2, 3]] },
      },
      'pistol-swift': {
        name: 'Swift P2', family: 'pistol', familyName: 'Pistol', price: 320,
        description: 'Fast-firing sidearm for close quarters.', range: 120, cooldown: 315, damage: 1, pulseSpeed: 445,
        palette: ['#5f607a', '#a7a5c5', '#f1c3b7'],
        shape: { body: [16, 21], muzzle: 41, feed: [18, 7, 8], sight: [21, 5, 3], accents: [[26, 16, 2, 5], [31, 16, 2, 5]] },
      },
      'pistol-arc': {
        name: 'Arc P3', family: 'pistol', familyName: 'Pistol', price: 490,
        description: 'Trades a little of the Relay’s reach for a quicker shot.', range: 128, cooldown: 360, damage: 1, pulseSpeed: 410,
        palette: ['#6c554d', '#b59777', '#ffe4a6'],
        shape: { body: [16, 26], muzzle: 49, feed: [19, 8, 10], sight: [35, 4, 2], accents: [[32, 16, 8, 4], [44, 18, 4, 1]] },
      },
      'smg-thread': {
        name: 'Shuttle S1', family: 'smg', familyName: 'SMG', price: 680,
        description: 'A compact automatic for fights inside rooms.', range: 152, cooldown: 240, damage: 2, pulseSpeed: 425,
        palette: ['#33596a', '#73a1aa', '#a9efe6'],
        shape: { body: [15, 29], muzzle: 49, feed: [31, 6, 11], stock: [7, 8, 5], sight: [27, 7, 3], accents: [[35, 17, 6, 2]] },
      },
      'smg-echo': {
        name: 'Echo S2', family: 'smg', familyName: 'SMG', price: 920,
        description: 'Extended range with a quick firing pace.', range: 168, cooldown: 265, damage: 2, pulseSpeed: 480,
        palette: ['#424d6d', '#8397c4', '#d8bbff'],
        shape: { body: [17, 28], muzzle: 57, feed: [29, 9, 8], stock: [8, 9, 8], sight: [36, 5, 3], accents: [[23, 17, 8, 2], [48, 18, 4, 1]] },
      },
      'smg-flicker': {
        name: 'Flicker S3', family: 'smg', familyName: 'SMG', price: 1150,
        description: 'The fastest SMG, with the shortest reach in its class.', range: 144, cooldown: 183, damage: 2, pulseSpeed: 435,
        palette: ['#62574e', '#bd9c77', '#f8d0a1'],
        shape: { body: [14, 27], muzzle: 48, feed: [25, 11, 7], stock: [9, 5, 9], sight: [19, 11, 2], accents: [[31, 16, 2, 5], [35, 16, 2, 5], [39, 16, 2, 5]] },
      },
      'rifle-grid': {
        name: 'Matrix R1', family: 'rifle', familyName: 'Rifle', price: 1090,
        description: 'A balanced mid-range rifle with 3 damage per shot.', range: 192, cooldown: 520, damage: 3, pulseSpeed: 495,
        palette: ['#465c54', '#8cae88', '#d3edaf'],
        shape: { body: [16, 31], muzzle: 58, feed: [29, 8, 9], stock: [5, 11, 7], sight: [28, 6, 4], accents: [[35, 17, 9, 2], [17, 18, 3, 2]] },
      },
      'rifle-current': {
        name: 'Current R2', family: 'rifle', familyName: 'Rifle', price: 1420,
        description: 'Quick follow-up shots while you keep moving.', range: 184, cooldown: 460, damage: 3, pulseSpeed: 535,
        palette: ['#46596d', '#86a9bc', '#a4d8fb'],
        shape: { body: [20, 26], muzzle: 60, feed: [35, 6, 11], stock: [8, 12, 5], sight: [22, 10, 3], accents: [[34, 16, 7, 4], [47, 18, 9, 1]] },
      },
      'rifle-spindle': {
        name: 'Spindle R3', family: 'rifle', familyName: 'Rifle', price: 1880,
        description: 'A heavy pulse rifle that hits harder and fires slower.', range: 208, cooldown: 745, damage: 4, pulseSpeed: 525,
        palette: ['#665646', '#b99565', '#ffd398'],
        shape: { body: [14, 34], muzzle: 62, feed: [32, 11, 9], stock: [4, 10, 10], sight: [24, 12, 4], accents: [[38, 16, 8, 5], [20, 18, 4, 2], [56, 18, 4, 1]] },
      },
      'sniper-meridian': {
        name: 'Meridian N1', family: 'sniper', familyName: 'Sniper', price: 1600,
        description: 'Stop briefly to line up a shot down a long corridor.', range: 224, cooldown: 890, damage: 5, pulseSpeed: 620, steady: 260,
        palette: ['#465263', '#8290aa', '#b4cdeb'],
        shape: { body: [15, 30], muzzle: 61, feed: [33, 7, 6], stock: [5, 10, 8], sight: [25, 14, 5], accents: [[39, 17, 4, 3], [50, 18, 8, 1]] },
      },
      'sniper-zenith': {
        name: 'Zenith N2', family: 'sniper', familyName: 'Sniper', price: 2190,
        description: 'More reach and impact with a longer aiming delay.', range: 232, cooldown: 990, damage: 6, pulseSpeed: 660, steady: 405,
        palette: ['#4a4b63', '#8e86ad', '#e7c8ff'],
        shape: { body: [17, 30], muzzle: 62, feed: [34, 8, 5], stock: [5, 12, 6], sight: [25, 17, 5], accents: [[39, 16, 6, 4], [51, 18, 9, 1]] },
      },
      'sniper-polar': {
        name: 'Polar N3', family: 'sniper', familyName: 'Sniper', price: 2980,
        description: 'The hardest-hitting sniper has the longest delay between shots.', range: 244, cooldown: 1240, damage: 7, pulseSpeed: 710, steady: 610,
        palette: ['#48565c', '#9aa99c', '#e7f9b9'],
        shape: { body: [16, 33], muzzle: 62, feed: [37, 9, 7], stock: [3, 13, 10], sight: [20, 20, 6], accents: [[43, 15, 5, 4], [52, 18, 2, 1], [56, 18, 2, 1], [60, 18, 2, 1]] },
      },
    },
    pack: {
      'pack-field': {
        name: 'Duty Pack', price: 0, description: 'Light issue pack with 3 cargo slots.', capacity: 3,
        size: 0,
        palette: ['#3b6579', '#7198a7', '#a3decf'],
      },
      'pack-frame': {
        name: 'Double Pack', price: 590, description: 'Two front compartments offer 6 cargo slots.', capacity: 6,
        size: 1,
        palette: ['#5c6c57', '#91a384', '#d4e2a7'],
      },
      'pack-cargo': {
        name: 'Cargo Pack', price: 1290, description: 'A larger main compartment and side pouches offer 9 cargo slots.', capacity: 9,
        size: 2,
        palette: ['#745d4b', '#ae987c', '#f3ca9a'],
      },
    },
    armor: {
      'armor-none': {
        name: 'No Armor', price: 0, description: 'Deploy in your standard uniform.', protection: 0,
        palette: ['#3c4e5c', '#526774', '#9db0b8'],
      },
      'armor-lining': {
        name: 'Fiber Vest', price: 450, description: 'Absorbs 1 damage per raid.', protection: 1,
        palette: ['#486878', '#7f9fb0', '#a7e4c8'],
      },
      'armor-ceramic': {
        name: 'Ceramic Vest', price: 1040, description: 'Absorbs 2 damage per raid.', protection: 2,
        palette: ['#58634d', '#8c9a73', '#d2e0a5'],
      },
      'armor-laminate': {
        name: 'Composite Vest', price: 1880, description: 'Absorbs 3 damage per raid.', protection: 3,
        palette: ['#67574f', '#ad907e', '#f5cba3'],
      },
    },
  };

  const startingLoadout = Object.freeze({ weapon: 'pistol-relay', pack: 'pack-field', armor: 'armor-none' });
  const outline = '#192632';
  const lining = '#344653';

  function rect(ctx, color, x, y, width, height) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, width, height);
  }

  function drawWeapon(ctx, { palette, shape }) {
    const [bodyColor, trim, accent] = palette;
    const { body: [x, width], muzzle, feed: [feedX, feedWidth, feedHeight], stock, sight, accents } = shape;
    const right = x + width;
    if (stock) {
      const [left, length, height] = stock;
      rect(ctx, outline, left, 17, length + 1, height + 1);
      rect(ctx, bodyColor, left + 1, 18, length - 1, 3);
      rect(ctx, trim, left + 1, 18, 2, height - 1);
      rect(ctx, lining, left + 2, 21, Math.max(2, length - 4), height - 4);
    }
    rect(ctx, outline, x - 1, 14, width + 2, 10);
    rect(ctx, outline, right, 17, muzzle - right, 4);
    rect(ctx, trim, right, 18, muzzle - right - 1, 1);
    rect(ctx, bodyColor, x, 15, width, 8);
    rect(ctx, trim, x + 1, 15, width - 3, 2);
    rect(ctx, lining, x + 1, 21, width - 2, 2);
    rect(ctx, outline, feedX - 1, 22, feedWidth + 2, feedHeight + 1);
    rect(ctx, bodyColor, feedX, 23, feedWidth, feedHeight - 1);
    rect(ctx, trim, feedX + 1, 23, 1, feedHeight - 2);
    rect(ctx, lining, x + 3, 18, 2, 1);
    if (sight) {
      const [left, length, height] = sight;
      rect(ctx, outline, left - 1, 14 - height, length + 2, height);
      rect(ctx, bodyColor, left, 14 - height, length, 2);
      rect(ctx, trim, left + length - 2, 14 - height, 2, 3);
    }
    for (const [left, top, length, height] of accents) {
      rect(ctx, accent, left, top, length, height);
    }
  }

  function drawPack(ctx, { palette, size }) {
    const [body, trim, accent] = palette;
    const inset = 23 - size * 2;
    const width = 64 - inset * 2;
    rect(ctx, outline, 27, 4, 10, 5);
    rect(ctx, lining, 29, 5, 6, 3);
    rect(ctx, outline, inset - 2, 11, width + 4, 22);
    rect(ctx, outline, inset, 8, width, 27);
    rect(ctx, body, inset, 12, width, 19);
    rect(ctx, trim, inset + 2, 9, width - 4, 7);
    rect(ctx, body, inset + 1, 15, width - 2, 2);
    rect(ctx, lining, inset + 2, 19, width - 4, 13);
    rect(ctx, body, inset + 3, 20, width - 6, 9);
    rect(ctx, accent, 30, 13, 4, 3);
    rect(ctx, trim, inset + 4, 21, width - 8, 1);
    if (size >= 1) {
      rect(ctx, trim, inset, 26, width, 1);
      rect(ctx, accent, 31, 27, 2, 2);
    }
    if (size === 2) {
      rect(ctx, body, inset - 5, 19, 5, 11);
      rect(ctx, body, inset + width, 19, 5, 11);
      rect(ctx, trim, inset - 5, 19, 5, 2);
      rect(ctx, trim, inset + width, 19, 5, 2);
    }
  }

  function drawArmor(ctx, { palette, protection }) {
    const [body, trim, accent] = palette;
    const inset = 22 - protection;
    const width = 64 - inset * 2;
    rect(ctx, outline, inset, 8, width, 25);
    rect(ctx, trim, inset + 1, 6, 5 + protection, 10);
    rect(ctx, trim, inset + width - 6 - protection, 6, 5 + protection, 10);
    rect(ctx, body, inset + 1, 15, width - 2, 16);
    rect(ctx, lining, inset + 4, 17, width - 8, 11);
    rect(ctx, trim, inset + 5, 18, width - 10, 2);
    rect(ctx, body, inset - 2, 22, 4, 6);
    rect(ctx, body, inset + width - 2, 22, 4, 6);
    for (let plate = 0; plate < protection; plate += 1) {
      rect(ctx, accent, 32 - protection * 2 + plate * 4, 24, 3, 2);
    }
  }

  function drawStationEquipment(ctx, kind, id) {
    const gear = stationEquipment[kind]?.[id];
    if (!gear) return;
    ctx.save();
    if (kind === 'weapon') drawWeapon(ctx, gear);
    else if (kind === 'pack') drawPack(ctx, gear);
    else drawArmor(ctx, gear);
    ctx.restore();
  }

  globalThis.stationEquipment = stationEquipment;
  globalThis.stationStartingLoadout = startingLoadout;
  globalThis.drawStationEquipment = drawStationEquipment;
})();
