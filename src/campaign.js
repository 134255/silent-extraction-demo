(() => {
  const base = globalThis.stationMap;
  const sectors = [
    {
      maps: ['Night Shift Depot', 'Last Freight Yard', 'Rail Dispatch', 'Holding Passage', 'South Storage Line', 'Sorting Platform', 'Crate Yard', 'Elevated Receiving', 'Return Signal Line', 'Freight Terminus'],
      rooms: ['Tally Room', 'Transfer Store', 'Loading Bay', 'Returns Office', 'Duty Room', 'Packing Store'],
      floors: 'abcdeb',
    },
    {
      maps: ['Heat Exchange', 'Alloy Service Bay', 'Spare Shaft Store', 'Condenser Loop', 'Load Center', 'Return-Line Service', 'Old Power Hall', 'Press Shop', 'Isolated Power Bay', 'Central Power Station'],
      rooms: ['Regulator Room', 'Spare Plant', 'Service Bay', 'Coolant Hold', 'Crew Station', 'Module Store'],
      floors: 'dabecb',
    },
    {
      maps: ['Refraction Lab', 'Lens Inspection', 'Polar Observatory', 'Spectral Survey', 'Night Calibration', 'Old Telescope Array', 'Off-Axis Deck', 'Gimbal Store', 'Stellar Data Center', 'Primary Mirror Control'],
      rooms: ['Filter Room', 'Signal Store', 'Calibration Lab', 'Mirror Bay', 'Observation Deck', 'Spectral Store'],
      floors: 'caebdc',
    },
    {
      maps: ['Sediment Archive', 'Seal Test Bay', 'Cryogenic Nursery', 'Metrology Lab', 'Weathering Chamber', 'Dry Shaft Platform', 'Core Sample Bay', 'Vacuum Hold', 'Threshold Station', 'Isolated Sample Hub'],
      rooms: ['Test Room', 'Metrology Store', 'Sample Room', 'Mixing Bay', 'Monitor Station', 'Isolation Hold'],
      floors: 'bdceab',
    },
    {
      maps: ['Old Route Archive', 'Tape Room', 'Black Box Vault', 'Audio Corridor', 'Dispatch Records', 'Shutdown Logs', 'Comms Data Well', 'Sealed Dossier Vault', 'Final Frame', 'Terminus Records'],
      rooms: ['Index Room', 'Dossier Store', 'Screening Room', 'Retention Bay', 'Reading Room', 'Media Store'],
      floors: 'ebdcab',
    },
  ];
  const objectives = [
    'tag', 'part', 'cargo-loop', 'crate-latch', 'tamper-seal', 'lift-pulley', 'shock-pad', 'shift-ledger', 'cargo-scale', 'packing-router',
    'hex-wrench', 'socket-set', 'seal-strip', 'cold-flux', 'ceramic-bearing', 'pulse-driver', 'bus-terminal', 'fuse-sleeve', 'cell-balance', 'heat-exchanger',
    'filter-disc', 'focus-collar', 'aspheric-lens', 'viewfinder', 'spectral-meter', 'shutter-unit', 'star-filter', 'drift-ocular', 'mirror-relay', 'narrow-decoder',
    'sample-vials', 'reagent-tile', 'pipette-tip', 'gel-puck', 'porous-wafer', 'bio-strip', 'thermal-indicator', 'vacuum-cartridge', 'seed-injector', 'gravity-separator',
    'carbon-paper', 'film-tin', 'cabinet-key', 'label-printer', 'microfiche', 'map-page', 'wax-record', 'dispatch-fold', 'manual-press', 'flight-recorder',
  ];

  const layouts = [
    {
      name: 'Loop',
      size: [33, 30],
      spawn: [4, 26, -Math.PI / 2],
      rooms: [[3, 21, 8, 7], [3, 3, 8, 7], [14, 3, 7, 7], [24, 3, 6, 7], [23, 21, 7, 7], [14, 21, 7, 7]],
      routes: [[[6, 6], [27, 6], [27, 24], [6, 24], [6, 6]]],
    },
    {
      name: 'Twin Corridors',
      size: [38, 24],
      spawn: [4, 4, Math.PI / 2],
      rooms: [[3, 3, 7, 6], [15, 3, 8, 6], [28, 3, 7, 6], [3, 16, 7, 6], [15, 16, 8, 6], [28, 16, 7, 6]],
      routes: [
        [[6, 10], [31, 10]], [[6, 14], [31, 14]],
        [[6, 7], [6, 18]], [[19, 7], [19, 18]], [[31, 7], [31, 18]],
      ],
    },
    {
      name: 'T-Junction',
      size: [29, 31],
      spawn: [11, 27, -Math.PI / 2],
      rooms: [[10, 22, 8, 7], [3, 3, 7, 7], [19, 3, 7, 7], [3, 15, 7, 6], [19, 15, 7, 6], [11, 3, 6, 7]],
      routes: [[[14, 8], [14, 25]], [[6, 8], [6, 12], [22, 12], [22, 8]], [[8, 18], [20, 18]]],
    },
    {
      name: 'Cross Hub',
      size: [31, 30],
      spawn: [12, 26, -Math.PI / 2],
      rooms: [[11, 22, 8, 6], [11, 2, 8, 6], [3, 11, 7, 8], [21, 11, 7, 8], [3, 2, 6, 6], [21, 22, 6, 6], [12, 12, 6, 6]],
      routes: [
        [[14, 5], [14, 24]], [[15, 5], [15, 24]],
        [[7, 14], [24, 14]], [[7, 15], [24, 15]],
        [[6, 6], [6, 14]], [[24, 15], [24, 24]],
      ],
    },
    {
      name: 'Switchbacks',
      size: [38, 27],
      spawn: [4, 4, Math.PI / 2],
      rooms: [[3, 3, 7, 6], [14, 3, 8, 6], [28, 3, 7, 7], [28, 13, 7, 6], [15, 19, 8, 6], [3, 19, 7, 6]],
      routes: [[[6, 6], [31, 6], [31, 16], [19, 16], [19, 22], [6, 22]]],
    },
    {
      name: 'Open Hall',
      size: [37, 30],
      spawn: [3, 3, Math.PI / 2],
      rooms: [[2, 2, 6, 6], [9, 9, 19, 13], [29, 2, 6, 6], [2, 23, 6, 5], [29, 23, 6, 5], [15, 2, 7, 5], [15, 24, 7, 4]],
      routes: [
        [[5, 6], [5, 13], [12, 13]], [[32, 6], [32, 13], [25, 13]],
        [[5, 25], [12, 25], [12, 19]], [[32, 25], [25, 25], [25, 19]],
        [[18, 5], [18, 13]], [[18, 19], [18, 25]],
      ],
      islands: [[12, 10, 3, 2], [22, 10, 3, 3], [11, 16, 4, 2], [20, 16, 4, 2]],
    },
    {
      name: 'Narrow Bridge',
      size: [39, 24],
      spawn: [3, 3, Math.PI / 2],
      rooms: [[2, 2, 7, 7], [2, 15, 7, 7], [11, 7, 7, 10], [22, 7, 7, 10], [30, 2, 7, 7], [30, 15, 7, 7]],
      routes: [
        [[5, 5], [14, 5], [14, 18], [5, 18], [5, 5]],
        [[15, 12], [25, 12]],
        [[33, 5], [25, 5], [25, 18], [33, 18]],
      ],
    },
    {
      name: 'Honeycomb',
      size: [26, 32],
      spawn: [4, 28, -Math.PI / 2],
      rooms: [[3, 24, 6, 6], [11, 24, 6, 6], [18, 23, 6, 6], [2, 15, 7, 6], [11, 14, 7, 7], [19, 13, 5, 7], [3, 6, 7, 6], [13, 3, 7, 7]],
      routes: [
        [[6, 27], [21, 27], [21, 16], [13, 16]],
        [[13, 17], [5, 17], [5, 9], [16, 9], [16, 16]],
        [[5, 18], [5, 26]], [[14, 16], [14, 27]],
      ],
    },
  ];

  const neighbors = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  const themes = ['freight', 'reactor', 'optics', 'lab', 'archive'];

  function makeSelector(id) {
    let seed = Math.imul(id, 2654435761) >>> 0;
    return count => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return Math.floor((seed / 2 ** 32) * count);
    };
  }

  function makeWorld(id, name, objective, sector, theme) {
    if (id === 1) return { ...base, objective, layoutName: 'Twin Wings', theme };

    const index = id - 2;
    const layout = layouts[index % layouts.length];
    const variant = Math.floor(index / layouts.length);
    const choose = makeSelector(id);
    const [width, height] = layout.size;
    const cells = Array.from({ length: height }, () => Array(width).fill(' '));
    const routes = new Set();
    const key = (x, y) => y * width + x;
    const rooms = layout.rooms.map(([x, y, w, h], index) => {
      const floor = sector.floors[index % sector.floors.length];
      for (let row = y; row < y + h; row += 1) {
        for (let column = x; column < x + w; column += 1) cells[row][column] = floor;
      }
      return { name: sector.rooms[index] ?? ['Comms Bay', 'Equipment Room'][index - 6], x, y, w, h, floor };
    });

    for (const route of layout.routes) {
      for (let segment = 1; segment < route.length; segment += 1) {
        let [x, y] = route[segment - 1];
        const [endX, endY] = route[segment];
        const dx = Math.sign(endX - x);
        const dy = Math.sign(endY - y);
        for (;;) {
          if (cells[y][x] === ' ') cells[y][x] = '.';
          routes.add(key(x, y));
          if (x === endX && y === endY) break;
          x += dx;
          y += dy;
        }
      }
    }

    // A single interior cover group leaves a clear circuit around each room.
    for (const room of rooms.slice(1)) {
      if (room.w > 15) continue;
      const x = room.x + 1 + choose(room.w - 3);
      const y = room.y + 1 + choose(room.h - 3);
      const vertical = choose(2) === 0;
      const cover = 'KLTS'[choose(4)];
      for (const [column, row] of [[x, y], [x + Number(!vertical), y + Number(vertical)]]) {
        if (!routes.has(key(column, row))) cells[row][column] = cover;
      }
    }
    for (const [x, y, w, h] of layout.islands ?? []) {
      const cover = 'KTS'[choose(3)];
      for (let row = y; row < y + h; row += 1) {
        for (let column = x; column < x + w; column += 1) {
          if (!routes.has(key(column, row))) cells[row][column] = cover;
        }
      }
    }

    const doorsAndWalls = cells.map((row, y) => row.map((tile, x) => {
      if (tile === '.' && neighbors.some(([dx, dy]) => /^[a-e]$/.test(cells[y + dy]?.[x + dx] ?? ''))) return '+';
      if (tile !== ' ') return tile;
      const touchesInterior = [-1, 0, 1].some(dy => [-1, 0, 1].some(dx => (cells[y + dy]?.[x + dx] ?? ' ') !== ' '));
      return touchesInterior ? '#' : tile;
    }));

    // Extend selected columns and rows to vary distances without opening accidental shortcuts.
    function axis(length, insertions) {
      const repeated = Array(length).fill(1);
      const candidates = Array.from({ length: length - 6 }, (_, index) => index + 3);
      for (let index = 0; index < insertions; index += 1) {
        const [at] = candidates.splice(choose(candidates.length), 1);
        repeated[at] += 1;
      }
      const offsets = [0];
      for (const amount of repeated) offsets.push(offsets.at(-1) + amount);
      return { repeated, offsets, length: offsets.at(-1) };
    }

    const xAxis = axis(width, variant);
    const yAxis = axis(height, variant % 3);
    const flipX = (variant & 1) !== 0;
    const flipY = (variant & 2) !== 0;
    const tiles = doorsAndWalls.flatMap((row, y) => {
      const stretched = row.map((tile, x) => tile.repeat(xAxis.repeated[x])).join('');
      const strip = flipX ? [...stretched].reverse().join('') : stretched;
      return Array(yAxis.repeated[y]).fill(strip);
    });
    if (flipY) tiles.reverse();

    for (const room of rooms) {
      const x = xAxis.offsets[room.x];
      const y = yAxis.offsets[room.y];
      room.w = xAxis.offsets[room.x + room.w] - x;
      room.h = yAxis.offsets[room.y + room.h] - y;
      room.x = flipX ? xAxis.length - x - room.w : x;
      room.y = flipY ? yAxis.length - y - room.h : y;
    }
    const [spawnX, spawnY, angle] = layout.spawn;
    const spawn = {
      x: flipX ? xAxis.length - 1 - xAxis.offsets[spawnX] : xAxis.offsets[spawnX],
      y: flipY ? yAxis.length - 1 - yAxis.offsets[spawnY] : yAxis.offsets[spawnY],
      angle: flipY ? -angle : angle,
    };
    return { ...base, name, objective, layoutName: layout.name, theme, tiles, rooms, spawn };
  }

  globalThis.stationStages = sectors.flatMap((sector, index) => sector.maps.map((name, offset) => {
    const id = index * 10 + offset + 1;
    const objective = objectives[id - 1];
    const paidStep = id - 2;
    const unlockPrice = id === 1 ? 0 : 250 + 110 * paidStep + 25 * paidStep ** 2;
    return { id, name, objective, unlockPrice, world: makeWorld(id, name, objective, sector, themes[index]) };
  }));
})();
