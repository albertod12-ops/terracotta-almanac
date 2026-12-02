// Terracotta Almanac — bootstrap, game loop and the public play API used by
// the UI (and by automated play-tests driving the same code paths).
// The game's modules share plain top-level functions (crops, seasons, state,
// sim, render, hud, controls, audio); this file wires them together.
(function () {
  'use strict';
  var state = null;
  var canvas = null;
  var ctx = null;
  var hoverIndex = -1;
  var lastNow = 0;

  function tick(now) {
    if (!ctx) return;
    if (!state.paused) {
      var dt = lastNow ? Math.min(0.05, (now - lastNow) / 1000) : 0.016;
      lastNow = now;
      state.clock += dt;
      // Gardener watering / planting pose times out back to the idle can-carry.
      var g = state.gardener;
      if (g.watering || g.planting) {
        g.waterT += dt;
        if (g.waterT > 2.0) { g.watering = false; g.planting = false; g.waterT = 0; }
      }
      // Particles drift and fade; harvest floats rise and fade.
      state.particles.forEach(function (p) {
        p.x += (p.vx || 0) * dt;
        p.y += (p.vy || 0) * dt;
        p.life -= dt * 0.9;
      });
      state.particles = state.particles.filter(function (p) { return p.life > 0; });
      state.floats.forEach(function (f) { f.life -= dt * 0.7; });
      state.floats = state.floats.filter(function (f) { return f.life > 0; });
    }
    renderCourtyard(ctx, state, hoverIndex);
    renderGardener(ctx, state);
    renderParticles(ctx, state);
    requestAnimationFrame(tick);
  }
  function endDay() {
    if (isModalOpen()) return;
    var incomeToday = state.todayHarvestValue;
    var harvestCount = state.todayHarvestCount;
    var result = advanceDay(state);
    result.incomeToday = incomeToday;
    result.harvestCount = harvestCount;
    playDayBell();
    renderDayRibbon(state, result);
    syncAll(state);
  }
  function togglePause() {
    state.paused = !state.paused;
    var b = document.getElementById('pause-btn');
    if (b) b.classList.toggle('active', state.paused);
    return state.paused;
  }
  function initGardenGame() {
    state = createGardenState();
    canvas = document.getElementById('garden-canvas');
    ctx = canvas.getContext('2d');
    bindPointerControls(canvas, state, function (i) { hoverIndex = i; });
    bindKeyboardControls(state);
    document.getElementById('end-day-btn').addEventListener('click', endDay);
    document.getElementById('sell-btn').addEventListener('click', function () {
      var v = sellBasket(state);
      if (v > 0) playCoin();
      syncAll(state);
    });
    document.getElementById('market-btn').addEventListener('click', function () {
      deliverMarketOrder(state);
      syncAll(state);
    });
    document.getElementById('mute-btn').addEventListener('click', function (ev) {
      var m = toggleMute();
      ev.target.textContent = m ? 'M Off' : 'M On';
    });
    document.getElementById('pause-btn').addEventListener('click', function () { togglePause(); });
    document.querySelectorAll('.tool-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.tool = btn.getAttribute('data-tool');
        syncAll(state);
      });
    });
    document.getElementById('buy-seed-btn').addEventListener('click', function () {
      buySeed(state, state.selectedSeed);
      syncAll(state);
    });
    syncAll(state);
    requestAnimationFrame(tick);
    return state;
  }

  // Global endDay: the keyboard handler in controls.js calls it on Space.
  window.endDay = endDay;
  window.togglePause = togglePause;
  window.GardenApp = window.GardenApp || {};
  window.GardenApp.initGardenGame = initGardenGame;
  window.GardenApp.endDay = endDay;
  window.GardenApp.togglePause = togglePause;
  // Play API: the same functions the click/keyboard handlers call.
  window.GardenApp.play = {
    plant: function (i, crop) { state.tool = 'seed'; state.selectedSeed = crop; var ok = applyToolToPlot(state, i); syncAll(state); return ok; },
    water: function (i) { state.tool = 'water'; var ok = applyToolToPlot(state, i); syncAll(state); return ok; },
    compost: function (i) { state.tool = 'compost'; var ok = applyToolToPlot(state, i); syncAll(state); return ok; },
    mulch: function (i) { state.tool = 'mulch'; var ok = applyToolToPlot(state, i); syncAll(state); return ok; },
    harvest: function (i) { state.tool = 'harvest'; var ok = applyToolToPlot(state, i); syncAll(state); return ok; },
    sell: function () { var v = sellBasket(state); syncAll(state); return v; },
    buy: function (crop) { var ok = buySeed(state, crop); syncAll(state); return ok; },
    endDay: function () { endDay(); return state.day; },
    closeModal: function () { hideModal(); },
    pause: function () { if (!state.paused) togglePause(); return state.paused; },
    resume: function () { if (state.paused) togglePause(); return state.paused; },
    isPaused: function () { return state.paused; },
    getState: function () { return JSON.parse(JSON.stringify(state)); }
  };

  document.addEventListener('DOMContentLoaded', function () {
    window.GardenApp.state = initGardenGame();
  });
})();
