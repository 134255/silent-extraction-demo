(() => {
  const objective = 'tag';
  const world = {
    ...globalThis.stationMap,
    objective,
    layoutName: 'Twin Wings',
    theme: 'freight',
  };
  globalThis.stationStages = [{ id: 1, name: 'Night Shift Depot', objective, world }];
})();
