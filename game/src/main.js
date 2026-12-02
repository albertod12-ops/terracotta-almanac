// TERRACOTTA ALMANAC — bootstrap, game loop and staged screenshots.
// ?shot=cover|early|almanac|harvest&seed=N runs REAL sim actions
// (plantSeed / waterPlot / advanceDay) to a target state, then renders once.
let gardenState = null;
let gardenCanvas = null;
let gardenCtx = null;
let lastFrame = 0;

function renderAll() {
  if (!gardenCtx || !gardenState) return;
  renderCourtyard(gardenCtx, gardenState, gardenState.hoverPlot);
  renderGardener(gardenCtx, gardenState);
  renderParticles(gardenCtx, gardenState);
}
function tickAndRender(now) {
  if (!gardenCtx || !gardenState) return;
  const dt = Math.min(0.05, (now - lastFrame) / 1000 || 0.016);
  lastFrame = now;
  gardenState.clock += dt;
  const g = gardenState.gardener;
  if (g.watering) { g.waterT += dt; if (g.waterT > 1.2) { g.watering = false; g.waterT = 0; } }
  if (g.planting) { g.plantingT = (g.plantingT || 0) + dt; if (g.plantingT > 0.9) { g.planting = false; g.plantingT = 0; } }
  for (const p of gardenState.particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 60 * dt; p.life -= dt * 1.4; }
  gardenState.particles = gardenState.particles.filter(function (p) { return p.life > 0; });
  for (const fl of gardenState.floats) fl.life -= dt * 0.7;
  gardenState.floats = gardenState.floats.filter(function (f) { return f.life > 0; });
  renderAll();
  requestAnimationFrame(tickAndRender);
}
function endDay() {
  if (isModalOpen() || !gardenState) return;
  const result = advanceDay(gardenState);
  playDayBell();
  renderDaySummary(gardenState, result);
  syncAll(gardenState);
}

// ---- staged screenshots: real sim, seeded RNG, deterministic weather ----

function shotBase(seed) {
  const state = createGardenState(seed);
  state.coins = 400;
  for (const id of CROP_ORDER) state.seeds[id] = 99;
  state.drops = 999;
  state.forecast = ['Sunny', 'Sunny', 'Sunny', 'Sunny', 'Sunny', 'Sunny', 'Sunny', 'Sunny', 'Sunny', 'Sunny', 'Sunny', 'Sunny'];
  return state;
}
function shotPlant(state, index, crop) { state.tool = 'seed'; state.selectedSeed = crop; plantSeed(state, index, crop); }
function shotWater(state, from, to) {
  for (let i = from; i <= to; i++) if (state.plots[i].crop) waterPlot(state, i);
}
function shotWaterAll(state) { shotWater(state, 0, 23); }
function shotAdvance(state) { advanceDay(state); }

