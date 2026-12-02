// TERRACOTTA ALMANAC — gardener renderer: big straw-hat gardener on the stone
// path, large copper watering can in hand, thick water arc, harvest floats.
// The gardener is drawn ~1.9x life size so the can reads clearly even at 768x480.
const GARDENER_HOME = { x: 640, y: 357 };
const G_SCALE = 1.9;

function drawCan(ctx, cx, cy, side) {
  // Copper body, spout pointing outward (side), handle, verdigris band, shine.
  ctx.fillStyle = '#D97A36';
  ctx.beginPath(); ctx.ellipse(cx, cy, 26, 20, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#7A3B12'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(cx, cy, 26, 20, 0, 0, Math.PI * 2); ctx.stroke();
  // Spout.
  ctx.strokeStyle = '#B85C22'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(cx + side * 22, cy - 4); ctx.lineTo(cx + side * 42, cy - 16); ctx.stroke();
  // Handle.
  ctx.beginPath(); ctx.moveTo(cx - side * 22, cy - 6); ctx.quadraticCurveTo(cx - side * 34, cy - 26, cx - side * 8, cy - 24); ctx.stroke();
  // Verdigris band + copper shine.
  ctx.strokeStyle = '#5E8C7B'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(cx - 16, cy + 10); ctx.lineTo(cx + 16, cy + 10); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.beginPath(); ctx.ellipse(cx - 8, cy - 6, 7, 5, -0.5, 0, Math.PI * 2); ctx.fill();
}
function renderGardener(ctx, state) {
  const g = state.gardener;
  const x = g.x;
  const y = g.y; // feet on the stone path
  const side = g.face >= 0 ? 1 : -1;
  // Soft shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.beginPath(); ctx.ellipse(x, y + 4, 48, 12, 0, 0, Math.PI * 2); ctx.fill();
  // Legs + apron body.
  ctx.fillStyle = '#5D4037';
  ctx.fillRect(x - 22, y - 52, 17, 52);
  ctx.fillRect(x + 5, y - 52, 17, 52);
  ctx.fillStyle = '#2A6B4F';
  ctx.beginPath(); ctx.moveTo(x - 30, y - 92); ctx.lineTo(x + 30, y - 92); ctx.lineTo(x + 25, y - 50); ctx.lineTo(x - 25, y - 50); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#1B4D33'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x - 30, y - 92); ctx.lineTo(x + 30, y - 92); ctx.lineTo(x + 25, y - 50); ctx.lineTo(x - 25, y - 50); ctx.closePath(); ctx.stroke();
  ctx.fillStyle = '#F5E6C8';
  ctx.fillRect(x - 30, y - 92, 60, 14);
  // Head + straw hat.
  ctx.fillStyle = '#E8B98A';
  ctx.beginPath(); ctx.arc(x, y - 106, 20, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#D9B36A';
  ctx.beginPath(); ctx.ellipse(x, y - 118, 38, 11, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x, y - 122, 19, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#8D6E63';
  ctx.fillRect(x - 19, y - 126, 38, 6);
  if (g.planting) {
    // Arm reaching up with a seed packet; the can hangs at the other hip.
    ctx.strokeStyle = '#E8B98A'; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.moveTo(x + 14, y - 82); ctx.lineTo(x + 30, y - 128); ctx.stroke();
    ctx.fillStyle = '#FFF3E0';
    ctx.fillRect(x + 22, y - 152, 26, 32);
    ctx.strokeStyle = '#7A3B12'; ctx.lineWidth = 3;
    ctx.strokeRect(x + 22, y - 152, 26, 32);
    ctx.fillStyle = '#D81B60';
    ctx.beginPath(); ctx.arc(x + 35, y - 138, 6, 0, Math.PI * 2); ctx.fill();
    drawCan(ctx, x - side * 56, y - 52, -side);
    return;
  }
  // Arm + big copper watering can on the facing side.
  ctx.strokeStyle = '#E8B98A'; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(x + side * 18, y - 82); ctx.lineTo(x + side * 56, y - 66); ctx.stroke();
  drawCan(ctx, x + side * 72, y - 58, side);
  if (g.watering) renderWaterArc(ctx, x + side * 114, y - 72, { x: g.tx, y: g.ty }, g.waterT || 0.35);
}
function renderWaterArc(ctx, sx, sy, target, t) {
  // Wide layered water arc, fully static: droplet positions are fixed
  // fractions of the arc, so the same watering pose paints the same pixels
  // no matter when the frame is taken (deterministic screenshots).
  function arcPoint(f, lift) {
    return {
      x: sx + (target.x - sx) * f,
      y: sy + (target.y - sy) * f * f + Math.sin(f * Math.PI) * lift,
    };
  }
  const steps = 24;
  [[-10, 'rgba(124,224,244,0.25)', 10], [0, 'rgba(124,224,244,0.40)', 8], [10, 'rgba(255,255,255,0.35)', 4]].forEach(function (layer) {
    ctx.strokeStyle = layer[1];
    ctx.lineWidth = layer[2];
    ctx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const p = arcPoint(i / steps, -26 + layer[0]);
      if (i === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
    }
    ctx.stroke();
  });
  for (let i = 0; i < 12; i++) {
    const f = (i + 0.5) / 12;
    const p = arcPoint(f, -26);
    ctx.fillStyle = i % 3 === 0 ? '#FFFFFF' : '#7CE0F4';
    ctx.beginPath(); ctx.arc(p.x, p.y, 5.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(2,136,209,0.6)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(p.x, p.y, 5.5, 0, Math.PI * 2); ctx.stroke();
  }
  // Fixed splash ring where the water lands.
  ctx.strokeStyle = 'rgba(124,224,244,0.9)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(target.x, target.y, 24, 8, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = 'rgba(124,224,244,0.6)';
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.4;
    ctx.beginPath(); ctx.arc(target.x + Math.cos(a) * 26, target.y + Math.sin(a) * 8, 3, 0, Math.PI * 2); ctx.fill();
  }
}
function renderParticles(ctx, state) {
  // Floating "+Ng" harvest text lives beside the basket, never over a crop:
  // fixed spot, fixed alpha while alive, so a paused frame is pixel-stable.
  for (const fl of state.floats) {
    if (fl.life <= 0) continue;
    ctx.font = 'bold 24px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(43,33,24,1)';
    ctx.strokeText(fl.text, fl.x, fl.y);
    ctx.fillStyle = fl.color || 'rgba(46,125,50,1)';
    ctx.fillText(fl.text, fl.x, fl.y);
  }
  // Harvest leaf/petal burst: fixed offsets, solid colour, no drift.
  for (const p of state.particles) {
    if (p.life <= 0) continue;
    ctx.fillStyle = p.color || 'rgba(124,224,244,1)';
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r || 3, 0, Math.PI * 2); ctx.fill();
  }
  // Bees hover over blooming flowers at fixed offsets — never clock-driven.
  const blooms = [];
  state.plots.forEach(function (plot, i) {
    if (plot.crop && stageOf(getCropDef(plot.crop), plot.age) >= 3 && !plot.withered) blooms.push(i);
  });
  const beeSpots = [[300, 150], [980, 150], [640, 250]];
  for (let i = 0; i < 3; i++) {
    let bx, by;
    if (i < blooms.length) {
      const c = plotCenter(blooms[i]);
      bx = c.x + [-30, 34, 0][i];
      by = c.y - [72, 64, 82][i];
    } else {
      bx = beeSpots[i][0];
      by = beeSpots[i][1];
    }
    ctx.fillStyle = '#FFC107';
    ctx.beginPath(); ctx.arc(bx, by, 3.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.beginPath(); ctx.ellipse(bx - 2, by - 4, 4, 2.5, -0.4, 0, Math.PI * 2); ctx.fill();
  }
}
