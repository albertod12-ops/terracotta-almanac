// TERRACOTTA ALMANAC — botanical crop renderer: six crops, five stages each,
// every silhouette drawn to be told apart at thumbnail size (25% zoom).
// Pure canvas drawing: no time, no random numbers — the same state always
// paints the same pixels, so screenshots are byte-identical across runs.
function renderBotanicalCropStage(ctx, cropId, stage, cx, cy, golden) {
  var def = getCropDef(cropId);
  if (!def) return;
  // Soft ground shadow under every plant.
  ctx.fillStyle = 'rgba(0,0,0,0.16)';
  ctx.beginPath(); ctx.ellipse(cx, cy + 40, 42, 8, 0, 0, Math.PI * 2); ctx.fill();
  if (stage === 0) { drawSeedMound(ctx, cx, cy, def); return; }
  if (stage === 1) { drawSprout(ctx, cx, cy, def); return; }
  if (cropId === 'radish') drawRadishPlant(ctx, stage, cx, cy, def);
  else if (cropId === 'pea') drawSnapPeaPlant(ctx, stage, cx, cy, def);
  else if (cropId === 'tomato') drawTomatoPlant(ctx, stage, cx, cy, def);
  else if (cropId === 'marigold') drawMarigoldPlant(ctx, stage, cx, cy, def);
  else if (cropId === 'saffron') drawSaffronPlant(ctx, stage, cx, cy, def);
  else if (cropId === 'pumpkin') drawPumpkinPlant(ctx, stage, cx, cy, def);
  if (stage === 4) {
    // Ripe sparkle: clean four-point stars, never text over the plant.
    // (Rich soil shows only as a gold star — no big ring: a ring on every
    // fertile plot reads as a UI bug at thumbnail size.)
    drawSparkleStar(ctx, cx + 46, cy - 54, 8, golden ? '#FFD54F' : '#FFFFFF');
    drawSparkleStar(ctx, cx - 48, cy - 40, 5, '#FFFFFF');
  }
}
function cropLeaf(ctx, x, y, rx, ry, rot, fill) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.fillStyle = fill; ctx.fill();
  ctx.strokeStyle = '#1E3D12'; ctx.lineWidth = 2; ctx.stroke();
}
function drawSparkleStar(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y);
  ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.closePath();
  ctx.fillStyle = fill; ctx.fill();
  ctx.strokeStyle = 'rgba(30,61,18,0.6)'; ctx.lineWidth = 1; ctx.stroke();
}
function drawSeedMound(ctx, cx, cy, def) {
  // Three seed dots on a mound + a wooden marker flagged in the crop colour.
  ctx.fillStyle = '#8D6E63';
  ctx.beginPath(); ctx.ellipse(cx, cy + 30, 36, 10, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#F5E6C8';
  ctx.strokeStyle = '#5D4037'; ctx.lineWidth = 2;
  [[-20, 24], [0, 16], [20, 24]].forEach(function (p) {
    ctx.beginPath(); ctx.arc(cx + p[0], cy + p[1], 5.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  });
  ctx.fillStyle = '#A1887F';
  ctx.fillRect(cx + 32, cy + 2, 5, 30);
  ctx.fillStyle = def.color;
  ctx.beginPath(); ctx.moveTo(cx + 37, cy + 2); ctx.lineTo(cx + 52, cy + 8); ctx.lineTo(cx + 37, cy + 14); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#1E3D12'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(cx + 37, cy + 2); ctx.lineTo(cx + 52, cy + 8); ctx.lineTo(cx + 37, cy + 14); ctx.closePath(); ctx.stroke();
}
function drawSprout(ctx, cx, cy, def) {
  // Two young cotyledons, pale yellow-green, about a quarter of the plot.
  ctx.strokeStyle = '#1E3D12'; ctx.lineWidth = 2;
  ctx.fillStyle = '#A7D95C';
  ctx.beginPath(); ctx.moveTo(cx, cy + 18);
  ctx.quadraticCurveTo(cx - 26, cy - 10, cx - 13, cy - 32);
  ctx.quadraticCurveTo(cx - 3, cy - 10, cx, cy + 18); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx, cy + 18);
  ctx.quadraticCurveTo(cx + 26, cy - 10, cx + 13, cy - 32);
  ctx.quadraticCurveTo(cx + 3, cy - 10, cx, cy + 18); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#8D6E63';
  ctx.beginPath(); ctx.ellipse(cx, cy + 30, 30, 8, 0, 0, Math.PI * 2); ctx.fill();
}
function drawRadishPlant(ctx, stage, cx, cy, def) {
  // Serrated upright leaves; the magenta bulb swells out of the soil.
  var h = stage === 2 ? 34 : 48;
  ctx.strokeStyle = '#1E3D12'; ctx.lineWidth = 2;
  ctx.fillStyle = def.leaf;
  [[-22, -0.55], [0, 0], [22, 0.55]].forEach(function (l) {
    ctx.beginPath(); ctx.ellipse(cx + l[0], cy + 30 - h / 2, 11, h / 2 + 8, l[1], 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  });
  if (stage === 3) {
    ctx.fillStyle = def.color;
    ctx.beginPath(); ctx.ellipse(cx, cy + 26, 15, 12, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  if (stage === 4) {
    ctx.fillStyle = def.color;
    ctx.beginPath(); ctx.ellipse(cx, cy + 22, 30, 24, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#F8BBD0';
    ctx.beginPath(); ctx.ellipse(cx, cy + 36, 12, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath(); ctx.ellipse(cx - 12, cy + 12, 7, 5, -0.5, 0, Math.PI * 2); ctx.fill();
  }
}
function drawSnapPeaPlant(ctx, stage, cx, cy, def) {
  // Bamboo trellis triangle from stage 2: the tallest, thinnest silhouette.
  ctx.strokeStyle = '#8D6E63'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(cx - 38, cy + 30); ctx.lineTo(cx - 26, cy - 62); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx + 38, cy + 30); ctx.lineTo(cx + 26, cy - 62); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx - 33, cy - 28); ctx.lineTo(cx + 33, cy - 28); ctx.stroke();
  ctx.strokeStyle = def.leaf; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(cx, cy + 30);
  ctx.quadraticCurveTo(cx - 12, cy - 10, cx - 4, cy - 52); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx, cy + 30);
  ctx.quadraticCurveTo(cx + 14, cy - 6, cx + 6, cy - 44); ctx.stroke();
  cropLeaf(ctx, cx - 14, cy - 6, 12, 7, -0.6, def.leaf);
  cropLeaf(ctx, cx + 14, cy - 12, 12, 7, 0.6, def.leaf);
  if (stage === 3) {
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#1E3D12'; ctx.lineWidth = 2;
    [[-14, -46], [14, -52], [0, -30]].forEach(function (p) {
      ctx.beginPath(); ctx.arc(cx + p[0], cy + p[1], 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    });
    return;
  }
  if (stage === 4) {
    ctx.fillStyle = '#9CCC65';
    ctx.strokeStyle = '#1E3D12'; ctx.lineWidth = 2;
    [[-16, -48], [12, -56], [0, -18]].forEach(function (p) {
      ctx.beginPath(); ctx.ellipse(cx + p[0], cy + p[1], 8, 18, 0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    });
    ctx.strokeStyle = '#7CB342'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx + 20, cy - 34, 7, 0.3, Math.PI * 1.4); ctx.stroke();
  }
}
function drawTomatoPlant(ctx, stage, cx, cy, def) {
  // Bushy stem on a wooden stake; stage 3 yellow flowers, stage 4 red cluster.
  ctx.fillStyle = '#8D6E63';
  ctx.fillRect(cx - 38, cy - 52, 6, 84);
  ctx.strokeStyle = def.leaf; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(cx, cy + 32); ctx.lineTo(cx, cy - 40); ctx.stroke();
  cropLeaf(ctx, cx - 22, cy - 8, 20, 11, -0.7, def.leaf);
  cropLeaf(ctx, cx + 22, cy - 14, 20, 11, 0.7, def.leaf);
  cropLeaf(ctx, cx - 16, cy - 34, 17, 9, -0.4, def.leaf);
  cropLeaf(ctx, cx + 16, cy - 38, 17, 9, 0.4, def.leaf);
  if (stage === 3) {
    ctx.fillStyle = '#FFD54F';
    ctx.strokeStyle = '#1E3D12'; ctx.lineWidth = 2;
    [[-12, -48], [10, -54], [0, -30]].forEach(function (p) {
      ctx.beginPath(); ctx.arc(cx + p[0], cy + p[1], 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    });
    return;
  }
  if (stage === 4) {
    ctx.fillStyle = def.color;
    ctx.strokeStyle = '#1E3D12'; ctx.lineWidth = 2;
    [[-30, -16], [0, -40], [30, -16], [-14, -56], [16, -56]].forEach(function (p) {
      ctx.beginPath(); ctx.arc(cx + p[0], cy + p[1], 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.beginPath(); ctx.arc(cx + p[0] - 6, cy + p[1] - 6, 4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = def.color;
    });
  }
}
function drawMarigoldPlant(ctx, stage, cx, cy, def) {
  // Low dense crown; in bloom a layered golden crown + dashed companion aura.
  ctx.fillStyle = '#558B2F';
  ctx.beginPath(); ctx.ellipse(cx, cy + 22, 36, 16, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#1E3D12'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(cx, cy + 22, 36, 16, 0, 0, Math.PI * 2); ctx.stroke();
  cropLeaf(ctx, cx - 24, cy + 12, 14, 8, -0.5, '#6A9A3F');
  cropLeaf(ctx, cx + 24, cy + 12, 14, 8, 0.5, '#6A9A3F');
  if (stage === 3) {
    ctx.fillStyle = def.color;
    ctx.beginPath(); ctx.arc(cx, cy - 16, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#FF8F00';
    ctx.beginPath(); ctx.arc(cx, cy - 16, 5, 0, Math.PI * 2); ctx.fill();
    return;
  }
  if (stage === 4) {
    ctx.fillStyle = 'rgba(251,192,45,0.25)';
    ctx.beginPath(); ctx.arc(cx, cy - 26, 40, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(251,192,45,0.9)'; ctx.lineWidth = 3;
    ctx.setLineDash([9, 8]);
    ctx.beginPath(); ctx.arc(cx, cy - 12, 56, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#F57F17';
    ctx.strokeStyle = '#1E3D12'; ctx.lineWidth = 2;
    for (var m = 0; m < 8; m++) {
      var ma = (m / 8) * Math.PI * 2;
      ctx.beginPath(); ctx.arc(cx + Math.cos(ma) * 22, cy - 26 + Math.sin(ma) * 19, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    ctx.fillStyle = def.color;
    for (var n = 0; n < 6; n++) {
      var na = (n / 6) * Math.PI * 2 + 0.5;
      ctx.beginPath(); ctx.arc(cx + Math.cos(na) * 12, cy - 26 + Math.sin(na) * 10, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    ctx.fillStyle = '#FF8F00';
    ctx.beginPath(); ctx.arc(cx, cy - 26, 9, 0, Math.PI * 2); ctx.fill();
  }
}
function drawSaffronPlant(ctx, stage, cx, cy, def) {
  // Thin grass blades, never a wide rosette; violet cup + three red stigmas.
  ctx.strokeStyle = def.leaf; ctx.lineWidth = 3;
  [[-28, -46], [-14, -58], [0, -62], [14, -58], [28, -46]].forEach(function (b) {
    ctx.beginPath(); ctx.moveTo(cx + b[0] * 0.4, cy + 32); ctx.lineTo(cx + b[0], cy + b[1]); ctx.stroke();
  });
  if (stage === 3) {
    ctx.fillStyle = def.color;
    ctx.strokeStyle = '#1E3D12'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, cy - 52, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    return;
  }
  if (stage === 4) {
    ctx.fillStyle = def.color;
    ctx.strokeStyle = '#1E3D12'; ctx.lineWidth = 2;
    for (var s = 0; s < 5; s++) {
      var sa = (s / 5) * Math.PI * 2 - Math.PI / 2;
      ctx.beginPath(); ctx.ellipse(cx + Math.cos(sa) * 17, cy - 46 + Math.sin(sa) * 13, 14, 9, sa, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    ctx.strokeStyle = '#E53935'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(cx, cy - 46); ctx.lineTo(cx, cy - 68); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx, cy - 46); ctx.lineTo(cx - 10, cy - 62); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx, cy - 46); ctx.lineTo(cx + 10, cy - 62); ctx.stroke();
    ctx.fillStyle = '#FFD54F';
    ctx.beginPath(); ctx.arc(cx, cy - 46, 4, 0, Math.PI * 2); ctx.fill();
  }
}
function drawPumpkinPlant(ctx, stage, cx, cy, def) {
  // Wide wavy leaves sprawling past the plot line; a huge ribbed pumpkin.
  cropLeaf(ctx, cx - 34, cy + 14, 34, 17, -0.35, def.leaf);
  cropLeaf(ctx, cx + 34, cy + 14, 34, 17, 0.35, def.leaf);
  cropLeaf(ctx, cx, cy + 2, 30, 15, 0, '#2E7D32');
  if (stage === 3) {
    ctx.fillStyle = '#FFD54F';
    ctx.strokeStyle = '#1E3D12'; ctx.lineWidth = 2;
    for (var p = 0; p < 5; p++) {
      var a = (p / 5) * Math.PI * 2;
      ctx.beginPath(); ctx.arc(cx + Math.cos(a) * 15, cy - 32 + Math.sin(a) * 13, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    ctx.fillStyle = '#FF8F00';
    ctx.beginPath(); ctx.arc(cx, cy - 32, 9, 0, Math.PI * 2); ctx.fill();
    return;
  }
  if (stage === 4) {
    ctx.fillStyle = def.color;
    ctx.strokeStyle = '#1E3D12'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(cx, cy + 10, 54, 38, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#E65100'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(cx - 20, cy - 24); ctx.quadraticCurveTo(cx - 26, cy + 10, cx - 20, cy + 42); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + 20, cy - 24); ctx.quadraticCurveTo(cx + 26, cy + 10, cx + 20, cy + 42); ctx.stroke();
    ctx.strokeStyle = '#2E7D32'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(cx, cy - 28); ctx.quadraticCurveTo(cx + 6, cy - 44, cx + 16, cy - 40); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.beginPath(); ctx.ellipse(cx - 20, cy - 6, 10, 6, -0.5, 0, Math.PI * 2); ctx.fill();
  }
}
