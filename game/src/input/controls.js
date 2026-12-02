// TERRACOTTA ALMANAC — pointer + keyboard controls: click a plot to apply the
// selected tool, keys 1-6 pick seeds, Q/E/R/T pick tools, Space ends the day.
function plotAtPoint(x, y) {
  const rects = plotRects();
  for (let i = 0; i < rects.length; i++) {
    const r = rects[i];
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return i;
  }
  return -1;
}
function moveGardenerTo(state, index, watering) {
  const c = plotCenter(index);
  const g = state.gardener;
  g.x = Math.max(60, Math.min(1220, c.x));
  g.y = 357;
  g.face = c.y < 354 ? -1 : 1;
  g.tx = c.x;
  g.ty = c.y;
  g.watering = !!watering;
  g.planting = !watering;
  g.waterT = 0;
}
function applyToolToPlot(state, index) {
  const plot = getPlot(state, index);
  if (!plot) return false;
  const tool = state.tool;
  let ok = false;
  if (tool === 'seed') ok = plantSeed(state, index, state.selectedSeed);
  else if (tool === 'water') ok = waterPlot(state, index);
  else if (tool === 'compost') ok = compostPlot(state, index);
  else if (tool === 'mulch') ok = mulchPlot(state, index);
  else if (tool === 'harvest') ok = harvestCrop(state, index);
  if (ok) {
    if (tool === 'seed') {
      playPlantThump();
      moveGardenerTo(state, index, false);
    }
    if (tool === 'water') {
      playWaterPour();
      moveGardenerTo(state, index, true);
    }
    if (tool === 'harvest' && state.lastHarvest) {
      playHarvestChime();
      const def = getCropDef(state.lastHarvest.crop);
      // Gold text beside the basket (fixed spot, never over a crop) + a
      // static burst of leaves/petals around the harvested plot.
      state.floats.push({
        text: '+' + state.lastHarvest.value + 'g',
        color: state.lastHarvest.golden ? 'rgba(184,134,11,1)' : 'rgba(46,125,50,1)',
        x: 770, y: 700, life: 1,
      });
      const c = plotCenter(index);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        state.particles.push({
          x: c.x + Math.cos(a) * (26 + (i % 3) * 12),
          y: c.y + Math.sin(a) * 18 - 10,
          vx: 0, vy: 0, life: 1, r: 4,
          color: i % 2 === 0 ? def.leaf : def.color,
        });
      }
    }
    if (tool === 'compost' || tool === 'mulch') playPlantThump();
  }
  return ok;
}
function handlePlotClick(state, index) {
  if (index < 0) return;
  const plot = getPlot(state, index);
  // A ripe plot is harvested on click whatever the tool, unless planting.
  if (plot.crop && isRipe(getCropDef(plot.crop), plot.age) && state.tool !== 'seed') {
    state.tool = 'harvest';
    applyToolToPlot(state, index);
  } else {
    applyToolToPlot(state, index);
  }
  syncAll(state);
}
function bindPointerControls(canvas, state, onHover) {
  canvas.addEventListener('click', function (ev) {
    if (isModalOpen()) return;
    const r = canvas.getBoundingClientRect();
    const x = (ev.clientX - r.left) * (canvas.width / r.width);
    const y = (ev.clientY - r.top) * (canvas.height / r.height);
    const idx = plotAtPoint(x, y);
    // Compost mound at the bottom of the vertical path: click adds fertility to the driest plot.
    if (idx < 0 && x > 605 && x < 675 && y > 680 && y < 716) {
      let worst = -1, worstF = 99;
      state.plots.forEach(function (p, i) { if (p.fertility < worstF) { worstF = p.fertility; worst = i; } });
      if (worst >= 0) compostPlot(state, worst);
      syncAll(state);
      return;
    }
    handlePlotClick(state, idx);
  });
  canvas.addEventListener('mousemove', function (ev) {
    const r = canvas.getBoundingClientRect();
    const x = (ev.clientX - r.left) * (canvas.width / r.width);
    const y = (ev.clientY - r.top) * (canvas.height / r.height);
    const idx = plotAtPoint(x, y);
    onHover(idx);
    const tip = document.getElementById('tooltip');
    if (idx >= 0) {
      const plot = state.plots[idx];
      let txt = 'Plot ' + (idx + 1) + ' — ' + MOISTURE_NAMES[plot.moisture] +
        ' · Fertility ' + FERTILITY_NAMES[plot.fertility - 1];
      if (plot.crop) {
        const def = getCropDef(plot.crop);
        const stage = stageOf(def, plot.age);
        txt += ' · ' + def.name + ' (' + GROWTH_STAGES[stage] + ')' +
          (isRipe(def, plot.age) ? ' — RIPE, click to harvest' :
            ' — ripe in ' + daysToRipe(def, plot.age) + ' day(s)');
      } else txt += ' · empty — plant a seed';
      tip.textContent = txt;
      tip.style.left = (ev.clientX - r.left + 12) + 'px';
      tip.style.top = (ev.clientY - r.top + 12) + 'px';
      tip.classList.remove('hidden');
    } else tip.classList.add('hidden');
  });
}
function bindKeyboardControls(state) {
  document.addEventListener('keydown', function (ev) {
    if (isModalOpen()) {
      if (ev.key === 'Enter') {
        const btn = document.getElementById('start-day-btn') || document.getElementById('next-season-btn');
        if (btn) btn.click();
      }
      return;
    }
    if (ev.key >= '1' && ev.key <= '6') {
      state.tool = 'seed';
      state.selectedSeed = CROP_ORDER[Number(ev.key) - 1];
      const def = getCropDef(state.selectedSeed);
      state.message = def.name + ' selected — click an empty plot to plant. ' + def.blurb;
    } else if (ev.key === 'q' || ev.key === 'Q') { state.tool = 'water'; state.message = 'Watering can ready — click a plot to water.'; }
    else if (ev.key === 'e' || ev.key === 'E') { state.tool = 'compost'; state.message = 'Compost ready — click a plot to enrich it.'; }
    else if (ev.key === 'r' || ev.key === 'R') { state.tool = 'mulch'; state.message = 'Straw mulch ready — click a plot to cover it.'; }
    else if (ev.key === 't' || ev.key === 'T') { state.tool = 'harvest'; state.message = 'Harvest tool ready — click a ripe crop.'; }
    else if (ev.key === 'm' || ev.key === 'M') {
      const muted = toggleMute();
      const mb = document.getElementById('mute-btn');
      if (mb) mb.textContent = muted ? 'M Off' : 'M On';
      state.message = muted ? 'Sound off.' : 'Sound on.';
    }
    else if (ev.key === 'p' || ev.key === 'P') { window.togglePause(); return; }
    else if (ev.key === ' ' || ev.key === 'Enter') {
      ev.preventDefault();
      endDay();
      return;
    } else return;
    syncAll(state);
  });
}
