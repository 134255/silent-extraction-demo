(() => {
  const ordinaryGroups = {
    maintenance: [
      ['part', 'Signal Component', 'Component', 'common', 70],
      ['hex-wrench', 'Folding Hex Wrench', 'Hex Wrench', 'common', 50],
      ['socket-set', 'Mini Socket Set', 'Socket Set', 'uncommon', 140],
      ['zero-gauge', 'Magnetic Calibration Gauge', 'Cal Gauge', 'rare', 385],
      ['seal-strip', 'Pressure Seal Tape', 'Seal Tape', 'common', 55],
      ['cold-flux', 'Low-Temp Solder Flux', 'Flux', 'common', 80],
      ['ceramic-bearing', 'Ceramic Bearing', 'Bearing', 'uncommon', 175],
      ['balance-rotor', 'Precision Rotor', 'Rotor', 'rare', 350],
      ['pulse-driver', 'Pulse Driver', 'Pulse Driver', 'uncommon', 210],
      ['field-toolkit', 'Station Repair Kit', 'Repair Kit', 'purple', 650],
    ],
    cargo: [
      ['tag', 'Cargo Tag', 'Cargo Tag', 'uncommon', 150],
      ['cargo-loop', 'Loop Tie-Down', 'Tie-Down', 'common', 45],
      ['crate-latch', 'Spring Crate Latch', 'Latch', 'common', 55],
      ['tamper-seal', 'Lead Cargo Seal', 'Lead Seal', 'common', 70],
      ['lift-pulley', 'Load Pulley', 'Pulley', 'uncommon', 165],
      ['shock-pad', 'Shock-Absorbing Pallet', 'Shock Pallet', 'common', 90],
      ['cargo-scale', 'Portable Freight Scale', 'Freight Scale', 'rare', 300],
      ['shift-ledger', 'Zone Shipping Ledger', 'Ledger', 'common', 90],
      ['packing-router', 'Sorting Diverter', 'Diverter', 'rare', 425],
      ['mag-rail', 'Maglev Rail Segment', 'Maglev Rail', 'purple', 705],
    ],
    signal: [
      ['core', 'Lattice Core', 'Lattice Core', 'rare', 505],
      ['jack-sleeve', 'Signal Jack Sleeve', 'Jack Sleeve', 'common', 65],
      ['coil-spool', 'Shielded Wire Spool', 'Wire Spool', 'common', 110],
      ['mic-probe', 'Vibration Probe', 'Probe', 'uncommon', 155],
      ['pager', 'Duty Pager', 'Pager', 'uncommon', 200],
      ['timing-crystal', 'Timing Crystal', 'Crystal', 'uncommon', 215],
      ['fog-beacon', 'Fog Beacon', 'Beacon', 'rare', 320],
      ['mirror-relay', 'Mirror Relay', 'Relay', 'rare', 435],
      ['narrow-decoder', 'Narrowband Decoder', 'Decoder', 'purple', 805],
      ['deep-link', 'Deep-Space Uplink', 'Uplink', 'gold', 1400],
    ],
    optics: [
      ['filter-disc', 'Polarizing Filter', 'Polarizer', 'common', 100],
      ['lens-cloth', 'Lint-Free Lens Cloth', 'Lens Cloth', 'common', 55],
      ['focus-collar', 'Focus Ring', 'Focus Ring', 'common', 85],
      ['tripod-shoe', 'Folding Tripod Mount', 'Tripod Mount', 'common', 95],
      ['aspheric-lens', 'Aspheric Lens', 'Lens', 'uncommon', 175],
      ['viewfinder', 'Offset Viewfinder', 'Viewfinder', 'rare', 335],
      ['spectral-meter', 'Handheld Spectrometer', 'Spectrometer', 'purple', 755],
      ['shutter-unit', 'Quiet Shutter Assembly', 'Shutter', 'rare', 400],
      ['star-filter', 'Deep-Sky Filter Set', 'Sky Filters', 'uncommon', 225],
      ['drift-ocular', 'Thermal Drift Corrector', 'Corrector', 'rare', 465],
    ],
    lab: [
      ['sample-vials', 'Graduated Vials', 'Vials', 'common', 75],
      ['reagent-tile', 'Corrosion-Resistant Reaction Dish', 'Reaction Dish', 'common', 90],
      ['pipette-tip', 'Pipette Tip Box', 'Pipette Tips', 'common', 70],
      ['gel-puck', 'Sealed Gel Block', 'Gel Block', 'common', 115],
      ['porous-wafer', 'Porous Ceramic Wafer', 'Ceramic Wafer', 'uncommon', 155],
      ['bio-strip', 'Gas Indicator Strip', 'Gas Strip', 'uncommon', 185],
      ['thermal-indicator', 'Heat-Sensitive Tracer', 'Heat Tracer', 'rare', 300],
      ['gravity-separator', 'Gradient Centrifuge Core', 'Spinner Core', 'purple', 835],
      ['vacuum-cartridge', 'Inert Vacuum Canister', 'Vacuum Can', 'rare', 405],
      ['seed-injector', 'Precision Seeding Wheel', 'Seed Wheel', 'uncommon', 225],
    ],
    provisions: [
      ['heat-patch', 'Quick Heat Patch', 'Heat Patch', 'common', 50],
      ['steel-mug', 'Insulated Steel Mug', 'Steel Mug', 'common', 65],
      ['sleep-mask', 'Blackout Sleep Mask', 'Sleep Mask', 'common', 55],
      ['mag-lamp', 'Magnetic Work Light', 'Work Light', 'uncommon', 135],
      ['water-fiber', 'Fiber Water Filter', 'Water Filter', 'uncommon', 160],
      ['meal-slab', 'Night Shift Ration', 'Ration', 'common', 95],
      ['med-pouch', 'First Aid Pouch', 'First Aid', 'rare', 280],
      ['coil-blanket', 'Heated Blanket', 'Heat Blanket', 'rare', 325],
      ['sealed-brew', 'Wax-Sealed Coffee Tin', 'Coffee Tin', 'uncommon', 170],
      ['hydration-pack', 'Hydration Capsule', 'Water Capsule', 'purple', 600],
    ],
    archive: [
      ['carbon-paper', 'Carbon Copy Paper', 'Carbon Paper', 'common', 45],
      ['film-tin', 'Film Canister', 'Film Can', 'common', 100],
      ['cabinet-key', 'Cabinet Key Bit', 'Key Bit', 'common', 60],
      ['label-printer', 'Embossing Label Maker', 'Label Maker', 'uncommon', 170],
      ['microfiche', 'Archive Microfiche', 'Microfiche', 'uncommon', 200],
      ['map-page', 'Old Route Survey', 'Route Map', 'uncommon', 230],
      ['wax-record', 'Original Wax Recording', 'Wax Record', 'rare', 345],
      ['dispatch-fold', 'Sealed Dispatch Log', 'Dispatch Log', 'rare', 415],
      ['manual-press', 'Hand-Cut Lead Type Tray', 'Type Tray', 'purple', 670],
      ['flight-recorder', 'Maiden Flight Data Pod', 'Data Pod', 'gold', 1650],
    ],
    survey: [
      ['survey-stake', 'Ground Survey Stake', 'Survey Stake', 'common', 50],
      ['angle-card', 'Reflective Angle Card', 'Angle Card', 'common', 60],
      ['wind-flag', 'Low-Pressure Wind Flag', 'Wind Flag', 'common', 80],
      ['chalk-canister', 'Dustless Marking Chalk', 'Chalk Can', 'common', 90],
      ['trace-pod', 'Sand Sample Pod', 'Sample Pod', 'uncommon', 145],
      ['level-plate', 'Folding Level Plate', 'Level Plate', 'uncommon', 180],
      ['wind-probe', 'Cold-Weather Anemometer', 'Wind Probe', 'rare', 285],
      ['echo-sonde', 'Echo Rangefinder', 'Rangefinder', 'rare', 370],
      ['seismic-puck', 'Microseismic Sensor', 'Seismic Puck', 'purple', 765],
      ['route-station', 'Survey Station Core', 'Survey Core', 'purple', 1000],
    ],
    power: [
      ['bus-terminal', 'Circuit Terminal Lug', 'Terminal Lug', 'common', 50],
      ['fuse-sleeve', 'Fast-Blow Fuse Sleeve', 'Fuse Sleeve', 'common', 75],
      ['coolant-pack', 'Coolant Refill Pouch', 'Coolant Pouch', 'common', 110],
      ['wire-loom', 'Flexible Wire Loom', 'Wire Loom', 'uncommon', 130],
      ['graphite-contact', 'Graphite Contact', 'Contact', 'uncommon', 195],
      ['cell-balance', 'Cell Balancer Board', 'Cell Balancer', 'uncommon', 240],
      ['heat-exchanger', 'Titanium Heat Exchanger', 'Heat Exchanger', 'rare', 445],
      ['inverter-block', 'Regulated Inverter Block', 'Inverter', 'rare', 520],
      ['stator-assembly', 'Magnetic Stator Assembly', 'Stator', 'purple', 930],
      ['isolated-battery', 'Multi-Stage Isolated Battery', 'Isolated Cell', 'gold', 2200],
    ],
  };
  const ordinaryItems = Object.values(ordinaryGroups).flat();
  const ordinaryModelById = new Map(Object.entries(ordinaryGroups).flatMap(([model, items]) =>
    items.map(([id]) => [id, model])));

  const redItems = [
    ['dawn-chronograph', 'Dawn Chronograph', 'Chronograph', 6850, 'This copper-cased instrument set the time for the first train after the station opened.'],
    ['polar-prism', 'Midnight Sun Prism', 'Sun Prism', 8950, 'It recorded a full night of polar daylight. Its facets still hold different shades of light.'],
    ['orbit-miniature', 'Prototype Orrery', 'Orrery', 11000, 'The researchers left this working orbital model behind when they moved out. A number is etched by hand into its silver ring.'],
    ['ember-memory', 'Ember Memory Case', 'Memory Case', 8350, 'Beneath the scorched shell, the last shift recording is still intact.'],
    ['silent-song-cylinder', 'Still Sea Music Cylinder', 'Music Cylinder', 7500, 'The night dispatchers used to take turns keeping it. Its winding knob only turns one way.'],
    ['aurora-seed', 'Aurora Seed Pod', 'Seed Pod', 11600, 'The last experimental pod in cold storage. Its leaf veins are still visible in the dark.'],
    ['first-shift-medal', 'First Shift Medal', 'Shift Medal', 6500, 'An enamel medal worn by the first duty crew. Its ribbon is stitched in blue and gray.'],
    ['folded-star-chart', 'Folded Star Chart', 'Star Chart', 9700, 'A hand-drawn chart in three panels. It still marks three decommissioned relays.'],
    ['starlight-lantern', 'Starlight Lantern', 'Star Lantern', 12450, 'Once mounted on the nose of the test carrier. Its four red panes can still gather faint light.'],
    ['comet-fossil', 'Comet-Tail Fossil', 'Comet Fossil', 14000, 'The white spiral inside belongs to an unidentified shell. The sample label shows only the year it was collected.'],
  ];

  const regularTiers = [
    ['common', 0.45],
    ['uncommon', 0.75],
    ['rare', 0.91],
    ['purple', 0.98],
    ['gold', 1],
  ].map(([rarity, maximum], index, tiers) => ({
    minimum: tiers[index - 1]?.[1] ?? 0,
    maximum,
    ids: ordinaryItems.filter(([, , , quality]) => quality === rarity).map(([id]) => id),
  }));
  const redIds = Object.freeze(redItems.map(([id]) => id));
  const catalog = Object.freeze(Object.fromEntries([
    ...ordinaryItems.map(([id, name, label, rarity, value]) =>
      [id, Object.freeze({ name, label, rarity, value, initial: label[0] })]),
    ...redItems.map(([id, name, label, value, description]) =>
      [id, Object.freeze({ name, label, rarity: 'red', value, initial: label[0], description })]),
  ]));

  // The models share a 32-pixel grid. Each layer specifies a color and its pixel rectangles.
  const redModels = {
    'dawn-chronograph': [
      ['#251e28', [12, 2, 8, 3], [9, 4, 14, 3], [6, 7, 20, 15], [9, 22, 14, 3], [3, 24, 26, 5]],
      ['#77494a', [12, 3, 8, 2], [10, 5, 12, 2], [7, 8, 18, 12], [10, 20, 12, 4], [4, 25, 24, 2]],
      ['#bc805b', [11, 5, 10, 2], [8, 8, 16, 11], [11, 19, 10, 3], [6, 25, 20, 2]],
      ['#e7b27b', [11, 7, 10, 1], [9, 9, 14, 9], [10, 18, 12, 1], [5, 25, 21, 1]],
      ['#283849', [11, 9, 10, 10], [10, 11, 12, 6], [12, 19, 8, 1], [6, 27, 2, 1], [24, 27, 2, 1]],
      ['#416372', [12, 10, 8, 8], [11, 12, 10, 4]],
      ['#e8d1aa', [15, 10, 2, 1], [12, 13, 1, 2], [19, 13, 1, 2], [15, 17, 2, 1], [15, 12, 1, 3], [16, 14, 3, 1]],
      ['#fb9782', [15, 14, 2, 2], [13, 21, 6, 1], [15, 3, 2, 1]],
    ],
    'polar-prism': [
      ['#1f1d3d', [13, 2, 6, 3], [11, 4, 10, 4], [8, 7, 16, 4], [6, 10, 20, 9], [8, 19, 16, 5], [11, 24, 10, 4], [14, 28, 4, 2]],
      ['#654998', [13, 3, 6, 3], [11, 6, 11, 4], [8, 10, 16, 9], [10, 19, 12, 5], [13, 24, 6, 3], [15, 27, 2, 2]],
      ['#a661a6', [17, 4, 2, 6], [17, 10, 5, 4], [17, 14, 7, 5], [17, 19, 5, 4], [17, 23, 3, 2]],
      ['#448da9', [14, 4, 3, 4], [12, 7, 5, 4], [10, 10, 7, 3], [9, 13, 8, 4], [11, 17, 6, 4], [13, 21, 4, 4], [15, 25, 2, 3]],
      ['#80cdda', [14, 5, 2, 3], [12, 8, 4, 3], [10, 11, 6, 3], [10, 14, 4, 3], [12, 17, 3, 3], [14, 20, 2, 2]],
      ['#efaccc', [18, 9, 1, 4], [21, 13, 1, 2], [22, 16, 1, 3], [20, 19, 1, 2], [18, 22, 1, 2]],
      ['#d7f0e7', [14, 7, 1, 3], [12, 10, 2, 1], [11, 13, 3, 1], [14, 14, 2, 1], [16, 15, 3, 1], [15, 17, 2, 1]],
    ],
    'orbit-miniature': [
      ['#1a233d', [11, 6, 10, 3], [8, 8, 16, 12], [11, 20, 10, 2], [13, 22, 6, 4], [8, 26, 16, 3]],
      ['#2d456e', [11, 7, 10, 3], [9, 10, 14, 9], [11, 19, 10, 2], [14, 21, 4, 5], [9, 27, 14, 1]],
      ['#516f95', [11, 8, 8, 3], [10, 11, 9, 7], [13, 17, 5, 3], [14, 25, 4, 2]],
      ['#80b89f', [11, 10, 4, 2], [10, 12, 7, 2], [13, 14, 4, 2], [15, 16, 4, 2], [18, 15, 3, 2], [17, 18, 2, 1]],
      ['#93675c', [3, 20, 6, 3], [8, 19, 5, 3], [12, 17, 6, 3], [17, 15, 6, 3], [22, 13, 5, 3], [26, 11, 3, 3]],
      ['#e9bf92', [3, 21, 5, 1], [8, 20, 4, 1], [12, 18, 5, 1], [17, 16, 5, 1], [22, 14, 4, 1], [26, 12, 3, 1], [10, 27, 11, 1]],
      ['#f6e4ba', [24, 4, 3, 3], [25, 3, 1, 5], [4, 19, 1, 2], [12, 9, 3, 1]],
    ],
    'ember-memory': [
      ['#271a24', [7, 5, 4, 5], [6, 8, 6, 5], [5, 12, 22, 2], [3, 14, 26, 10], [5, 24, 22, 3]],
      ['#683039', [8, 6, 2, 7], [6, 13, 20, 2], [4, 15, 24, 8], [6, 23, 20, 3]],
      ['#a54c44', [5, 15, 22, 2], [5, 17, 4, 6], [24, 17, 3, 6], [7, 23, 19, 2]],
      ['#44313b', [9, 17, 15, 6], [7, 14, 2, 3], [25, 19, 3, 3], [7, 23, 2, 3], [24, 23, 2, 3]],
      ['#542931', [10, 18, 12, 4], [6, 18, 2, 3], [23, 14, 2, 2]],
      ['#e67a4f', [10, 19, 2, 2], [12, 18, 2, 2], [14, 19, 2, 2], [16, 20, 2, 2], [18, 19, 2, 2], [20, 18, 2, 2]],
      ['#f7c18a', [11, 17, 8, 1], [12, 19, 1, 1], [17, 20, 1, 1], [20, 19, 1, 1], [9, 6, 1, 2], [6, 16, 1, 1], [26, 16, 1, 1]],
    ],
    'silent-song-cylinder': [
      ['#192927', [5, 9, 4, 3], [8, 8, 17, 4], [25, 10, 3, 3], [4, 11, 25, 12], [6, 23, 20, 3], [3, 15, 2, 5]],
      ['#265459', [6, 10, 20, 14], [5, 12, 22, 10], [5, 23, 4, 2], [23, 23, 3, 2]],
      ['#418879', [7, 11, 18, 12], [6, 13, 20, 7]],
      ['#67a99b', [8, 11, 15, 2], [8, 14, 17, 2], [8, 18, 17, 1], [9, 21, 16, 1]],
      ['#425852', [5, 13, 3, 9], [8, 12, 2, 13], [22, 12, 2, 12], [24, 14, 3, 8]],
      ['#b78c60', [6, 12, 2, 11], [8, 11, 1, 12], [23, 11, 2, 12], [25, 13, 2, 9], [4, 16, 2, 3], [27, 17, 2, 2]],
      ['#edd6a2', [6, 14, 1, 5], [24, 13, 1, 5], [12, 15, 2, 1], [15, 15, 1, 3], [18, 16, 2, 1], [20, 17, 1, 2]],
    ],
    'aurora-seed': [
      ['#1c2538', [12, 2, 8, 3], [9, 4, 14, 4], [8, 8, 16, 16], [9, 24, 14, 4], [12, 28, 8, 2]],
      ['#565d77', [10, 5, 12, 22], [12, 3, 8, 26], [9, 8, 14, 16]],
      ['#285253', [11, 8, 10, 16], [10, 10, 12, 12]],
      ['#428475', [12, 9, 7, 1], [11, 10, 1, 10], [12, 21, 8, 2], [20, 19, 1, 2]],
      ['#a6d19a', [15, 12, 3, 2], [14, 14, 4, 3], [14, 18, 2, 2], [15, 20, 1, 2], [18, 11, 2, 3], [17, 14, 2, 2], [13, 16, 2, 2]],
      ['#edf2b3', [17, 13, 1, 2], [16, 15, 1, 3], [15, 18, 1, 2], [13, 11, 1, 1], [19, 17, 1, 1], [12, 20, 1, 1]],
      ['#cab4af', [12, 5, 8, 2], [10, 8, 1, 13], [12, 25, 8, 2], [13, 28, 6, 1]],
      ['#ee8898', [13, 26, 3, 1], [18, 26, 1, 1]],
    ],
    'first-shift-medal': [
      ['#241f32', [6, 3, 9, 4], [17, 3, 9, 4], [7, 7, 18, 3], [8, 10, 16, 4], [11, 14, 10, 4], [9, 17, 14, 9], [11, 26, 10, 3]],
      ['#3e596f', [7, 4, 7, 3], [18, 4, 7, 3], [8, 7, 7, 4], [17, 7, 7, 4], [9, 11, 14, 3], [12, 14, 8, 3]],
      ['#718397', [8, 4, 3, 5], [9, 8, 3, 4], [10, 12, 3, 2], [21, 4, 3, 6], [20, 10, 3, 2], [18, 12, 3, 2]],
      ['#bf785d', [10, 18, 12, 7], [12, 17, 8, 10], [13, 26, 6, 2], [14, 15, 4, 3]],
      ['#f0bd86', [13, 18, 6, 1], [11, 20, 10, 4], [12, 24, 8, 1], [14, 25, 4, 1]],
      ['#964e69', [14, 19, 4, 6], [12, 21, 8, 2]],
      ['#f0d5cc', [15, 20, 2, 4], [13, 21, 6, 2], [10, 6, 1, 1], [21, 8, 1, 1]],
    ],
    'folded-star-chart': [
      ['#30232e', [5, 8, 8, 4], [11, 6, 8, 5], [18, 7, 10, 4], [3, 10, 26, 12], [3, 22, 13, 5], [15, 22, 14, 4], [18, 26, 5, 2]],
      ['#987252', [5, 9, 8, 2], [11, 7, 7, 4], [18, 8, 9, 4], [4, 11, 24, 11], [4, 22, 9, 4], [13, 22, 8, 3], [21, 22, 7, 3]],
      ['#d2a575', [5, 11, 7, 13], [12, 8, 6, 16], [18, 9, 9, 14], [19, 23, 4, 3]],
      ['#f1d4a1', [5, 12, 6, 2], [8, 11, 3, 1], [13, 9, 4, 13], [19, 10, 7, 3], [19, 13, 2, 9], [23, 13, 3, 7]],
      ['#9a6d65', [12, 11, 1, 12], [18, 9, 1, 15], [26, 12, 1, 10], [6, 22, 4, 1]],
      ['#595872', [7, 16, 3, 1], [10, 15, 3, 1], [13, 14, 4, 1], [17, 15, 3, 1], [19, 16, 4, 1], [23, 18, 2, 1], [16, 18, 3, 1], [21, 13, 1, 1]],
      ['#c55d63', [7, 15, 2, 2], [14, 13, 2, 2], [23, 17, 2, 2], [22, 22, 3, 2]],
    ],
    'starlight-lantern': [
      ['#2a202c', [10, 2, 12, 3], [9, 4, 4, 5], [19, 4, 4, 5], [7, 8, 18, 4], [5, 12, 22, 12], [7, 24, 18, 5]],
      ['#80604e', [11, 3, 10, 2], [10, 5, 2, 3], [20, 5, 2, 3], [8, 9, 16, 3], [6, 13, 20, 10], [8, 25, 16, 3]],
      ['#c1845b', [10, 9, 12, 2], [7, 12, 3, 13], [22, 12, 3, 13], [10, 24, 12, 3]],
      ['#733d55', [10, 12, 12, 11], [9, 15, 14, 5]],
      ['#b05d64', [11, 13, 10, 9], [10, 16, 12, 3]],
      ['#e58b69', [13, 14, 6, 7], [12, 16, 8, 3]],
      ['#fce0a5', [15, 15, 2, 5], [13, 17, 6, 1], [10, 10, 11, 1], [9, 25, 12, 1]],
      ['#433647', [10, 12, 1, 12], [21, 12, 1, 12], [14, 12, 4, 1], [14, 23, 4, 1], [11, 27, 10, 1]],
    ],
    'comet-fossil': [
      ['#21233b', [13, 3, 9, 3], [9, 5, 17, 4], [6, 8, 21, 5], [4, 12, 24, 9], [5, 21, 21, 4], [9, 25, 15, 4], [13, 29, 8, 1]],
      ['#435575', [13, 4, 9, 3], [10, 6, 15, 4], [7, 9, 19, 4], [5, 13, 22, 7], [7, 20, 18, 4], [10, 24, 13, 4]],
      ['#5f7290', [11, 7, 9, 3], [8, 10, 11, 4], [7, 14, 7, 5], [8, 19, 6, 3], [11, 22, 8, 2]],
      ['#864e66', [22, 8, 1, 3], [24, 13, 2, 3], [23, 17, 2, 2], [19, 22, 4, 2], [14, 25, 5, 1], [8, 21, 2, 1]],
      ['#aa968e', [14, 8, 7, 2], [11, 10, 4, 3], [20, 10, 3, 5], [10, 13, 2, 6], [22, 15, 2, 3], [11, 19, 4, 2], [14, 21, 7, 2], [19, 20, 3, 2]],
      ['#f0d8b5', [14, 9, 6, 1], [12, 11, 2, 2], [11, 13, 2, 5], [13, 18, 3, 2], [16, 19, 4, 2], [20, 16, 2, 4], [18, 13, 2, 3], [15, 12, 3, 2], [14, 14, 2, 3], [16, 16, 2, 2]],
      ['#bcd0d9', [14, 7, 3, 1], [8, 12, 1, 2], [7, 16, 2, 1], [17, 26, 4, 1]],
    ],
  };

  const ordinaryTints = {
    common: '#9cabb2',
    uncommon: '#80bca1',
    rare: '#78aacd',
    purple: '#af91cd',
    gold: '#d8ae74',
  };

  const ordinaryModels = {
    maintenance: [
      ['#283b48', [4, 22, 7, 5], [6, 20, 7, 6], [9, 17, 8, 7], [13, 13, 7, 8], [16, 8, 6, 9], [20, 6, 4, 5], [23, 13, 5, 5], [19, 16, 6, 5]],
      ['#5c7384', [6, 22, 5, 4], [8, 20, 5, 4], [11, 17, 5, 4], [14, 14, 5, 4], [17, 9, 4, 7], [20, 7, 3, 4], [23, 14, 4, 3], [18, 16, 6, 3]],
      ['rarity', [6, 22, 3, 2], [8, 20, 3, 2], [11, 17, 3, 2], [14, 14, 3, 2], [17, 10, 3, 4], [23, 14, 3, 2]],
      ['#d3e0dd', [6, 23, 2, 2], [15, 14, 1, 2], [20, 7, 2, 2], [25, 14, 2, 1]],
    ],
    cargo: [
      ['#352c30', [5, 10, 22, 15], [8, 7, 16, 3], [7, 25, 18, 2]],
      ['#75584d', [6, 11, 20, 13], [8, 8, 16, 3], [8, 24, 16, 2]],
      ['#ae8163', [8, 9, 16, 1], [7, 12, 18, 2], [7, 17, 18, 2], [7, 21, 18, 2]],
      ['rarity', [7, 11, 3, 13], [22, 11, 3, 13], [14, 15, 4, 5]],
      ['#e0b993', [7, 12, 2, 1], [22, 12, 2, 1], [15, 16, 2, 1]],
    ],
    signal: [
      ['#283741', [7, 8, 18, 17], [10, 4, 2, 4], [15, 4, 2, 4], [20, 4, 2, 4], [10, 25, 2, 4], [15, 25, 2, 4], [20, 25, 2, 4], [4, 11, 3, 2], [4, 19, 3, 2], [25, 11, 3, 2], [25, 19, 3, 2]],
      ['#536d69', [8, 9, 16, 15], [10, 5, 2, 3], [15, 5, 2, 3], [20, 5, 2, 3], [10, 25, 2, 3], [15, 25, 2, 3], [20, 25, 2, 3], [5, 11, 2, 2], [5, 19, 2, 2], [25, 11, 2, 2], [25, 19, 2, 2]],
      ['#3c4d55', [11, 12, 10, 9], [9, 22, 13, 1]],
      ['rarity', [12, 13, 8, 7], [9, 10, 3, 1], [20, 22, 3, 1]],
      ['#d5e5da', [13, 14, 3, 1], [17, 17, 2, 2]],
    ],
    optics: [
      ['#293c49', [12, 5, 8, 3], [8, 8, 16, 3], [5, 11, 22, 10], [8, 21, 16, 3], [12, 24, 8, 3]],
      ['#67848b', [12, 7, 8, 18], [9, 9, 14, 14], [7, 12, 18, 8]],
      ['#3f596b', [12, 9, 8, 14], [9, 12, 14, 8]],
      ['rarity', [12, 10, 8, 12], [10, 13, 12, 6]],
      ['#cedddf', [12, 12, 5, 2], [11, 14, 3, 1], [18, 18, 2, 2], [13, 7, 4, 1]],
    ],
    lab: [
      ['#263748', [11, 4, 10, 4], [13, 8, 6, 8], [11, 15, 10, 4], [8, 18, 16, 4], [6, 22, 20, 5], [8, 27, 16, 2]],
      ['#62818b', [12, 5, 8, 2], [14, 7, 4, 10], [12, 16, 8, 3], [9, 19, 14, 4], [7, 23, 18, 3], [9, 26, 14, 2]],
      ['rarity', [11, 20, 10, 2], [9, 22, 14, 4], [10, 26, 12, 1]],
      ['#d4e1dc', [12, 5, 5, 1], [14, 9, 1, 7], [11, 23, 1, 2], [17, 21, 2, 2]],
    ],
    provisions: [
      ['#3c3240', [12, 6, 8, 2], [11, 8, 3, 3], [18, 8, 3, 3], [6, 10, 20, 2], [4, 12, 24, 12], [6, 24, 20, 3]],
      ['#74606c', [12, 7, 8, 1], [7, 11, 18, 2], [5, 13, 22, 10], [7, 23, 18, 3]],
      ['rarity', [7, 13, 18, 9], [9, 22, 14, 2]],
      ['#4b525e', [12, 14, 8, 8], [8, 23, 3, 2], [21, 23, 3, 2]],
      ['#e8d9ce', [15, 15, 2, 6], [13, 17, 6, 2], [8, 14, 2, 1]],
    ],
    archive: [
      ['#363943', [8, 4, 12, 3], [7, 7, 15, 3], [6, 10, 18, 18], [7, 28, 17, 2]],
      ['#776d60', [9, 5, 9, 3], [8, 8, 13, 3], [7, 11, 16, 17], [9, 27, 13, 2]],
      ['#d0bc95', [9, 6, 8, 5], [8, 11, 14, 15]],
      ['rarity', [17, 8, 3, 3], [17, 11, 5, 2], [10, 22, 8, 2]],
      ['#586271', [10, 13, 5, 1], [10, 16, 10, 1], [10, 19, 7, 1], [19, 22, 2, 3]],
    ],
    survey: [
      ['#263845', [7, 5, 19, 8], [10, 13, 13, 4], [10, 17, 5, 6], [7, 21, 5, 7], [17, 17, 5, 6], [20, 21, 5, 7]],
      ['#647a86', [8, 6, 17, 6], [11, 12, 11, 4], [11, 16, 3, 7], [8, 21, 3, 6], [18, 16, 3, 7], [21, 21, 3, 6]],
      ['rarity', [9, 7, 13, 4], [12, 13, 8, 2], [11, 18, 2, 5], [9, 23, 2, 3], [19, 18, 2, 5], [22, 23, 2, 3]],
      ['#d1dade', [9, 7, 2, 3], [12, 8, 7, 1], [22, 8, 2, 2], [15, 13, 2, 2]],
    ],
    power: [
      ['#283541', [12, 3, 8, 4], [8, 7, 16, 20], [10, 27, 12, 2]],
      ['#617269', [13, 4, 6, 3], [9, 8, 14, 18], [11, 26, 10, 2]],
      ['#345359', [10, 12, 12, 11], [11, 9, 6, 2], [11, 24, 10, 2]],
      ['rarity', [11, 13, 10, 9], [12, 25, 8, 1]],
      ['#ebdfac', [16, 13, 2, 3], [14, 16, 4, 2], [13, 18, 3, 3], [10, 9, 2, 2]],
    ],
  };

  globalThis.stationLoot = catalog;
  globalThis.stationRedLoot = redIds;
  globalThis.rollStationLoot = function rollStationLoot(random = Math.random) {
    const red = random() < 0.05;
    const sample = random();
    if (red) return redIds[Math.floor(sample * redIds.length)];

    const { minimum, maximum, ids } = regularTiers.find(tier => sample < tier.maximum);
    const position = (sample - minimum) / (maximum - minimum);
    return ids[Math.floor(position * ids.length)];
  };

  globalThis.drawStationLoot = function drawStationLoot(ctx, id, { locked = false } = {}) {
    if (!Object.hasOwn(catalog, id)) return;
    const layers = redModels[id] ?? ordinaryModels[ordinaryModelById.get(id)];
    for (const [color, ...rectangles] of layers) {
      const tint = color === 'rarity' ? ordinaryTints[catalog[id].rarity] : color;
      ctx.fillStyle = locked ? '#48414b' : tint;
      for (const rectangle of rectangles) ctx.fillRect(...rectangle);
    }
  };
})();
