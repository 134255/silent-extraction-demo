globalThis.createStationArt = function createStationArt(world, tileSize, pixelRatio = 1) {
  const { tiles, rooms } = world;
  const background = document.createElement('canvas');
  background.width = tiles[0].length * tileSize * pixelRatio;
  background.height = tiles.length * tileSize * pixelRatio;
  const ground = background.getContext('2d');
  ground.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  ground.imageSmoothingEnabled = false;

  const floors = {
    '.': ['#334450', '#394b57', '#283a46', '#556471'],
    a: ['#394455', '#435065', '#2d3a4b', '#566776'],
    b: ['#344b45', '#3e564d', '#293f3b', '#5a7263'],
    c: ['#504948', '#5c5250', '#413d3d', '#75655c'],
    d: ['#50413e', '#5e4b44', '#433633', '#76564b'],
    e: ['#39495c', '#43576a', '#2b3d50', '#5b7488'],
  };
  const themes = {
    freight: {
      floor: ['#504638', '#6b533c', '#545341', '#654c38', '#615442', '#73573d'],
      wear: '#79664d', seam: '#38342b', marking: '#a6824b',
      wall: ['#3c352c', '#6c5944', '#594938', '#a58664'],
      fixture: ['#413629', '#7a5b3e', '#9d8055', '#c5a46b'],
    },
    reactor: {
      floor: ['#493039', '#57343e', '#623d42', '#4d3f47', '#57323a', '#5c3c49'],
      wear: '#6b4b52', seam: '#312934', marking: '#925b56',
      wall: ['#40303b', '#744a4f', '#5a3c46', '#ac7871'],
      fixture: ['#422932', '#75515b', '#ab6f6c', '#e0a773'],
    },
    optics: {
      floor: ['#293d5a', '#314364', '#394873', '#3e4166', '#304f69', '#3d4b73'],
      wear: '#4c6080', seam: '#26334c', marking: '#6083ac',
      wall: ['#252f47', '#485d7f', '#3a4c6b', '#7e94b8'],
      fixture: ['#24334f', '#485f81', '#7888a9', '#8bbcd1'],
    },
    lab: {
      floor: ['#3b5956', '#46655d', '#50736b', '#456b63', '#45625d', '#416e6b'],
      wear: '#689087', seam: '#324b4a', marking: '#76a397',
      wall: ['#374e4e', '#6b8983', '#526d69', '#a0b6a6'],
      fixture: ['#344c4a', '#839d8e', '#a6bb9c', '#aee0be'],
    },
    archive: {
      floor: ['#503b50', '#63495d', '#593e54', '#55434f', '#664656', '#5d455e'],
      wear: '#735966', seam: '#372b3c', marking: '#876b79',
      wall: ['#3a2e3b', '#6c5468', '#594659', '#a08292'],
      fixture: ['#3e2c3b', '#79545c', '#ad806f', '#bca28b'],
    },
  };
  const theme = Object.hasOwn(themes, world.theme) ? themes[world.theme] : null;
  const props = 'KLTS';

  function rect(ctx, color, x, y, width, height) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, width, height);
  }

  function tileAt(x, y) {
    return tiles[y]?.[x] ?? ' ';
  }

  function roomFloor(x, y) {
    const room = rooms.find(({ x: left, y: top, w, h }) => (
      x >= left && x < left + w && y >= top && y < top + h
    ));
    return room?.floor ?? '.';
  }

  function grain(x, y) {
    return ((x * 8191) ^ (y * 131071) ^ ((x + y) * 40507)) >>> 0;
  }

  function drawVoid(ctx, x, y) {
    rect(ctx, '#151d2b', 0, 0, 16, 16);
    const noise = grain(x, y);
    if (noise % 4 === 0) {
      rect(ctx, '#1b2637', 2, 4, 4, 0.5);
      rect(ctx, '#1e2837', 10, 12, 2, 0.5);
    }
    if (tileAt(x, y + 1) === '#') rect(ctx, '#1e2b3b', 0, 13, 16, 3);
    if (tileAt(x + 1, y) === '#') rect(ctx, '#1c2938', 13, 0, 3, 16);
  }

  function drawFloor(ctx, x, y, palette) {
    const [base, variation, seam, speck] = palette;
    const noise = grain(x, y);
    rect(ctx, noise % 7 === 0 ? variation : base, 0, 0, 16, 16);
    rect(ctx, seam, 0, 15.5, 16, 0.5);
    rect(ctx, seam, 15.5, 0, 0.5, 16);
    rect(ctx, variation, 0.5, 0.5, 14.5, 0.5);
    rect(ctx, variation, 0.5, 1, 0.5, 13.5);

    if (noise % 3 === 0) {
      const scratchX = 2 + (noise % 8);
      const scratchY = 3 + (noise % 10);
      rect(ctx, seam, scratchX, scratchY, 2, 0.5);
      rect(ctx, variation, scratchX + 0.5, scratchY + 0.5, 2, 0.5);
    }
    rect(ctx, speck, 2.5 + (noise % 11), 3 + ((noise >>> 4) % 11), 0.5, 0.5);
    rect(ctx, variation, 2 + ((noise >>> 3) % 10), 2.5 + ((noise >>> 8) % 10), 0.5, 0.5);
    if (tileAt(x, y - 1) === '#') rect(ctx, seam, 0, 0, 16, 2);
    if (tileAt(x - 1, y) === '#') rect(ctx, seam, 0, 0, 2, 16);
  }

  function drawFloorMarkings(ctx, tile, x, y) {
    const { seam, marking } = theme;
    const corridor = tile === '.';
    switch (world.theme) {
      case 'freight': {
        if (!corridor && x % 4 !== 1) return;
        const vertical = tileAt(x, y - 1) === '.' && tileAt(x, y + 1) === '.' &&
          (tileAt(x - 1, y) !== '.' || tileAt(x + 1, y) !== '.');
        if (vertical) {
          rect(ctx, seam, 4, 0, 8, 16);
          rect(ctx, marking, 4, 0, 1, 16);
          rect(ctx, marking, 11, 0, 1, 16);
          if (y % 2 === 0) rect(ctx, marking, 7, 5, 2, 6);
        } else {
          rect(ctx, seam, 0, 5, 16, 7);
          rect(ctx, marking, 0, 5, 16, 1);
          rect(ctx, marking, 0, 11, 16, 1);
          if (x % 2 === 0) rect(ctx, marking, 5, 8, 6, 2);
        }
        break;
      }
      case 'reactor':
        if ((x + y) % 3 !== 0 && !corridor) return;
        rect(ctx, seam, 1, 4, 14, 8);
        rect(ctx, marking, 1, 4, 14, 1);
        for (let vent = 3; vent <= 13; vent += 2) rect(ctx, theme.wear, vent, 6, 1, 5);
        break;
      case 'optics':
        if (x % 2 !== 0 && y % 2 !== 0) return;
        rect(ctx, marking, 0, 8, 6, 0.5);
        rect(ctx, marking, 10, 8, 6, 0.5);
        rect(ctx, marking, 8, 0, 0.5, 6);
        rect(ctx, marking, 8, 10, 0.5, 6);
        if (corridor) rect(ctx, marking, 7.5, 7.5, 1, 1);
        break;
      case 'lab':
        if ((x + y) % 2 !== 0) return;
        rect(ctx, seam, 2, 2, 12, 12);
        rect(ctx, theme.wear, 3, 3, 10, 10);
        rect(ctx, marking, 3, 3, 10, 0.5);
        rect(ctx, marking, 3, 3.5, 0.5, 9.5);
        break;
      case 'archive':
        for (let board = 3; board <= 14; board += 4) {
          rect(ctx, seam, board, 0, 0.5, 16);
          rect(ctx, marking, board + 0.5, 3 + ((x + board) % 5), 0.5, 5 + y % 3);
        }
        if (corridor && y % 3 === 0) rect(ctx, theme.wear, 0, 7, 16, 2);
        break;
    }
  }

  function drawWall(ctx, x, y) {
    const noise = grain(x, y);
    const left = tileAt(x - 1, y);
    const right = tileAt(x + 1, y);
    const above = tileAt(x, y - 1);
    const below = tileAt(x, y + 1);
    const [wallBase, panel, face, glint] = theme?.wall ?? ['#293644', '#506375', '#45596b', '#667e90'];

    rect(ctx, wallBase, 0, 0, 16, 16);
    rect(ctx, panel, 1, 1, 14, 11);
    rect(ctx, face, 1, 5, 14, 6);
    rect(ctx, '#384b5d', 1, 11, 14, 3);
    rect(ctx, '#283948', 0, 14, 16, 2);
    rect(ctx, glint, 1, 1, 14, 0.5);
    rect(ctx, '#394c5f', 1.5, 2, 0.5, 9.5);
    rect(ctx, '#586e7f', 14, 2, 0.5, 9);
    rect(ctx, '#5a7081', 2, 5, 12, 0.5);
    rect(ctx, '#304152', 2, 13.5, 12, 0.5);
    rect(ctx, '#8094a0', 2.5, 2.5, 0.5, 0.5);
    rect(ctx, '#8094a0', 13, 2.5, 0.5, 0.5);

    if (left !== '#') rect(ctx, '#6e8495', 0, 1, 1, 13);
    if (right !== '#') rect(ctx, '#283948', 15, 1, 1, 13);
    if (above === '#') rect(ctx, '#384c60', 1, 0, 14, 2);
    if (below === '#') rect(ctx, face, 1, 11, 14, 5);

    if (noise % 4 === 0) {
      rect(ctx, '#283747', 3, 7.5, 10, 2.5);
      for (let slat = 4; slat < 12.5; slat += 1.5) {
        rect(ctx, '#5c7284', slat, 7.5, 0.5, 2);
      }
      rect(ctx, '#91a6b6', 3.5, 7.5, 0.5, 0.5);
      rect(ctx, '#698291', 12.5, 7.5, 0.5, 0.5);
    }
    if (noise % 11 === 0 && below !== '#') {
      rect(ctx, '#263340', 5, 3, 6, 4);
      rect(ctx, '#d0a174', 6, 4, 4, 2);
      rect(ctx, '#f2c894', 6, 4, 2.5, 0.5);
      rect(ctx, '#89694f', 8.5, 5.5, 1, 0.5);
    }
  }

  function drawDoor(ctx, x, y) {
    const verticalPassage = tileAt(x - 1, y) === '#' || tileAt(x + 1, y) === '#';
    ctx.save();
    if (verticalPassage) {
      ctx.translate(16, 0);
      ctx.rotate(Math.PI / 2);
    }

    rect(ctx, '#263b44', 5, 0, 6, 16);
    rect(ctx, '#466267', 6, 1, 4, 14);
    rect(ctx, '#76908d', 7, 2, 2, 12);
    rect(ctx, '#87a19b', 7, 2, 0.5, 12);
    rect(ctx, '#263b44', 7, 5, 2, 2);
    rect(ctx, '#263b44', 7, 10, 2, 2);
    rect(ctx, theme?.marking ?? '#b6c08b', 6, 1, 4, 1);
    rect(ctx, theme?.marking ?? '#b6c08b', 6, 14, 4, 1);
    rect(ctx, '#d0d39b', 6, 1, 2, 0.5);
    rect(ctx, '#d0d39b', 6, 14, 2, 0.5);
    ctx.restore();
  }

  function drawThemedProp(ctx, tile, x, y) {
    const [shadow, body, trim, accent] = theme.fixture;
    const box = tile === 'K' || tile === 'S';
    const inset = box ? 1 : 0;
    const width = 16 - inset * 2;
    rect(ctx, shadow, 1, 2, 15, 14);
    rect(ctx, shadow, inset, 1, width, 13);
    rect(ctx, body, inset + 1, 2, width - 2, 11);
    rect(ctx, trim, inset, 1, width, 1);
    rect(ctx, shadow, inset + 1, 12, width - 2, 1);

    switch (world.theme) {
      case 'freight':
        for (const strap of [3.5, 11.5]) {
          rect(ctx, shadow, strap, 2, 1.5, 10);
          rect(ctx, trim, strap + 0.5, 3, 0.5, 8);
        }
        rect(ctx, accent, 6, 4, 4, 2);
        if (!box) rect(ctx, trim, 1.5, 8, 13, 1);
        break;
      case 'reactor':
        rect(ctx, shadow, 3, 3, 10, 8);
        for (const pipe of [5, 8, 11]) {
          rect(ctx, trim, pipe, 4, 1, 6);
          rect(ctx, accent, pipe, 4, 1, 1.5);
        }
        if (tile === 'S') {
          rect(ctx, trim, 4, 3, 8, 8);
          rect(ctx, shadow, 5, 4, 6, 6);
          rect(ctx, accent, 7, 5, 2, 4);
        }
        break;
      case 'optics':
        rect(ctx, shadow, 4, 3, 8, 8);
        rect(ctx, trim, 5, 3, 6, 8);
        rect(ctx, trim, 4, 4, 8, 6);
        rect(ctx, shadow, 5, 4, 6, 6);
        rect(ctx, body, 6, 5, 4, 4);
        rect(ctx, accent, 6, 5, 2.5, 1);
        if (!box) {
          rect(ctx, accent, 2, 6, 1, 2);
          rect(ctx, accent, 13, 6, 1, 2);
        }
        break;
      case 'lab':
        rect(ctx, shadow, 3, 3, 10, 8);
        for (let vial = 4; vial <= 10; vial += 3) {
          const height = (vial + x + y) % 2 === 0 ? 3 : 2;
          rect(ctx, trim, vial, 4, 2, 6);
          rect(ctx, body, vial, 5, 2, 1);
          rect(ctx, accent, vial, 10 - height, 2, height);
        }
        if (tile === 'T') rect(ctx, accent, 2, 11, 12, 1);
        break;
      case 'archive':
        rect(ctx, shadow, 2, 3, 12, 8);
        if (tile === 'L') {
          for (let spine = 3; spine < 13; spine += 2.5) {
            const offset = (x + y + Math.floor(spine)) % 2;
            rect(ctx, offset ? trim : accent, spine, 4 + offset, 1.5, 6 - offset);
          }
        } else {
          rect(ctx, trim, 4, 4, 9, 5);
          rect(ctx, accent, 3, 3, 9, 5);
          rect(ctx, body, 4, 5, 6, 0.5);
          rect(ctx, body, 4, 6, 4, 0.5);
        }
        break;
    }
  }

  function drawProp(ctx, tile, x, y) {
    rect(ctx, '#27333a', 1, 2, 15, 14);

    switch (tile) {
      case 'K': {
        rect(ctx, '#285052', 1, 1, 14, 13);
        rect(ctx, '#578078', 2, 2, 12, 9);
        rect(ctx, '#8caaa0', 2, 2, 12, 0.5);
        rect(ctx, '#365f5c', 2, 8, 12, 2);
        for (const strap of [4.5, 10.5]) {
          rect(ctx, '#355957', strap, 2.5, 1, 8.5);
          rect(ctx, '#91a79a', strap, 3, 0.5, 4);
        }
        rect(ctx, '#b9ae79', 6.5, 4, 3.5, 2.5);
        rect(ctx, '#dfcea0', 6.5, 4, 3, 0.5);
        rect(ctx, '#777257', 7, 5, 2, 0.5);
        rect(ctx, '#9eb5a4', 2.5, 3, 0.5, 0.5);
        rect(ctx, '#9eb5a4', 13, 3, 0.5, 0.5);
        rect(ctx, '#203d44', 3, 12, 10, 1);
        break;
      }
      case 'L': {
        rect(ctx, '#455568', 0, 1, 16, 13);
        rect(ctx, '#263646', 1, 3, 14, 9);
        rect(ctx, '#798e9d', 0, 1, 16, 1);
        rect(ctx, '#607887', 0, 8, 16, 1);
        rect(ctx, '#627d88', 0, 13, 16, 1);
        rect(ctx, '#7e7565', 2, 4, 3, 4);
        rect(ctx, '#a19073', 2, 4, 3, 1);
        rect(ctx, '#466a67', 6, 5, 4, 3);
        rect(ctx, '#5c8180', 11, 4, 3, 4);
        rect(ctx, '#a77867', 3, 10, 5, 3);
        rect(ctx, '#819e98', 10, 10, 4, 3);
        rect(ctx, '#af9d7e', 2, 4, 3, 0.5);
        rect(ctx, '#88a9a1', 11, 4, 3, 0.5);
        rect(ctx, '#b5aaa0', 3.5, 11, 2, 0.5);
        rect(ctx, '#c1cdc0', 10.5, 10.5, 2.5, 0.5);
        rect(ctx, '#a8b6b5', 1, 8, 0.5, 0.5);
        rect(ctx, '#a8b6b5', 14.5, 8, 0.5, 0.5);
        break;
      }
      case 'T': {
        rect(ctx, '#524650', 0, 1, 16, 13);
        rect(ctx, '#887567', 1, 2, 14, 9);
        rect(ctx, '#ab947a', 1, 1, 14, 2);
        rect(ctx, '#3c3c46', 2, 3, 6, 5);
        rect(ctx, '#6ab0a9', 3, 4, 4, 3);
        rect(ctx, '#526a6b', 4, 8, 2, 1);
        rect(ctx, '#c1b4a0', 10, 5, 3, 4);
        rect(ctx, '#b5ded0', 3.5, 4.5, 2, 0.5);
        rect(ctx, '#3d837c', 3.5, 5.5, 3, 0.5);
        rect(ctx, '#3d837c', 3.5, 6.5, 1.5, 0.5);
        rect(ctx, '#817873', 10.5, 6, 2, 0.5);
        rect(ctx, '#998b80', 10.5, 7, 1.5, 0.5);
        rect(ctx, '#a48970', 2, 9.5, 6, 0.5);
        rect(ctx, '#665756', 1, 11, 14, 2);
        break;
      }
      case 'S': {
        rect(ctx, '#476774', 1, 1, 14, 13);
        rect(ctx, '#6a8995', 1, 1, 14, 2);
        rect(ctx, '#547680', 2, 3, 12, 9);
        for (let panel = 4; panel < 12; panel += 4) {
          rect(ctx, '#35515d', 3, panel + 2, 10, 0.5);
          rect(ctx, '#334a57', 8.5, panel, 4, 1.5);
          rect(ctx, '#91a6a2', 9, panel, 3, 0.5);
          for (let vent = 3.5; vent < 7; vent += 1) {
            rect(ctx, '#3a5964', vent, panel, 0.5, 1.5);
          }
        }
        if (grain(x, y) % 2 === 0) rect(ctx, '#ce9a72', 12.5, 2, 1, 0.5);
        break;
      }
    }
  }

  function drawCorridorStripe(ctx, x, y) {
    const horizontal = tileAt(x - 1, y) === '.' && tileAt(x + 1, y) === '.';
    const vertical = tileAt(x, y - 1) === '.' && tileAt(x, y + 1) === '.';

    if (horizontal && y % 3 === 0 && x % 3 === 1) {
      rect(ctx, '#536c71', 2, 8, 7, 1);
      rect(ctx, '#688182', 2, 8, 2, 1);
    } else if (vertical && x % 3 === 0 && y % 3 === 1) {
      rect(ctx, '#536c71', 8, 2, 1, 7);
      rect(ctx, '#688182', 8, 2, 1, 2);
    }
  }

  for (let y = 0; y < tiles.length; y += 1) {
    for (let x = 0; x < tiles[y].length; x += 1) {
      const tile = tiles[y][x];
      ground.save();
      ground.translate(x * tileSize, y * tileSize);
      ground.scale(tileSize / 16, tileSize / 16);

      if (tile === '#') {
        drawWall(ground, x, y);
      } else if (tile === ' ') {
        drawVoid(ground, x, y);
      } else {
        const floor = floors[tile] ? tile : roomFloor(x, y);
        const palette = theme
          ? [theme.floor['.abcde'.indexOf(floor)] ?? theme.floor[0], theme.wear, theme.seam, theme.marking]
          : floors[floor] ?? floors['.'];
        drawFloor(ground, x, y, palette);
        if (theme && tile !== '+' && !props.includes(tile)) drawFloorMarkings(ground, tile, x, y);
        if (tile === '+') drawDoor(ground, x, y);
        if (tile === '.' && !theme) drawCorridorStripe(ground, x, y);
        if (props.includes(tile)) {
          if (theme) drawThemedProp(ground, tile, x, y);
          else drawProp(ground, tile, x, y);
        }
      }

      ground.restore();
    }
  }

  const weaponLengths = { pistol: 5.5, smg: 7.5, rifle: 9.5, sniper: 11.5 };

  function drawOfficer(ctx, x, y, angle, now, loadout) {
    const equipment = globalThis.stationEquipment;
    const pack = equipment?.pack[loadout?.pack];
    const armor = equipment?.armor[loadout?.armor];
    const weapon = equipment?.weapon[loadout?.weapon];
    ctx.save();
    ctx.translate(Math.round(x * pixelRatio) / pixelRatio, Math.round(y * pixelRatio) / pixelRatio);
    ctx.rotate(Math.round(angle / (Math.PI / 2)) * (Math.PI / 2));

    rect(ctx, '#151d28', -7.5, -5, 14, 12);
    rect(ctx, '#101923', -5.5, -7, 10.5, 14);
    rect(ctx, '#2a4860', -5, -6, 8.5, 12);
    rect(ctx, '#24394d', -6, -3.5, 7, 7);
    rect(ctx, '#4d697f', -6, -3, 1.5, 6);
    rect(ctx, '#637f91', -5.5, -2.5, 0.5, 3);
    rect(ctx, '#152737', -4, -2.5, 3, 5);
    rect(ctx, '#354e65', -3.5, -2, 2.5, 1.5);
    rect(ctx, '#384f65', -3.5, 0.5, 2.5, 1.5);

    if (pack) {
      const { size } = pack;
      const [body, trim, accent] = pack.palette;
      rect(ctx, '#131e28', -7 - size, -3.5 - size * 0.5, 5 + size, 7 + size);
      rect(ctx, body, -6.5 - size, -3 - size * 0.5, 4 + size, 6 + size);
      rect(ctx, trim, -6.5 - size, -2.5 - size * 0.5, 1, 5 + size);
      rect(ctx, accent, -5.5 - size, -1.5, 1.5, 0.5);
      if (size > 0) rect(ctx, '#253842', -5 - size, 1, 2.5 + size, 1);
    }

    for (const shoulder of [-6, 4]) {
      rect(ctx, '#507a91', -4.5, shoulder, 5, 2.5);
      rect(ctx, '#6a95a7', -3.5, shoulder, 3.5, 0.5);
      rect(ctx, '#385d78', -4.5, shoulder + 2, 4.5, 0.5);
      rect(ctx, '#a4cac4', -2.5, shoulder + 1, 2, 0.5);
      rect(ctx, '#6caaa7', -2.5, shoulder + 1.5, 1.5, 0.5);
      if (armor?.protection) {
        const [body, trim, accent] = armor.palette;
        rect(ctx, body, -4.5, shoulder, 5.5, 2 + armor.protection * 0.5);
        rect(ctx, trim, -4, shoulder + 0.5, 4, 0.5);
        rect(ctx, accent, -3.5, shoulder + 1.5, 2, 0.5);
      }
    }

    rect(ctx, '#9d877e', 2, -3, 5, 6);
    rect(ctx, '#496a84', 0, -4, 5.5, 8);
    rect(ctx, '#5f809a', 0.5, -3.5, 4, 6.5);
    rect(ctx, '#7294a9', 1, -4, 3, 1.5);
    rect(ctx, '#86a6b8', 1.5, -3.5, 2.5, 0.5);
    rect(ctx, '#3b5873', 1.5, 2.5, 3.5, 1);
    rect(ctx, '#253f55', 4.5, -4, 1.5, 8);
    rect(ctx, '#142635', 6, -3, 1, 6);
    rect(ctx, '#91aaa8', 6, -2.5, 0.5, 4.5);
    rect(ctx, '#556879', 5.5, 1.5, 0.5, 1.5);

    rect(ctx, '#ae8e75', 2, 4, 3, 2.5);
    rect(ctx, '#d8b888', 2.5, 4, 2.5, 0.5);
    const [body, trim, accent] = weapon?.palette ?? ['#263b4c', '#749d9d', '#ceeed5'];
    const length = weaponLengths[weapon?.family] ?? 5.5;
    rect(ctx, body, 4.5, 3.5, length, 3);
    rect(ctx, trim, 5, 4, length - 1, 1.5);
    rect(ctx, accent, 5.5, 4, length - 2, 0.5);
    rect(ctx, accent, 3.5 + length, 4, 1, 1.5);
    rect(ctx, '#3d6873', 6.5, 5.5, 2, 0.5);
    if (weapon?.family === 'sniper') rect(ctx, body, 7, 2.5, 3.5, 1);

    ctx.restore();
  }

  function drawPatrol(ctx, x, y, angle, now) {
    ctx.save();
    ctx.translate(Math.round(x * pixelRatio) / pixelRatio, Math.round(y * pixelRatio) / pixelRatio);
    ctx.rotate(Math.round(angle / (Math.PI / 2)) * (Math.PI / 2));

    rect(ctx, '#1d242c', -6.5, -6, 13.5, 12.5);
    rect(ctx, '#463b43', -6, -5.5, 10.5, 11);
    for (const tread of [-5.5, 3.5]) {
      rect(ctx, '#886361', -5.5, tread, 9, 2);
      rect(ctx, '#b38176', -5, tread, 8, 0.5);
      for (let lug = -4; lug < 3; lug += 1.5) {
        rect(ctx, '#5d4a4c', lug, tread + 0.5, 0.5, 1.5);
      }
    }
    rect(ctx, '#b26e63', -4.5, -3.5, 8.5, 7);
    rect(ctx, '#ca806c', -3.5, -3, 6, 1.5);
    rect(ctx, '#e2a088', -3.5, -3, 5.5, 0.5);
    rect(ctx, '#a45b56', -4, 1.5, 7, 1.5);
    rect(ctx, '#633f45', -2, -1, 6.5, 2);
    rect(ctx, '#996464', -2, -1, 4.5, 0.5);
    rect(ctx, '#513c44', -4, 0, 1, 2);
    rect(ctx, '#bb8c74', -3.5, 0.5, 0.5, 0.5);
    rect(ctx, '#583e42', 3.5, -2.5, 3, 5);
    const eyeColor = Math.floor(now / 470) % 4 === 0 ? '#dc9e6b' : '#ffd694';
    rect(ctx, '#a97656', 4, -2, 2, 4);
    rect(ctx, eyeColor, 4.5, -1.5, 1.5, 3);
    rect(ctx, '#f2b178', 5.5, -1, 0.5, 2);

    ctx.restore();
  }

  return { background, drawOfficer, drawPatrol };
};
