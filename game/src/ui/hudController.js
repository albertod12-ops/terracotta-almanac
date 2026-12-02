// TERRACOTTA ALMANAC — HUD controller: season calendar strip, seed tray,
// harvest basket, message line and the Day Summary / Almanac modal.
function el(id) { return document.getElementById(id); }
function svgIcon(name, size) {
  const s = size || 26;
  const open = '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="#5D4037" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">';
  if (name === 'sun') return open + '<circle cx="12" cy="12" r="4" fill="#FFD54F" stroke="#B8860B"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  if (name === 'cloud') return open + '<path d="M17.5 19a4.5 4.5 0 0 0 0-9 6 6 0 0 0-11.5 1.5A4 4 0 0 0 7 19h10.5z" fill="#ECEFF1"/></svg>';
  if (name === 'rain') return open + '<path d="M17.5 15a4.5 4.5 0 0 0 0-9 6 6 0 0 0-11.5 1.5A4 4 0 0 0 7 15h10.5z" fill="#B0BEC5"/><path d="M8 18l-1 2.5M12 18l-1 2.5M16 18l-1 2.5" stroke="#42A5F5"/></svg>';
  if (name === 'heat') return open + '<circle cx="12" cy="10" r="4" fill="#FF7043" stroke="#BF360C"/><path d="M12 2v2M5 5l1.5 1.5M19 5l-1.5 1.5M4 17c2-2 4 2 6 0s4 2 6 0 4 2 4 0" stroke="#E65100"/></svg>';
  if (name === 'breeze') return open + '<path d="M3 8h9a3 3 0 1 0-3-3M3 12h13a3 3 0 1 1-3 3M3 16h6a2.5 2.5 0 1 1-2.5 2.5" stroke="#42A5F5"/></svg>';
  if (name === 'coin') return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#FFD54F" stroke="#B8860B" stroke-width="2"/><text x="12" y="16.5" font-size="12" font-weight="bold" text-anchor="middle" fill="#8D6E00">g</text></svg>';
  if (name === 'drop') return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24"><path d="M12 2.7S6 10 6 14a6 6 0 0 0 12 0c0-4-6-11.3-6-11.3z" fill="#7CE0F4" stroke="#0288D1" stroke-width="1.6"/></svg>';
  if (name === 'trophy') return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24"><path d="M7 4h10v5a5 5 0 0 1-10 0V4z" fill="#FFD54F" stroke="#B8860B" stroke-width="1.6"/><path d="M7 5H4a3 3 0 0 0 3 4M17 5h3a3 3 0 0 1-3 4M12 14v3M8 21h8M10 17h4" fill="none" stroke="#B8860B" stroke-width="1.8"/></svg>';
  if (name === 'basket') return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24"><path d="M4 10h16l-1.5 9h-13L4 10z" fill="#A1887F" stroke="#5D4037" stroke-width="1.6"/><path d="M8 10c0-4 8-4 8 0" fill="none" stroke="#5D4037" stroke-width="1.8"/></svg>';
  return open + '</svg>';
}
function weatherIconName(w) {
  if (w === 'Rain') return 'rain';
  if (w === 'Heatwave') return 'heat';
  if (w === 'Cloudy') return 'cloud';
  if (w === 'Breeze') return 'breeze';
  return 'sun';
}
function syncSeasonCalendar(state) {
  const cfg = SEASON_CONFIG[state.season];
  let tag = '';
  if (state.day === cfg.marketDay) tag = ' · MARKET';
  if (state.day === cfg.festivalDay) tag = ' · FESTIVAL';
  el('season-label').textContent = state.season.toUpperCase() + ' · DAY ' + state.day + '/' + cfg.days + tag;
  const strip = el('calendar-strip');
  strip.innerHTML = '';
  for (let d = 1; d <= cfg.days; d++) {
    const cell = document.createElement('span');
    cell.className = 'cal-day' + (d === state.day ? ' today' : '') + (d < state.day ? ' past' : '') +
      (d === cfg.marketDay ? ' market' : '') + (d === cfg.festivalDay ? ' festival' : '');
    let mark = '';
    if (d === cfg.marketDay) mark = '$';
    if (d === cfg.festivalDay) mark = '★';
    cell.textContent = d + mark;
    cell.title = weatherOf(state, d) + (d === cfg.marketDay ? ' — Market Order' : '') + (d === cfg.festivalDay ? ' — Harvest Festival' : '');
    strip.appendChild(cell);
  }
  const fc = el('forecast');
  fc.innerHTML = '';
  for (let i = 0; i < 3; i++) {
    const d = state.day + i;
    if (d > cfg.days) break;
    const w = weatherOf(state, d);
    const g = document.createElement('span');
    g.className = 'fc-day';
    g.innerHTML = svgIcon(weatherIconName(w), 26) + '<span class="fc-label">D' + d + '</span>';
    g.title = 'Day ' + d + ': ' + w;
    fc.appendChild(g);
  }
  el('coins').innerHTML = svgIcon('coin', 24) + '<span>' + state.coins + 'g</span>';
  el('drops').innerHTML = svgIcon('drop', 22) + '<span>' + state.drops + ' / ' + DROPS_PER_DAY + '</span>';
  const prog = festivalProgress(state);
  const target = festivalTarget(state);
  const scored = Math.round(state.seasonHarvestValue + state.festivalPoints * 10);
  el('festival-progress').innerHTML = '<span class="fest-label">' + svgIcon('trophy', 20) + ' FESTIVAL</span>' +
    '<span class="fest-bar"><span class="fest-fill" style="width:' + Math.round(prog * 100) + '%"></span></span>' +
    '<span class="fest-num">' + scored + '/' + target + '</span>';
}
function syncInventories(state) {
  const tray = el('seed-tray');
  tray.innerHTML = '';
  CROP_ORDER.forEach(function (id, i) {
    const def = getCropDef(id);
    const btn = document.createElement('button');
    btn.className = 'seed-card' + (state.selectedSeed === id && state.tool === 'seed' ? ' active' : '');
    btn.setAttribute('data-crop', id);
    btn.innerHTML = '<span class="seed-dot" style="background:' + def.color + '"></span>' +
      '<span class="seed-name">' + def.name + '</span>' +
      '<span class="seed-meta">' + def.seed + 'g · ' + def.days + 'd' + (def.regrow ? '↻' : '') + (def.festival >= 3 ? '★' : '') + ' · <b>×' + (state.seeds[id] || 0) + '</b></span>' +
      '<span class="seed-key">[' + (i + 1) + ']</span>';
    btn.title = def.blurb;
    btn.addEventListener('click', function () {
      state.tool = 'seed'; state.selectedSeed = id;
      state.message = def.name + ' selected — click an empty plot to plant. ' + def.blurb;
      syncAll(state);
    });
    tray.appendChild(btn);
  });
  const basket = el('basket');
  basket.innerHTML = '';
  let any = false;
  CROP_ORDER.forEach(function (id) {
    const n = state.basket[id] || 0;
    if (n <= 0) return;
    any = true;
    const def = getCropDef(id);
    const chip = document.createElement('span');
    chip.className = 'basket-chip';
    chip.title = def.name;
    chip.innerHTML = '<span class="seed-dot" style="background:' + def.color + '"></span>' + def.short + ' <b>×' + n + '</b>';
    basket.appendChild(chip);
  });
  if (!any) basket.innerHTML = '<span class="basket-empty">Basket empty — harvest ripe crops.</span>';
  el('basket-count').textContent = basketCount(state) + ' in basket · ' + state.basketValue + 'g';
  el('message').textContent = state.message || '';
}
function syncTools(state) {
  document.querySelectorAll('.tool-btn').forEach(function (btn) {
    btn.classList.toggle('active', state.tool === btn.getAttribute('data-tool'));
  });
}
function syncOrderCard(state) {
  const card = el('order-card');
  if (!card) return;
  const cfg = SEASON_CONFIG[state.season];
  const target = festivalTarget(state);
  // Same score as the top bar (season harvest + festival points), so the two
  // numbers never disagree on screen.
  const score = Math.round(state.seasonHarvestValue + state.festivalPoints * 10);
  if (state.day < cfg.marketDay) {
    card.innerHTML = '<b>Market Order · Day ' + cfg.marketDay + ':</b> Tomato ' + (state.basket.tomato || 0) + '/3 · Radish ' +
      (state.basket.radish || 0) + '/2 — deliver for <b>+45g</b> · sale prices +25% on Market Day';
  } else if (state.day === cfg.marketDay) {
    card.innerHTML = state.marketDone
      ? '<b>Market Order ✓ DELIVERED</b> · Tomato 3/3 · Radish 2/2 · <b>+45g bonus</b> · sale prices +25% today'
      : '<b>Market Order · TODAY:</b> Tomato ' + (state.basket.tomato || 0) + '/3 · Radish ' + (state.basket.radish || 0) +
        '/2 — deliver for <b>+45g</b> · sale prices +25%';
  } else if (state.day < cfg.festivalDay) {
    card.innerHTML = '<b>Harvest Festival · Day ' + cfg.festivalDay + ':</b> score ' + score + '/' + target +
      ' · <b>Festival Bonus: Saffron &amp; Pumpkin ×1.5</b> · kinds ' + basketVariety(state) + '/6';
  } else {
    const tier = score >= target ? 'Gold' : (score >= Math.round(target * 0.6) ? 'Silver' : 'Bronze');
    card.innerHTML = '<b>Harvest Festival · Prize Tier: ' + tier + '</b> · score ' + score + '/' + target +
      ' · Saffron &amp; Pumpkin ×1.5 · kinds ' + basketVariety(state) + '/6';
  }
}
function syncAll(state) {
  syncSeasonCalendar(state);
  syncInventories(state);
  syncTools(state);
  syncOrderCard(state);
}
function renderDayRibbon(state, result) {
  // Day summary as a slim ribbon above the dock — it never covers a bed.
  const ribbon = el('day-ribbon');
  const cfg = SEASON_CONFIG[state.season];
  const sum = result.summary;
  const bits = [];
  bits.push('<b>Day ' + result.day + ' complete</b> · ' + result.weather + ' · ' + sum.grew + ' crops grew · ' +
    sum.moist + ' plots hold moisture' + (sum.rained ? ' · rain watered every bed +1' : '') +
    (sum.fixed ? ' · pea fixed +' + sum.fixed + ' fertility' : ''));
  if (sum.died.length) bits.push('<span class="warn">' + sum.died.length + ' Saffron withered on dry soil.</span>');
  bits.push('Harvest <b>+' + result.incomeToday + 'g</b> (' + result.harvestCount + ' crops) · season <b>' + state.seasonCoins + 'g</b>');
  if (result.festival) {
    const f = result.festival;
    bits.push('<b>Harvest Festival — ' + (f.won ? 'won the ' + (f.ribbon || 'Ribbon') + '!' : 'ribbon slipped away.') +
      '</b> Score ' + f.score + '/' + f.target + '.');
    ribbon.innerHTML = bits.join(' ') + ' <button id="next-season-btn" class="ribbon-btn">Start ' + nextSeasonName(state.season) + ' Season</button>';
  } else {
    bits.push('Tomorrow: <b>Day ' + state.day + ' — ' + result.tomorrow + '</b>' +
      (state.day === cfg.marketDay ? ' · <b>Market Order day!</b>' : '') +
      (state.day === cfg.festivalDay ? ' · <b>Harvest Festival day!</b>' : ''));
    ribbon.innerHTML = bits.join(' ') + ' <button id="start-day-btn" class="ribbon-btn">Start Day ' + state.day + ' [Enter]</button>';
  }
  ribbon.classList.remove('hidden');
  const nextBtn = el('next-season-btn');
  if (nextBtn) nextBtn.addEventListener('click', function () {
    startNextSeason(state);
    ribbon.classList.add('hidden');
    syncAll(state);
  });
  const startBtn = el('start-day-btn');
  if (startBtn) startBtn.addEventListener('click', function () {
    ribbon.classList.add('hidden');
    syncAll(state);
  });
}
function hideModal() { el('day-ribbon').classList.add('hidden'); }
function isModalOpen() { return !el('day-ribbon').classList.contains('hidden'); }
