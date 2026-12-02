// TERRACOTTA ALMANAC — crop catalogue: six crops, five growth stages each.
// A crop is ripe when its age reaches days-1 (the planting day counts as day 1).
const CROP_CATALOG = {
  radish:   { id: 'radish',   name: 'Radish',           short: 'Radish',   days: 2, seed: 3,  sell: 8,  color: '#D81B60', leaf: '#43A047', regrow: 0, heavy: false, festival: 0, blurb: 'Fast cash. Ready the morning after planting.' },
  pea:      { id: 'pea',      name: 'Snap Pea',         short: 'Pea',      days: 3, seed: 6,  sell: 14, color: '#7CB342', leaf: '#2E7D32', regrow: 2, heavy: false, festival: 1, blurb: 'Climbs bamboo. Regrows every 2 days, +1 Fertility daily.' },
  tomato:   { id: 'tomato',   name: 'Heirloom Tomato',  short: 'Tomato',   days: 4, seed: 10, sell: 26, color: '#E53935', leaf: '#2E7D32', regrow: 2, heavy: true,  festival: 2, blurb: 'Thirsty and tall. Big red fruit, regrows every 2 days.' },
  marigold: { id: 'marigold', name: 'Marigold',         short: 'Marigold', days: 3, seed: 8,  sell: 12, color: '#FBC02D', leaf: '#558B2F', regrow: 0, heavy: false, festival: 1, blurb: 'Companion: blooming stops neighbours drying out, +25% their sale.' },
  saffron:  { id: 'saffron',  name: 'Saffron Crocus',   short: 'Saffron',  days: 5, seed: 20, sell: 60, color: '#8E24AA', leaf: '#33691E', regrow: 0, heavy: true,  festival: 3, blurb: 'Priciest bloom. Withers if its soil is Dry even one day.' },
  pumpkin:  { id: 'pumpkin',  name: 'Festival Pumpkin', short: 'Pumpkin',  days: 6, seed: 15, sell: 45, color: '#F57C00', leaf: '#1B5E20', regrow: 0, heavy: true,  festival: 5, blurb: 'Grows huge. Drains 2 Fertility. The Festival star.' },
};
const CROP_ORDER = ['radish', 'pea', 'tomato', 'marigold', 'saffron', 'pumpkin'];
const GROWTH_STAGES = ['Seed', 'Sprout', 'Leafy', 'Bud', 'Ripe'];
const MOISTURE_NAMES = ['Dry', 'Damp', 'Soaked', 'Mulched'];
const FERTILITY_NAMES = ['Depleted', 'Balanced', 'Rich'];

function getCropDef(id) { return CROP_CATALOG[id] || null; }
function stageOf(def, age) {
  if (!def) return 0;
  return Math.max(0, Math.min(4, Math.round(age / Math.max(1, def.days - 1) * 4)));
}
function isRipe(def, age) { return !!def && age >= def.days - 1; }
function daysToRipe(def, age) { return Math.max(0, (def.days - 1) - age); }
