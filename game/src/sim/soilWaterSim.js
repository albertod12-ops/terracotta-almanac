// TERRACOTTA ALMANAC — soil & water: moisture carry-over, mulch, compost,
// Marigold companion shield, Snap Pea nitrogen fixing.
const MAX_MOISTURE = 3;
const MAX_FERTILITY = 3;

function waterPlot(state, index) {
  const plot = getPlot(state, index);
  if (!plot) return false;
  if (plot.moisture >= 2) { state.message = 'That soil is already soaked.'; return false; }
  if (!useDrop(state)) return false;
  plot.moisture = 2;
  plot.mulched = false;
  state.message = 'Watered to Soaked — moisture carries into tomorrow.';
  return true;
}
function mulchPlot(state, index) {
  const plot = getPlot(state, index);
  if (!plot) return false;
  if (plot.mulched) { state.message = 'Already mulched with straw.'; return false; }
  if (!useDrop(state)) return false;
  plot.mulched = true;
  plot.moisture = MAX_MOISTURE;
  state.message = 'Straw mulch laid — no evaporation tonight.';
  return true;
}
function compostPlot(state, index) {
  const plot = getPlot(state, index);
  if (!plot) return false;
  if (plot.fertility >= MAX_FERTILITY) { state.message = 'Soil is already Rich.'; return false; }
  if (!useDrop(state)) return false;
  plot.fertility = Math.min(MAX_FERTILITY, plot.fertility + 1);
  state.message = 'Compost worked in — fertility rises. Rich soil grows Golden harvests.';
  return true;
}
// A blooming Marigold (stage 3+) beside a plot shields it from drying.
function marigoldShield(state, index) {
  const nbs = plotNeighbours(index);
  for (const n of nbs) {
    const p = state.plots[n];
    if (p.crop === 'marigold' && stageOf(getCropDef('marigold'), p.age) >= 3) return true;
  }
  return false;
}
function computeCompanionBonus(state, index) {
  // Blooming Marigold beside a plot: +25% sale value on that plot's harvest.
  return marigoldShield(state, index) ? 1.25 : 1;
}
function carrySoilOvernight(state, weather) {
  // One night passes. Returns what carried over: growth, evaporation, deaths.
  const summary = { grew: 0, died: [], evaporated: 0, rained: false, fixed: 0, moist: 0 };
  const effect = WEATHER_EFFECTS[weather] || WEATHER_EFFECTS.Sunny;
  if (weather === 'Rain') summary.rained = true;
  state.plots.forEach(function (plot, i) {
    if (!plot.crop) {
      // Bare soil still moves with the weather, slower.
      if (weather === 'Rain') plot.moisture = Math.min(2, plot.moisture + 1);
      else if (weather === 'Heatwave') plot.moisture = Math.max(0, plot.moisture - 1);
      if (plot.moisture >= 1) summary.moist++;
      return;
    }
    const def = getCropDef(plot.crop);
    // Saffron dies if its soil dried even one day.
    if (plot.crop === 'saffron' && plot.moisture <= 0) {
      summary.died.push({ index: i, crop: plot.crop });
      plot.crop = null; plot.age = 0; plot.mulched = false; plot.withered = true;
      return;
    }
    if (plot.moisture >= 1) {
      plot.age += 1;
      summary.grew += 1;
      if (plot.crop === 'pea' && plot.fertility < MAX_FERTILITY) {
        plot.fertility += 1; summary.fixed += 1;
      }
    }
    // Evaporation, shielded by mulch or a blooming Marigold neighbour.
    if (weather === 'Rain') {
      plot.moisture = plot.mulched ? MAX_MOISTURE : Math.min(2, plot.moisture + 1);
    } else {
      let evap = effect.evap;
      if (plot.mulched || marigoldShield(state, i)) evap = 0;
      const before = plot.moisture;
      plot.moisture = Math.max(0, plot.moisture - evap);
      if (plot.moisture < before) summary.evaporated += 1;
      // Straw breaks down overnight; a mulched bed wakes Soaked.
      if (plot.mulched) { plot.mulched = false; plot.moisture = Math.max(plot.moisture, 2); }
    }
    if (plot.moisture >= 1) summary.moist++;
  });
  return summary;
}
