// TERRACOTTA ALMANAC — seasons, weather and the 12-day almanac calendar.
const SEASON_CONFIG = {
  Spring: { name: 'Spring', days: 12, marketDay: 6, festivalDay: 12, festivalTarget: 300, tint: '#FFF3D6' },
  Summer: { name: 'Summer', days: 12, marketDay: 6, festivalDay: 12, festivalTarget: 420, tint: '#FFE9B8' },
  Autumn: { name: 'Autumn', days: 12, marketDay: 6, festivalDay: 12, festivalTarget: 560, tint: '#FFD9A0' },
};
const SEASON_ORDER = ['Spring', 'Summer', 'Autumn'];
const WEATHER_EFFECTS = {
  Sunny:    { evap: 1,  label: 'Sunny',    note: 'Sun dries the beds by 1 step overnight.' },
  Cloudy:   { evap: 1,  label: 'Cloudy',   note: 'Mild day. Soil dries 1 step overnight.' },
  Rain:     { evap: 0,  label: 'Rain',     note: 'Rain waters every bed +1 for free.' },
  Heatwave: { evap: 2,  label: 'Heatwave', note: 'Harsh sun: soil dries 2 steps overnight.' },
  Breeze:   { evap: 1,  label: 'Breeze',   note: 'A dry wind. Soil dries 1 step overnight.' },
};

// Seeded RNG (mulberry32) so staged screenshots are stable for a given seed.
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// A 12-day forecast for a season: mostly kind weather, some rain, rare heatwaves.
function getDayForecast(season, rng) {
  const out = [];
  for (let d = 0; d < 12; d++) {
    const r = rng();
    let w = 'Sunny';
    if (r < 0.42) w = 'Sunny';
    else if (r < 0.66) w = 'Cloudy';
    else if (r < 0.86) w = 'Rain';
    else if (r < 0.94) w = 'Heatwave';
    else w = 'Breeze';
    out.push(w);
  }
  return out;
}
function weatherOf(state, day) { return state.forecast[(day - 1) % 12] || 'Sunny'; }
function nextSeasonName(name) {
  const i = SEASON_ORDER.indexOf(name);
  return SEASON_ORDER[(i + 1) % SEASON_ORDER.length];
}
