// TERRACOTTA ALMANAC — courtyard renderer: sunlit travertine floor, sage
// grass borders, bright terracotta raised beds, soil that shows its moisture
// and fertility at a glance. Crops themselves live in render/cropRenderer.js.
// Garden band: y 56-722; the four beds cover 65% of the 1280x800 stage.
const BED_W = 584;
const BED_H = 284;
const BED_FRAME = 14;
const BED_POS = [{ x: 30, y: 64 }, { x: 666, y: 64 }, { x: 30, y: 366 }, { x: 666, y: 366 }];
const PLOT_W = 176;
const PLOT_H = 120;
const PLOT_OX = 20;
const PLOT_OY = 18;

function plotRect(bed, slot) {
  const col = slot % 3;
  const row = Math.floor(slot / 3);
  return {
    x: BED_POS[bed].x + PLOT_OX + col * (PLOT_W + 8),
    y: BED_POS[bed].y + PLOT_OY + row * (PLOT_H + 8),
    w: PLOT_W, h: PLOT_H,
  };
}
function plotRects() {
  const out = [];
  for (let b = 0; b < 4; b++) for (let s = 0; s < 6; s++) out.push(plotRect(b, s));
  return out;
}
function plotCenter(index) {
  const r = plotRect(Math.floor(index / 6), index % 6);
  return { x: r.x + r.w / 2, y: r.y + r.h / 2 };
}
function soilColor(moisture) {
  if (moisture >= 3) return '#3A2214';
  if (moisture === 2) return '#472B1A';
  if (moisture === 1) return '#7A5236';
  return '#B8926A';
}
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function drawSoil(ctx, rect, plot) {
  ctx.fillStyle = soilColor(plot.moisture);
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 8);
  ctx.fill();
  // Clod texture: dark speckles when wet, pale when dry.
  ctx.fillStyle = plot.moisture >= 2 ? 'rgba(0,0,0,0.28)' : 'rgba(255,255,255,0.20)';
  for (let i = 0; i < 9; i++) {
    const sx = rect.x + 14 + ((i * 53) % (rect.w - 28));
    const sy = rect.y + 12 + ((i * 37) % (rect.h - 24));
    ctx.beginPath(); ctx.arc(sx, sy, 3, 0, Math.PI * 2); ctx.fill();
  }
  // Dry soil cracks: thin dark forks across the pale ochre.
  if (plot.moisture === 0) {
    ctx.strokeStyle = 'rgba(90,60,30,0.55)'; ctx.lineWidth = 2;
    [[0.2, 0.3, 0.45, 0.5], [0.6, 0.25, 0.75, 0.45], [0.35, 0.65, 0.55, 0.8]].forEach(function (c) {
      ctx.beginPath();
      ctx.moveTo(rect.x + rect.w * c[0], rect.y + rect.h * c[1]);
      ctx.lineTo(rect.x + rect.w * ((c[0] + c[2]) / 2), rect.y + rect.h * ((c[1] + c[3]) / 2) - 4);
      ctx.lineTo(rect.x + rect.w * c[2], rect.y + rect.h * c[3]);
      ctx.stroke();
    });
  }
  // Wet sheen + water droplets on soaked soil.
  if (plot.moisture >= 2) {
    ctx.fillStyle = 'rgba(124,224,244,0.35)';
    ctx.fillRect(rect.x + 10, rect.y + rect.h - 12, rect.w - 20, 3);
    ctx.fillStyle = 'rgba(124,224,244,0.9)';
    for (let d = 0; d < 4; d++) {
      ctx.beginPath(); ctx.arc(rect.x + 24 + d * 42, rect.y + rect.h - 20, 3, 0, Math.PI * 2); ctx.fill();
    }
  }
  // Straw mulch strokes.
  if (plot.mulched) {
    ctx.strokeStyle = '#D9B36A'; ctx.lineWidth = 2;
    for (let m = 0; m < 5; m++) {
      const mx = rect.x + 18 + m * 30;
      ctx.beginPath(); ctx.moveTo(mx, rect.y + 8); ctx.lineTo(mx + 14, rect.y + 16); ctx.stroke();
    }
  }
  // Fertility pips in the plot corner: 1-3 dots, gold on Rich soil.
  for (let f = 0; f < plot.fertility; f++) {
    ctx.fillStyle = plot.fertility >= 3 ? '#FFD54F' : '#8BC34A';
    ctx.beginPath(); ctx.arc(rect.x + rect.w - 12 - f * 12, rect.y + 12, 4, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(rect.x + rect.w - 12 - f * 12, rect.y + 12, 4, 0, Math.PI * 2); ctx.stroke();
  }
  // Rich soil glints gold along the top edge.
  if (plot.fertility >= 3) {
    ctx.fillStyle = 'rgba(255,213,79,0.95)';
    for (let g = 0; g < 5; g++) {
      ctx.beginPath(); ctx.arc(rect.x + 18 + g * 34, rect.y + 10, 2.5, 0, Math.PI * 2); ctx.fill();
    }
  }
  // Withered husk left behind by a dead Saffron.
  if (plot.withered && !plot.crop) {
    ctx.strokeStyle = '#5D4037'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(rect.x + rect.w / 2 - 14, rect.y + rect.h - 18);
    ctx.lineTo(rect.x + rect.w / 2 + 12, rect.y + rect.h - 34); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(rect.x + rect.w / 2 + 14, rect.y + rect.h - 18);
    ctx.lineTo(rect.x + rect.w / 2 - 10, rect.y + rect.h - 32); ctx.stroke();
  }
}
function renderTerracottaBeds(ctx, state, hoverIndex) {
  for (let b = 0; b < 4; b++) {
    const bed = BED_POS[b];
    // Drop shadow, then the bright terracotta frame with a sunlit top lip.
    ctx.fillStyle = 'rgba(60,30,10,0.30)';
    roundRect(ctx, bed.x + 4, bed.y + 8, BED_W, BED_H, 10); ctx.fill();
    ctx.fillStyle = '#C86442';
    roundRect(ctx, bed.x, bed.y, BED_W, BED_H, 10); ctx.fill();
    ctx.fillStyle = '#E28762';
    roundRect(ctx, bed.x + 4, bed.y + 3, BED_W - 8, 12, 6); ctx.fill();
    ctx.strokeStyle = '#8E3B1E'; ctx.lineWidth = 3;
    roundRect(ctx, bed.x, bed.y, BED_W, BED_H, 10); ctx.stroke();
    ctx.strokeStyle = 'rgba(142,59,30,0.5)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(bed.x + 6, bed.y + BED_H / 2); ctx.lineTo(bed.x + BED_W - 6, bed.y + BED_H / 2); ctx.stroke();
    for (let s = 0; s < 6; s++) {
      const idx = b * 6 + s;
      const rect = plotRect(b, s);
      drawSoil(ctx, rect, state.plots[idx]);
      const plot = state.plots[idx];
      if (plot.crop) {
        const c = plotCenter(idx);
        renderBotanicalCropStage(ctx, plot.crop, stageOf(getCropDef(plot.crop), plot.age), c.x, c.y, plot.fertility >= 3);
      }
      if (idx === hoverIndex) {
        ctx.strokeStyle = '#FFD54F'; ctx.lineWidth = 3;
        roundRect(ctx, rect.x - 2, rect.y - 2, rect.w + 4, rect.h + 4, 10); ctx.stroke();
      }
    }
  }
}
function drawPot(ctx, px, py) {
  ctx.fillStyle = '#C1552B';
  ctx.beginPath(); ctx.moveTo(px - 15, py - 6); ctx.lineTo(px + 15, py - 6); ctx.lineTo(px + 11, py + 10); ctx.lineTo(px - 11, py + 10); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#7A2E12'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(px - 15, py - 6); ctx.lineTo(px + 15, py - 6); ctx.stroke();
  ctx.fillStyle = '#2E7D32';
  ctx.beginPath(); ctx.arc(px - 6, py - 12, 7, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(px + 6, py - 14, 8, 0, Math.PI * 2); ctx.fill();
}
function drawFestivalBunting(ctx) {
  // Thin string of festival flags along the top of the garden, Day 12 only.
  const colors = ['#C86442', '#FBC02D', '#7FA36B', '#8E24AA', '#E53935'];
  ctx.strokeStyle = '#5D4037'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, 60); ctx.quadraticCurveTo(640, 76, 1280, 60); ctx.stroke();
  for (let i = 0; i < 32; i++) {
    const fx = 20 + i * 40;
    const fy = 60 + Math.sin((i / 31) * Math.PI) * 8;
    ctx.fillStyle = colors[i % colors.length];
    ctx.beginPath(); ctx.moveTo(fx - 9, fy); ctx.lineTo(fx + 9, fy); ctx.lineTo(fx, fy + 14); ctx.closePath(); ctx.fill();
  }
}
function renderCourtyard(ctx, state, hoverIndex) {
  // Sunlit travertine floor.
  ctx.fillStyle = '#E7DEC8';
  ctx.fillRect(0, 0, 1280, 800);
  ctx.strokeStyle = 'rgba(120,100,70,0.20)'; ctx.lineWidth = 1;
  for (let tx = 0; tx <= 1280; tx += 80) { ctx.beginPath(); ctx.moveTo(tx, 56); ctx.lineTo(tx, 650); ctx.stroke(); }
  for (let ty = 56; ty <= 650; ty += 80) { ctx.beginPath(); ctx.moveTo(0, ty); ctx.lineTo(1280, ty); ctx.stroke(); }
  // Sage grass borders down both sides of the garden band.
  ctx.fillStyle = '#7FA36B';
  ctx.fillRect(0, 56, 30, 666);
  ctx.fillRect(1250, 56, 30, 666);
  ctx.fillStyle = '#6B8F57';
  for (let g = 0; g < 22; g++) {
    const gy = 70 + g * 30;
    ctx.beginPath(); ctx.moveTo(8, gy); ctx.lineTo(14, gy - 12); ctx.lineTo(20, gy); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(1258, gy); ctx.lineTo(1264, gy - 12); ctx.lineTo(1270, gy); ctx.closePath(); ctx.fill();
  }
  // Stone cross-paths between the beds (vertical x 614-666, horizontal y 348-366).
  ctx.fillStyle = '#D8CCB2';
  ctx.fillRect(614, 64, 52, 586);
  ctx.fillRect(30, 348, 1220, 18);
  ctx.strokeStyle = 'rgba(90,75,50,0.30)'; ctx.lineWidth = 1;
  for (let s = 0; s < 8; s++) { ctx.beginPath(); ctx.moveTo(614, 80 + s * 74); ctx.lineTo(666, 80 + s * 74); ctx.stroke(); }
  for (let s = 0; s < 16; s++) { ctx.beginPath(); ctx.moveTo(44 + s * 76, 348); ctx.lineTo(44 + s * 76, 366); ctx.stroke(); }
  // Terracotta pots sitting on the stone paths.
  drawPot(ctx, 640, 120);
  drawPot(ctx, 640, 300);
  drawPot(ctx, 90, 357);
  drawPot(ctx, 1190, 357);
  // Sage tufts along the free strip below the beds.
  ctx.fillStyle = '#7FA36B';
  for (let g = 0; g < 10; g++) {
    const gx = 60 + g * 128;
    ctx.beginPath(); ctx.moveTo(gx, 716); ctx.lineTo(gx + 6, 700); ctx.lineTo(gx + 12, 716); ctx.closePath(); ctx.fill();
  }
  // Compost mound at the bottom of the vertical path (clickable: +fertility).
  ctx.fillStyle = '#6D4C41';
  ctx.beginPath(); ctx.ellipse(640, 700, 30, 14, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#4E342E';
  ctx.beginPath(); ctx.ellipse(640, 696, 20, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2E7D32';
  ctx.beginPath(); ctx.arc(632, 688, 5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(644, 686, 6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(650, 690, 4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#4E342E';
  ctx.font = 'bold 10px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('COMPOST', 640, 676);
  renderTerracottaBeds(ctx, state, hoverIndex);
  if (state.day === SEASON_CONFIG[state.season].festivalDay) drawFestivalBunting(ctx);
  // Light of day: warm gold at dusk, soft morning glow otherwise.
  if (state.lighting === 'dusk' || state.day >= 11) {
    const grad = ctx.createLinearGradient(0, 56, 0, 650);
    grad.addColorStop(0, 'rgba(255,170,60,0)');
    grad.addColorStop(1, 'rgba(255,170,60,0.16)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 56, 1280, 594);
  } else if (state.lighting === 'morning') {
    ctx.fillStyle = 'rgba(255,220,130,0.06)';
    ctx.fillRect(0, 56, 1280, 594);
  }
}