function stageCover(state) {
  state.forecast = ['Sunny', 'Sunny', 'Sunny', 'Sunny', 'Sunny', 'Sunny', 'Sunny', 'Cloudy', 'Sunny', 'Sunny', 'Sunny', 'Sunny'];
  // Day 1 — bed 0.
  [['tomato', 0], ['radish', 1], ['marigold', 2], ['pea', 3], ['saffron', 4], ['pumpkin', 5]].forEach(function (p) { shotPlant(state, p[1], p[0]); });
  shotWaterAll(state); shotAdvance(state);
  // Day 2 — bed 1.
  [['tomato', 6], ['radish', 7], ['marigold', 8], ['pea', 9], ['tomato', 10], ['radish', 11]].forEach(function (p) { shotPlant(state, p[1], p[0]); });
  shotWaterAll(state); shotAdvance(state);
  // Day 3 — bed 2.
  [['saffron', 12], ['pumpkin', 13], ['tomato', 14], ['radish', 15], ['marigold', 16], ['pea', 17]].forEach(function (p) { shotPlant(state, p[1], p[0]); });
  shotWaterAll(state); shotAdvance(state);
  // Day 4 — bed 3.
  [['radish', 18], ['tomato', 19], ['marigold', 20], ['pea', 21], ['saffron', 22], ['radish', 23]].forEach(function (p) { shotPlant(state, p[1], p[0]); });
  shotWaterAll(state); shotAdvance(state);
  // Day 5 — harvest 3 ripe radish, replant young crops.
  state.tool = 'harvest';
  harvestCrop(state, 1); harvestCrop(state, 7); harvestCrop(state, 11);
  shotPlant(state, 1, 'tomato'); shotPlant(state, 7, 'pea'); shotPlant(state, 11, 'saffron');
  shotWaterAll(state); shotAdvance(state);
  // Day 6 — harvest 2 radish + 1 tomato, replant fresh seeds, water beds 0-1 only.
  state.tool = 'harvest';
  harvestCrop(state, 15); harvestCrop(state, 18); harvestCrop(state, 10);
  shotPlant(state, 15, 'marigold'); shotPlant(state, 18, 'tomato');
  shotWater(state, 0, 11);
  state.coins = 128; state.drops = 9;
  state.seeds = { radish: 6, pea: 4, tomato: 3, marigold: 5, saffron: 2, pumpkin: 1 };
  state.tool = 'water';
  state.gardener = { x: 640, y: 382, face: -1, watering: true, planting: false, tx: 500, ty: 160, waterT: 0.35 };
  state.lighting = 'day';
  state.message = 'Spring Day 6 — the beds are full. Water the dry plots before the Market Order.';
}
function stageEarly(state) {
  // Day 1 — first seeds in bed 0 and the top of bed 1.
  [['radish', 0], ['radish', 1], ['tomato', 2], ['marigold', 3], ['pea', 4], ['saffron', 5], ['tomato', 6], ['radish', 7]].forEach(function (p) { shotPlant(state, p[1], p[0]); });
  shotWaterAll(state); shotAdvance(state);
  // Day 2 — harvest the two ripe radish, replant fresh, water the top beds.
  state.tool = 'harvest';
  harvestCrop(state, 0); harvestCrop(state, 1);
  shotPlant(state, 0, 'radish'); shotPlant(state, 1, 'tomato');
  shotWater(state, 0, 5);
  state.coins = 74; state.drops = 10;
  state.seeds = { radish: 8, pea: 3, tomato: 4, marigold: 3, saffron: 2, pumpkin: 1 };
  state.tool = 'seed'; state.selectedSeed = 'radish';
  state.gardener = { x: 640, y: 382, face: -1, watering: false, planting: true, tx: 324, ty: 160, waterT: 0 };
  state.lighting = 'morning';
  state.message = 'Spring Day 2 — first Radish in the basket. Keep planting while the soil is damp.';
}
function stageAlmanac(state) {
  stageCover(state);
  state.forecast[6] = 'Sunny'; state.forecast[7] = 'Heatwave'; state.forecast[8] = 'Rain';
  shotWaterAll(state); shotAdvance(state); // Day 7.
  // Day 7 — harvest a radish and two tomatoes, then End Day.
  state.tool = 'harvest';
  harvestCrop(state, 23); harvestCrop(state, 19); harvestCrop(state, 14);
  shotWaterAll(state);
  const result = advanceDay(state); // Day 8.
  state.coins = 142;
  state.seeds = { radish: 6, pea: 4, tomato: 3, marigold: 5, saffron: 2, pumpkin: 1 };
  state.tool = 'water';
  state.gardener = { x: 640, y: 382, face: -1, watering: false, planting: false, tx: 640, ty: 300, waterT: 0 };
  state.lighting = 'day';
  state.message = 'Day 7 complete — the Morning Almanac is in.';
  return result;
}
function stageHarvest(state) {
  // Day 1 — bed 0.
  [['tomato', 0], ['radish', 1], ['marigold', 2], ['pea', 3], ['saffron', 4], ['pumpkin', 5]].forEach(function (p) { shotPlant(state, p[1], p[0]); });
  shotWaterAll(state); shotAdvance(state);
  // Day 2 — bed 1, top row.
  [['tomato', 6], ['radish', 7], ['marigold', 8], ['pea', 9]].forEach(function (p) { shotPlant(state, p[1], p[0]); });
  shotWaterAll(state); shotAdvance(state);
  // Day 3 — bed 2, top row.
  [['tomato', 12], ['pumpkin', 13], ['radish', 14], ['marigold', 15]].forEach(function (p) { shotPlant(state, p[1], p[0]); });
  shotWaterAll(state); shotAdvance(state);
  // Day 4 — bed 3, top row.
  [['radish', 18], ['tomato', 19], ['marigold', 20], ['pea', 21]].forEach(function (p) { shotPlant(state, p[1], p[0]); });
  shotWaterAll(state); shotAdvance(state);
  // Day 5 — bed 1 + bed 2, bottom rows.
  [['saffron', 10], ['pumpkin', 11], ['saffron', 16], ['pumpkin', 17]].forEach(function (p) { shotPlant(state, p[1], p[0]); });
  shotWaterAll(state); shotAdvance(state);
  // Day 6 — bed 3, bottom row.
  [['saffron', 22], ['pumpkin', 23]].forEach(function (p) { shotPlant(state, p[1], p[0]); });
  shotWaterAll(state); shotAdvance(state);
  // Day 7 — harvest radish + tomato.
  state.tool = 'harvest';
  harvestCrop(state, 1); harvestCrop(state, 7); harvestCrop(state, 14);
  harvestCrop(state, 0); harvestCrop(state, 6);
  shotWaterAll(state); shotAdvance(state);
  // Day 8 — harvest marigold + pea.
  harvestCrop(state, 2); harvestCrop(state, 8);
  harvestCrop(state, 3); harvestCrop(state, 9);
  shotWaterAll(state); shotAdvance(state);
  // Day 9 — harvest saffron + pumpkin.
  harvestCrop(state, 4); harvestCrop(state, 5);
  shotWaterAll(state); shotAdvance(state);
  // Day 10 — harvest pumpkin + saffron.
  harvestCrop(state, 13); harvestCrop(state, 10);
  shotWaterAll(state); shotAdvance(state);
  // Day 11 — harvest tomato, pea, radish. Festival eve, golden dusk.
  harvestCrop(state, 12); harvestCrop(state, 21); harvestCrop(state, 18);
  state.floats.push({ text: '+45g', x: 314, y: 395, life: 1 });
  state.floats.push({ text: '+60g', x: 500, y: 395, life: 1 });
  state.coins = 210; state.drops = 8;
  state.seeds = { radish: 2, pea: 1, tomato: 2, marigold: 3, saffron: 1, pumpkin: 0 };
  state.tool = 'harvest';
  state.gardener = { x: 640, y: 382, face: 1, watering: false, planting: false, tx: 640, ty: 300, waterT: 0 };
  state.lighting = 'dusk';
  state.message = 'Spring Day 11 — Festival eve. The basket is full and the pumpkins are huge.';
}
function applyShot(shot, seed) {
  const state = shotBase(seed);
  let dayResult = null;
  if (shot === 'cover') stageCover(state);
  else if (shot === 'early') stageEarly(state);
  else if (shot === 'almanac') dayResult = stageAlmanac(state);
  else if (shot === 'harvest') stageHarvest(state);
  else stageCover(state);
  return { state: state, dayResult: dayResult };
}
function initGardenGame() {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  const seed = parseInt(params.get('seed') || '1', 10) || 1;
  gardenCanvas = document.getElementById('garden-canvas');
  gardenCtx = gardenCanvas.getContext('2d');
  if (shot) {
    const staged = applyShot(shot, seed);
    gardenState = staged.state;
    syncAll(gardenState);
    if (staged.dayResult) renderDaySummary(gardenState, staged.dayResult);
    renderAll();
    return gardenState;
  }
  gardenState = createGardenState((Date.now() % 2147483647) || 1);
  bindPointerControls(gardenCanvas, gardenState, function (i) { gardenState.hoverPlot = i; });
  bindKeyboardControls(gardenState);
  document.getElementById('end-day-btn').addEventListener('click', endDay);
  document.getElementById('sell-btn').addEventListener('click', function () { sellBasket(gardenState); playCoin(); syncAll(gardenState); });
  document.getElementById('market-btn').addEventListener('click', function () { deliverMarketOrder(gardenState); syncAll(gardenState); });
  document.getElementById('buy-seed-btn').addEventListener('click', function () { buySeed(gardenState, gardenState.selectedSeed); syncAll(gardenState); });
  document.getElementById('mute-btn').addEventListener('click', function (ev) { const m = toggleMute(); ev.target.textContent = m ? 'Sound: Off' : 'Sound: On'; });
  document.querySelectorAll('.tool-btn').forEach(function (btn) {
    btn.addEventListener('click', function () { gardenState.tool = btn.getAttribute('data-tool'); syncAll(gardenState); });
  });
  syncAll(gardenState);
  requestAnimationFrame(tickAndRender);
  return gardenState;
}

