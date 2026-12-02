// TERRACOTTA ALMANAC — courtyard renderer: limestone tiles, cedar raised beds,
// wet/dry soil and the five growth stages of every crop.
// Garden band: y 78-688 (beds + paths = 74% of the 800px stage).
const BED_W = 560;
const BED_H = 268;
const BED_FRAME = 14;
const BED_POS = [{ x: 44, y: 86 }, { x: 696, y: 86 }, { x: 44, y: 410 }, { x: 696, y: 410 }];
const PLOT_W = 168;
const PLOT_H = 112;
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
  if (moisture >= 3) return '#2A1A10';
  if (moisture === 2) return '#362217';
  if (moisture === 1) return '#7A5A40';
  return '#A6896B';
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
  // Wet sheen on soaked soil.
  if (plot.moisture >= 2) {
    ctx.fillStyle = 'rgba(124,224,244,0.35)';
    ctx.fillRect(rect.x + 10, rect.y + rect.h - 12, rect.w - 20, 3);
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
  // Withered husk left behind by a dead Saffron.
  if (plot.withered && !plot.crop) {
    ctx.strokeStyle = '#5D4037'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(rect.x + rect.w / 2 - 14, rect.y + rect.h - 18);
    ctx.lineTo(rect.x + rect.w / 2 + 12, rect.y + rect.h - 34); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(rect.x + rect.w / 2 + 14, rect.y + rect.h - 18);
    ctx.lineTo(rect.x + rect.w / 2 - 10, rect.y + rect.h - 32); ctx.stroke();
  }
}
function leaf(ctx, x, y, rx, ry, rot, fill) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.fillStyle = fill; ctx.fill();
  ctx.strokeStyle = '#1E3D12'; ctx.lineWidth = 2; ctx.stroke();
}
// Big, clearly distinct silhouettes: each stage fills a large part of its plot.
function drawCropStage(ctx, cropId, stage, cx, cy, golden) {
  const def = getCropDef(cropId);
  if (!def) return;
  // Soft ground shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.16)';
  ctx.beginPath(); ctx.ellipse(cx, cy + 38, 40, 8, 0, 0, Math.PI * 2); ctx.fill();
  if (stage === 0) {
    // Seeds in a row on a small mound.
    ctx.fillStyle = '#8D6E63';
    ctx.beginPath(); ctx.ellipse(cx, cy + 26, 34, 10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#F5E6C8';
    ctx.strokeStyle = '#5D4037'; ctx.lineWidth = 2;
    [[-20, 20], [0, 12], [20, 20]].forEach(function (p) {
      ctx.beginPath(); ctx.arc(cx + p[0], cy + p[1], 5.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    });
    return;
  }
  if (stage === 1) {
    // Two young sprout leaves, clearly visible.
    ctx.fillStyle = def.leaf;
    ctx.strokeStyle = '#1E3D12'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(cx, cy + 14);
    ctx.quadraticCurveTo(cx - 26, cy - 14, cx - 13, cy - 34);
    ctx.quadraticCurveTo(cx - 3, cy - 12, cx, cy + 14); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx, cy + 14);
    ctx.quadraticCurveTo(cx + 26, cy - 14, cx + 13, cy - 34);
    ctx.quadraticCurveTo(cx + 3, cy - 12, cx, cy + 14); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#8D6E63';
    ctx.beginPath(); ctx.ellipse(cx, cy + 26, 30, 8, 0, 0, Math.PI * 2); ctx.fill();
    return;
  }
  // Leafy rosette for stages 2-4: ~100px wide, half the plot.
  const leafR = stage === 2 ? 26 : 30;
  for (let a = 0; a < 5; a++) {
    const ang = (a / 5) * Math.PI * 2 - Math.PI / 2;
    leaf(ctx, cx + Math.cos(ang) * 22, cy - 2 + Math.sin(ang) * 14, leafR, leafR * 0.55, ang, def.leaf);
  }
  if (stage === 2) return;
  if (cropId === 'pea') {
    // Tall bamboo trellis + white flowers / fat green pods.
    ctx.strokeStyle = '#8D6E63'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(cx - 36, cy + 16); ctx.lineTo(cx - 26, cy - 62); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + 36, cy + 16); ctx.lineTo(cx + 26, cy - 62); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - 33, cy - 28); ctx.lineTo(cx + 33, cy - 28); ctx.stroke();
    if (stage === 3) {
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#1E3D12'; ctx.lineWidth = 2;
      [[-14, -44], [14, -50], [0, -30]].forEach(function (p) {
        ctx.beginPath(); ctx.arc(cx + p[0], cy + p[1], 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      });
      return;
    }
    ctx.fillStyle = '#7CB342';
    ctx.strokeStyle = '#1E3D12'; ctx.lineWidth = 2;
    [[-16, -46], [12, -54], [0, -20]].forEach(function (p) {
      ctx.beginPath(); ctx.ellipse(cx + p[0], cy + p[1], 8, 17, 0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    });
    return;
  }
  if (cropId === 'pumpkin' && stage === 3) {
    // Big yellow flower on the spreading vine.
    ctx.fillStyle = '#FFD54F';
    ctx.strokeStyle = '#1E3D12'; ctx.lineWidth = 2;
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2;
      ctx.beginPath(); ctx.arc(cx + Math.cos(a) * 15, cy - 30 + Math.sin(a) * 13, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    ctx.fillStyle = '#FF8F00';
    ctx.beginPath(); ctx.arc(cx, cy - 30, 9, 0, Math.PI * 2); ctx.fill();
    return;
  }
  if (stage === 3) {
    // Big bud / first bloom.
    ctx.fillStyle = def.color;
    ctx.strokeStyle = '#1E3D12'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, cy - 32, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#FFF8E1';
    ctx.beginPath(); ctx.arc(cx, cy - 32, 6, 0, Math.PI * 2); ctx.fill();
    return;
  }
  // Stage 4 — ripe: big fruit / full bloom + sparkle. Golden harvests get a gold ring.
  ctx.fillStyle = def.color;
  ctx.strokeStyle = '#1E3D12'; ctx.lineWidth = 2;
  if (cropId === 'pumpkin') {
    ctx.beginPath(); ctx.ellipse(cx, cy + 6, 52, 36, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#5D4037'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(cx, cy - 30); ctx.quadraticCurveTo(cx + 6, cy - 42, cx + 14, cy - 38); ctx.stroke();
    ctx.strokeStyle = '#E65100'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(cx - 18, cy - 26); ctx.quadraticCurveTo(cx - 24, cy + 6, cx - 18, cy + 34); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + 18, cy - 26); ctx.quadraticCurveTo(cx + 24, cy + 6, cx + 18, cy + 34); ctx.stroke();
  } else if (cropId === 'saffron') {
    for (let s = 0; s < 5; s++) {
      const sa = (s / 5) * Math.PI * 2 - Math.PI / 2;
      ctx.beginPath(); ctx.ellipse(cx + Math.cos(sa) * 18, cy - 30 + Math.sin(sa) * 14, 14, 9, sa, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    ctx.strokeStyle = '#FFD54F'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(cx, cy - 30); ctx.lineTo(cx, cy - 52); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx, cy - 30); ctx.lineTo(cx - 9, cy - 46); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx, cy - 30); ctx.lineTo(cx + 9, cy - 46); ctx.stroke();
  } else if (cropId === 'marigold') {
    // Golden glow halo, then six big gold petals.
    ctx.fillStyle = 'rgba(251,192,45,0.30)';
    ctx.beginPath(); ctx.arc(cx, cy - 30, 38, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = def.color;
    for (let m = 0; m < 6; m++) {
      const ma = (m / 6) * Math.PI * 2;
      ctx.beginPath(); ctx.arc(cx + Math.cos(ma) * 20, cy - 30 + Math.sin(ma) * 17, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    ctx.fillStyle = '#FF8F00';
    ctx.beginPath(); ctx.arc(cx, cy - 30, 10, 0, Math.PI * 2); ctx.fill();
  } else if (cropId === 'radish') {
    // Big magenta root half-buried, leaves up.
    ctx.fillStyle = def.color;
    ctx.beginPath(); ctx.ellipse(cx, cy + 16, 28, 22, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#F8BBD0';
    ctx.beginPath(); ctx.ellipse(cx, cy + 22, 13, 9, 0, 0, Math.PI * 2); ctx.fill();
  } else {
    // Tomato: three big red fruits with highlights.
    [[-28, -20], [0, -36], [28, -20]].forEach(function (p) {
      ctx.beginPath(); ctx.arc(cx + p[0], cy + p[1], 17, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.beginPath(); ctx.arc(cx + p[0] - 6, cy + p[1] - 6, 4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = def.color;
    });
  }
  // Ripe sparkle.
  ctx.fillStyle = golden ? '#FFD54F' : 'rgba(255,255,255,0.95)';
  ctx.beginPath(); ctx.arc(cx + 40, cy - 50, golden ? 5 : 4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(cx - 42, cy - 40, 3, 0, Math.PI * 2); ctx.fill();
  if (golden) {
    ctx.strokeStyle = '#FFD54F'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(cx, cy - 8, 48, 0, Math.PI * 2); ctx.stroke();
  }
}
function renderRaisedBeds(ctx, state, hoverIndex) {
  for (let b = 0; b < 4; b++) {
    const bed = BED_POS[b];
    // Cedar frame + dark edge + plank seams.
    ctx.fillStyle = '#7D4E2D';
    roundRect(ctx, bed.x, bed.y, BED_W, BED_H, 10); ctx.fill();
    ctx.strokeStyle = '#472A16'; ctx.lineWidth = 3;
    roundRect(ctx, bed.x, bed.y, BED_W, BED_H, 10); ctx.stroke();
    ctx.strokeStyle = 'rgba(71,42,22,0.5)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(bed.x + 6, bed.y + BED_H / 2); ctx.lineTo(bed.x + BED_W - 6, bed.y + BED_H / 2); ctx.stroke();
    for (let s = 0; s < 6; s++) {
      const idx = b * 6 + s;
      const rect = plotRect(b, s);
      drawSoil(ctx, rect, state.plots[idx]);
      const plot = state.plots[idx];
      if (plot.crop) {
        const c = plotCenter(idx);
        drawCropStage(ctx, plot.crop, stageOf(getCropDef(plot.crop), plot.age), c.x, c.y, plot.fertility >= 3);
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
function renderCourtyard(ctx, state, hoverIndex) {
  // Limestone tile floor.
  ctx.fillStyle = '#EAE0CE';
  ctx.fillRect(0, 0, 1280, 800);
  ctx.strokeStyle = 'rgba(120,100,70,0.22)'; ctx.lineWidth = 1;
  for (let tx = 0; tx <= 1280; tx += 80) { ctx.beginPath(); ctx.moveTo(tx, 78); ctx.lineTo(tx, 688); ctx.stroke(); }
  for (let ty = 78; ty <= 688; ty += 80) { ctx.beginPath(); ctx.moveTo(0, ty); ctx.lineTo(1280, ty); ctx.stroke(); }
  // Stone cross-paths between the beds (vertical x 604-676, horizontal y 354-410).
  ctx.fillStyle = '#CFC4AC';
  ctx.fillRect(604, 86, 72, 592);
  ctx.fillRect(36, 354, 1208, 56);
  ctx.strokeStyle = 'rgba(90,75,50,0.35)'; ctx.lineWidth = 1;
  for (let s = 0; s < 8; s++) { ctx.beginPath(); ctx.moveTo(604, 100 + s * 74); ctx.lineTo(676, 100 + s * 74); ctx.stroke(); }
  for (let s = 0; s < 16; s++) { ctx.beginPath(); ctx.moveTo(50 + s * 76, 354); ctx.lineTo(50 + s * 76, 410); ctx.stroke(); }
  // Terracotta pots sitting on the stone paths.
  drawPot(ctx, 640, 116);
  drawPot(ctx, 640, 246);
  drawPot(ctx, 72, 384);
  drawPot(ctx, 1208, 384);
  // Compost mound at the bottom of the vertical path (clickable: +fertility).
  ctx.fillStyle = '#6D4C41';
  ctx.beginPath(); ctx.ellipse(640, 644, 30, 15, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#4E342E';
  ctx.beginPath(); ctx.ellipse(640, 640, 20, 9, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2E7D32';
  ctx.beginPath(); ctx.arc(632, 628, 5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(644, 626, 6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(650, 630, 4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#4E342E';
  ctx.font = 'bold 11px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('COMPOST', 640, 672);
  renderRaisedBeds(ctx, state, hoverIndex);
  // Light of day: warm gold at dusk, soft morning glow otherwise.
  if (state.lighting === 'dusk' || state.day >= 11) {
    const grad = ctx.createLinearGradient(0, 78, 0, 688);
    grad.addColorStop(0, 'rgba(255,170,60,0)');
    grad.addColorStop(1, 'rgba(255,170,60,0.16)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 78, 1280, 610);
  } else if (state.lighting === 'morning') {
    ctx.fillStyle = 'rgba(255,220,130,0.06)';
    ctx.fillRect(0, 78, 1280, 610);
  }
}
