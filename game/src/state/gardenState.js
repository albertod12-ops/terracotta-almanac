// TERRACOTTA ALMANAC — garden state: 4 raised beds, 24 plots, coins, drops, basket.
const PLOT_COUNT = 24;
const BED_COLS = 3;
const BED_ROWS = 2;
const DROPS_PER_DAY = 16;
const START_COINS = 120;

function createGardenState(seed) {
  const rng = mulberry32(seed || 1);
  const plots = [];
  for (let i = 0; i < PLOT_COUNT; i++) {
    plots.push({ crop: null, age: 0, moisture: 1, fertility: 2, mulched: false, withered: false });
  }
  return {
    seed: seed || 1,
    seasonIndex: 0,
    season: 'Spring',
    day: 1,
    coins: START_COINS,
    drops: DROPS_PER_DAY,
    plots: plots,
    seeds: { radish: 8, pea: 6, tomato: 4, marigold: 4, saffron: 2, pumpkin: 2 },
    basket: { radish: 0, pea: 0, tomato: 0, marigold: 0, saffron: 0, pumpkin: 0 },
    basketValue: 0,
    seasonCoins: 0,
    seasonHarvestValue: 0,
    festivalPoints: 0,
    todayHarvestValue: 0,
    todayHarvestCount: 0,
    tool: 'water',
    selectedSeed: 'radish',
    forecast: getDayForecast('Spring', rng),
    rng: rng,
    marketDone: false,
    ribbon: null,
    lastHarvest: null,
    lastSummary: null,
    hoverPlot: -1,
    lighting: 'day',
    clock: 0,
    paused: false,
    gardener: { x: 640, y: 382, face: -1, watering: false, planting: false, tx: 640, ty: 300, waterT: 0 },
    particles: [],
    floats: [],
    message: 'Welcome to the courtyard. Plant a seed, then water it.',
  };
}
function getPlot(state, i) { return (state && i >= 0 && i < state.plots.length) ? state.plots[i] : null; }
function canAffordSeed(state, id) {
  const def = getCropDef(id);
  return !!def && state.coins >= def.seed && state.drops >= 1;
}
function basketCount(state) {
  let n = 0;
  for (const id of CROP_ORDER) n += state.basket[id] || 0;
  return n;
}
function basketVariety(state) {
  let n = 0;
  for (const id of CROP_ORDER) if ((state.basket[id] || 0) > 0) n++;
  return n;
}
function useDrop(state) {
  if (state.drops <= 0) { state.message = 'Out of Action Drops — End the Day to rest.'; return false; }
  state.drops -= 1;
  return true;
}
// Four-direction neighbours inside the same 3x2 bed (never across a bed edge).
function plotNeighbours(i) {
  const bed = Math.floor(i / 6);
  const local = i % 6;
  const col = local % BED_COLS;
  const row = Math.floor(local / BED_COLS);
  const out = [];
  if (col > 0) out.push(bed * 6 + row * BED_COLS + col - 1);
  if (col < BED_COLS - 1) out.push(bed * 6 + row * BED_COLS + col + 1);
  if (row > 0) out.push(bed * 6 + (row - 1) * BED_COLS + col);
  if (row < BED_ROWS - 1) out.push(bed * 6 + (row + 1) * BED_COLS + col);
  return out;
}
function festivalTarget(state) { return SEASON_CONFIG[state.season].festivalTarget; }
function festivalProgress(state) {
  const target = festivalTarget(state);
  return Math.min(1, (state.seasonHarvestValue + state.festivalPoints * 10) / target);
}
