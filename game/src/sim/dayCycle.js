// TERRACOTTA ALMANAC — day loop: planting, harvesting, selling, the Market
// Order, the overnight transition and the Day 12 Harvest Festival.
function plantSeed(state, index, cropId) {
  const plot = getPlot(state, index);
  const def = getCropDef(cropId);
  if (!plot || !def) return false;
  if (plot.crop) { state.message = 'That plot is already planted.'; return false; }
  if ((state.seeds[cropId] || 0) <= 0) {
    // No packet left: buy one on the spot if the coins cover it.
    if (state.coins < def.seed) { state.message = 'No ' + def.name + ' seeds left and not enough coins (' + def.seed + 'g).'; return false; }
    state.coins -= def.seed;
    state.message = 'Bought 1 ' + def.name + ' seed for ' + def.seed + 'g. ';
  } else {
    state.seeds[cropId] -= 1;
    state.message = '';
  }
  if (!useDrop(state)) return false;
  plot.crop = cropId; plot.age = 0; plot.withered = false;
  if (cropId === 'pumpkin') plot.fertility = Math.max(1, plot.fertility - 1); // -1 now, -1 at harvest
  state.message += def.name + ' planted — ripe in ' + def.days + ' days. Keep it damp!';
  return true;
}
function buySeed(state, cropId) {
  const def = getCropDef(cropId);
  if (!def) return false;
  if (state.coins < def.seed) { state.message = 'Not enough coins for a ' + def.name + ' seed (' + def.seed + 'g).'; return false; }
  state.coins -= def.seed;
  state.seeds[cropId] = (state.seeds[cropId] || 0) + 1;
  state.message = 'Bought 1 ' + def.name + ' seed packet (' + def.seed + 'g).';
  return true;
}
function harvestCrop(state, index) {
  const plot = getPlot(state, index);
  if (!plot || !plot.crop) return false;
  const def = getCropDef(plot.crop);
  if (!isRipe(def, plot.age)) {
    state.message = 'Not ripe yet — ' + GROWTH_STAGES[stageOf(def, plot.age)] + ' stage, ripe in ' + daysToRipe(def, plot.age) + ' day(s).';
    return false;
  }
  if (!useDrop(state)) return false;
  const golden = plot.fertility >= MAX_FERTILITY;
  let value = def.sell;
  if (golden) value = Math.round(value * 1.5);
  value = Math.round(value * computeCompanionBonus(state, index));
  if (state.day === SEASON_CONFIG[state.season].marketDay) value = Math.round(value * 1.25); // Market Day prices
  state.basket[plot.crop] = (state.basket[plot.crop] || 0) + 1;
  state.basketValue += value;
  state.seasonHarvestValue += value;
  state.festivalPoints += def.festival;
  state.todayHarvestValue += value;
  state.todayHarvestCount += 1;
  state.lastHarvest = { crop: plot.crop, value: value, golden: golden, index: index };
  if (def.regrow > 0) {
    // Regrow crops stay in the ground and fruit again in 2 days.
    plot.age = Math.max(0, (def.days - 1) - def.regrow);
    if (def.heavy) plot.fertility = Math.max(1, plot.fertility - 1);
  } else {
    if (def.heavy) plot.fertility = Math.max(1, plot.fertility - 2);
    plot.crop = null; plot.age = 0;
  }
  state.message = 'Harvested ' + def.name + (golden ? ' — GOLDEN! +' : ' +') + value + 'g in the basket.';
  return true;
}
function sellBasket(state) {
  const count = basketCount(state);
  if (count === 0) { state.message = 'Basket is empty — harvest something first.'; return 0; }
  let total = state.basketValue;
  if (state.day === SEASON_CONFIG[state.season].marketDay) total = Math.round(total * 1.25);
  state.coins += total;
  state.seasonCoins += total;
  state.basket = { radish: 0, pea: 0, tomato: 0, marigold: 0, saffron: 0, pumpkin: 0 };
  state.basketValue = 0;
  state.message = 'Sold the basket for +' + total + 'g' + (state.day === SEASON_CONFIG[state.season].marketDay ? ' (Market Day +25%).' : '.');
  return total;
}
function deliverMarketOrder(state) {
  // Day 6 Market Order: 3 Tomato + 2 Radish from the basket earns +45g.
  if (state.marketDone) { state.message = 'Market Order already delivered.'; return false; }
  if ((state.basket.tomato || 0) < 3 || (state.basket.radish || 0) < 2) {
    state.message = 'Market Order needs 3 Tomato + 2 Radish in the basket.';
    return false;
  }
  state.basket.tomato -= 3;
  state.basket.radish -= 2;
  state.basketValue = Math.max(0, state.basketValue - (3 * getCropDef('tomato').sell + 2 * getCropDef('radish').sell));
  state.coins += 45;
  state.seasonCoins += 45;
  state.marketDone = true;
  state.message = 'Market Order delivered! Bonus +45g.';
  return true;
}
function evaluateFestival(state) {
  const target = SEASON_CONFIG[state.season].festivalTarget;
  const variety = basketVariety(state);
  const score = state.seasonCoins + variety * 20 + state.festivalPoints * 10;
  const won = score >= target;
  const ribbon = won ? (variety >= 5 ? 'Golden Season Ribbon' : 'Season Ribbon') : null;
  if (won) { state.seeds.saffron += 1; state.seeds.pumpkin += 1; }
  state.ribbon = ribbon;
  return { won: won, ribbon: ribbon, score: score, target: target, coins: state.seasonCoins, variety: variety, points: state.festivalPoints };
}
function advanceDay(state) {
  const weather = weatherOf(state, state.day);
  const summary = carrySoilOvernight(state, weather);
  const incomeToday = state.todayHarvestValue;
  const harvestCount = state.todayHarvestCount;
  const cfg = SEASON_CONFIG[state.season];
  if (state.day >= cfg.days) {
    const festival = evaluateFestival(state);
    state.lastSummary = { summary: summary, weather: weather, festival: festival, day: state.day, seasonEnd: true };
    return { summary: summary, weather: weather, festival: festival, seasonEnd: true, day: state.day, tomorrow: null, incomeToday: incomeToday, harvestCount: harvestCount };
  }
  const doneDay = state.day;
  state.day += 1;
  state.drops = DROPS_PER_DAY;
  state.todayHarvestValue = 0;
  state.todayHarvestCount = 0;
  const tomorrow = weatherOf(state, state.day);
  state.lastSummary = { summary: summary, weather: weather, festival: null, day: doneDay, seasonEnd: false };
  return { summary: summary, weather: weather, festival: null, seasonEnd: false, day: doneDay, tomorrow: tomorrow, incomeToday: incomeToday, harvestCount: harvestCount };
}
function startNextSeason(state) {
  state.seasonIndex += 1;
  state.season = nextSeasonName(state.season);
  state.day = 1;
  state.drops = DROPS_PER_DAY;
  state.seasonCoins = 0;
  state.seasonHarvestValue = 0;
  state.festivalPoints = 0;
  state.marketDone = false;
  state.ribbon = null;
  state.todayHarvestValue = 0;
  state.todayHarvestCount = 0;
  state.forecast = getDayForecast(state.season, state.rng);
  state.plots.forEach(function (p) { p.moisture = 1; });
  state.message = 'A new season dawns: ' + state.season + '. The beds remember their soil.';
}