// Play API: the same functions the click/keyboard handlers call (used by play-tests).
window.GardenApp = {
  state: null,
  initGardenGame: initGardenGame,
  endDay: endDay,
  play: {
    plant: function (i, crop) { gardenState.tool = 'seed'; gardenState.selectedSeed = crop; const ok = applyToolToPlot(gardenState, i); syncAll(gardenState); return ok; },
    water: function (i) { gardenState.tool = 'water'; const ok = applyToolToPlot(gardenState, i); syncAll(gardenState); return ok; },
    compost: function (i) { gardenState.tool = 'compost'; const ok = applyToolToPlot(gardenState, i); syncAll(gardenState); return ok; },
    mulch: function (i) { gardenState.tool = 'mulch'; const ok = applyToolToPlot(gardenState, i); syncAll(gardenState); return ok; },
    harvest: function (i) { gardenState.tool = 'harvest'; const ok = applyToolToPlot(gardenState, i); syncAll(gardenState); return ok; },
    sell: function () { const v = sellBasket(gardenState); syncAll(gardenState); return v; },
    buy: function (crop) { const ok = buySeed(gardenState, crop); syncAll(gardenState); return ok; },
    endDay: function () { endDay(); return gardenState.day; },
    closeModal: function () { hideModal(); },
    getState: function () { return JSON.parse(JSON.stringify(gardenState)); },
  },
};
window.endDay = endDay;

initGardenGame();
window.GardenApp.state = gardenState;
