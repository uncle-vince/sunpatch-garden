// Sunpatch Garden - renderer.
// Everything the player sees is drawn on one canvas: the top bar, the twelve
// soil beds with their crops at each growth stage, and the side panel that
// holds the tool cards (with the watering can shown in hand), the seed and
// harvest inventories and the 28-day season calendar. All art is drawn from
// code - circles, leaves and stems - so the game needs no image assets.

import {
  CROPS,
  CROP_ORDER,
  PLOT,
  STAGES,
  TOTAL_DAYS,
  VIEW,
  WIN_HARVESTS,
  bedRect,
  seasonForDay,
} from './config.js';

const PANEL_X = 920;
const PANEL_W = VIEW.width - PANEL_X - 32;

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, value, x, y, size, colour, align = 'left', weight = '600') {
  ctx.fillStyle = colour;
  ctx.font = `${weight} ${size}px Verdana, Geneva, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(value, x, y);
}

function drawLeaf(ctx, x, y, size, angle, colour) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.ellipse(size * 0.5, 0, size * 0.55, size * 0.24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// One crop, drawn by growth stage: a seed mound, a two-leaf sprout, a leafy
// plant, a flowering plant, and finally a fruiting plant ready to harvest.
function drawCrop(ctx, bed, rect) {
  const crop = CROPS[bed.crop];
  const cx = rect.x + rect.w / 2;
  const ground = rect.y + rect.h - 26;
  ctx.strokeStyle = '#5d8a3c';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';

  if (bed.stage === 0) {
    ctx.fillStyle = '#6b4a2f';
    ctx.beginPath();
    ctx.ellipse(cx, ground, 26, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d9b380';
    ctx.beginPath();
    ctx.ellipse(cx, ground - 3, 7, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  const stemTop = ground - (14 + bed.stage * 13);
  ctx.beginPath();
  ctx.moveTo(cx, ground);
  ctx.lineTo(cx, stemTop);
  ctx.stroke();
  drawLeaf(ctx, cx, stemTop + 8, 20, -0.7, crop.leaf);
  drawLeaf(ctx, cx, stemTop + 14, 20, Math.PI + 0.7, crop.leaf);

  if (bed.stage >= 2) {
    drawLeaf(ctx, cx, stemTop + 2, 26, -0.4, crop.leaf);
    drawLeaf(ctx, cx, stemTop + 4, 26, Math.PI + 0.4, crop.leaf);
    drawLeaf(ctx, cx - 4, stemTop - 4, 22, -1.2, crop.leaf);
  }
  if (bed.stage >= 3) {
    ctx.fillStyle = crop.flower;
    for (const dx of [-14, 0, 14]) {
      ctx.beginPath();
      ctx.arc(cx + dx, stemTop - 6, 5.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (bed.stage >= 4) {
    ctx.fillStyle = crop.fruit;
    const spots = bed.crop === 'carrot'
      ? [[0, 6]]
      : [[-13, 8], [11, 12], [0, -2]];
    for (const [dx, dy] of spots) {
      ctx.beginPath();
      if (bed.crop === 'carrot') {
        ctx.ellipse(cx + dx, ground - 4, 8, 13, 0.5, 0, Math.PI * 2);
      } else {
        ctx.arc(cx + dx, stemTop + dy + 8, bed.crop === 'pumpkin' ? 12 : 8.5, 0, Math.PI * 2);
      }
      ctx.fill();
    }
    // A golden ring marks a crop that can be harvested right now.
    ctx.strokeStyle = '#ffb703';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(cx, ground - 16, 34, 26, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawBed(ctx, state, index) {
  const rect = bedRect(index);
  const bed = state.beds[index];
  ctx.fillStyle = '#8a5a36';
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 12);
  ctx.fill();
  ctx.fillStyle = '#754a2b';
  for (let i = 0; i < 3; i++) {
    roundRect(ctx, rect.x + 12, rect.y + 16 + i * 42, rect.w - 24, 22, 9);
    ctx.fill();
  }
  if (bed.crop) {
    drawCrop(ctx, bed, rect);
    text(ctx, `${CROPS[bed.crop].name} - ${STAGES[bed.stage].label}`,
      rect.x + rect.w / 2, rect.y + rect.h - 10, 12.5, '#ffe9b8', 'center', '700');
  } else {
    text(ctx, 'empty bed', rect.x + rect.w / 2, rect.y + rect.h / 2, 13, '#caa27a', 'center', '500');
  }
  if (index === state.cursor) {
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3.5;
    roundRect(ctx, rect.x - 3, rect.y - 3, rect.w + 6, rect.h + 6, 14);
    ctx.stroke();
  }
}

function drawWateringCan(ctx, x, y, scale, active) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = active ? '#2f9fd8' : '#8fb9cc';
  roundRect(ctx, -16, -10, 34, 24, 5);
  ctx.fill();
  ctx.beginPath(); // spout
  ctx.moveTo(-16, -2);
  ctx.lineTo(-30, 8);
  ctx.lineTo(-26, 13);
  ctx.lineTo(-14, 6);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath(); // rose head
  ctx.ellipse(-29, 11, 5, 7, 0.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = active ? '#2f9fd8' : '#8fb9cc';
  ctx.lineWidth = 4;
  ctx.beginPath(); // handle
  ctx.arc(12, -12, 9, Math.PI, 0);
  ctx.stroke();
  if (active) {
    ctx.fillStyle = '#7cc7ee';
    for (const [dx, dy] of [[-36, 20], [-30, 26], [-24, 21]]) {
      ctx.beginPath();
      ctx.arc(dx, dy, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawToolCards(ctx, state) {
  const y = 144;
  text(ctx, 'IN HAND', PANEL_X, y - 12, 13, '#5a4632', 'left', '800');
  const cards = [
    { id: 'hand', label: 'Hand', sub: 'plant / harvest', key: '1' },
    { id: 'water', label: 'Watering Can', sub: 'water a crop', key: '2' },
  ];
  cards.forEach((card, i) => {
    const cx = PANEL_X + i * (PANEL_W / 2 + 4);
    const cw = PANEL_W / 2 - 6;
    const active = state.tool === card.id;
    ctx.fillStyle = active ? '#fff3cf' : '#f3ead8';
    roundRect(ctx, cx, y, cw, 66, 10);
    ctx.fill();
    ctx.strokeStyle = active ? '#ffb703' : '#d8c9a8';
    ctx.lineWidth = active ? 3 : 1.5;
    roundRect(ctx, cx, y, cw, 66, 10);
    ctx.stroke();
    if (card.id === 'water') {
      drawWateringCan(ctx, cx + 30, y + 30, 0.95, active);
    } else {
      text(ctx, '✋', cx + 30, y + 32, 30, '#333333', 'center', '400');
    }
    text(ctx, card.label, cx + 56, y + 23, 14.5, '#3c2d1c', 'left', '800');
    text(ctx, `${card.sub}  [${card.key}]`, cx + 56, y + 45, 11.5, '#7a6a52', 'left', '600');
  });
  return y + 66;
}

function drawInventory(ctx, state, top) {
  text(ctx, 'SEED POUCH', PANEL_X, top + 18, 13, '#5a4632', 'left', '800');
  CROP_ORDER.forEach((id, i) => {
    const y = top + 40 + i * 26;
    const crop = CROPS[id];
    ctx.fillStyle = state.seedId === id ? '#e6f4d7' : '#f7f1e3';
    roundRect(ctx, PANEL_X, y - 12, PANEL_W, 24, 8);
    ctx.fill();
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(PANEL_X + 16, y, 7, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, `${crop.name} seeds`, PANEL_X + 32, y, 13.5, '#3c2d1c', 'left', '700');
    text(ctx, `x ${state.seeds[id]}   [${crop.key}]`, PANEL_X + PANEL_W - 10, y, 13.5, '#3c2d1c', 'right', '800');
  });

  const hTop = top + 40 + CROP_ORDER.length * 26 + 12;
  text(ctx, 'HARVEST BASKET', PANEL_X, hTop, 13, '#5a4632', 'left', '800');
  CROP_ORDER.forEach((id, i) => {
    const y = hTop + 22 + i * 22;
    const crop = CROPS[id];
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(PANEL_X + 16, y, 6.5, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, `${crop.name}`, PANEL_X + 32, y, 13.5, '#3c2d1c', 'left', '700');
    text(ctx, `x ${state.harvest[id]}`, PANEL_X + PANEL_W - 10, y, 13.5, '#3c2d1c', 'right', '800');
  });
  return hTop + 22 + CROP_ORDER.length * 22;
}

function drawCalendar(ctx, state, top) {
  const season = seasonForDay(state.day);
  text(ctx, `SEASON CALENDAR - ${season.name.toUpperCase()}`, PANEL_X, top + 6, 13, '#5a4632', 'left', '800');
  const cell = 30;
  const gap = 5;
  const gridW = 7 * cell + 6 * gap;
  const startX = PANEL_X + (PANEL_W - gridW) / 2;
  for (let d = 1; d <= TOTAL_DAYS; d++) {
    const col = (d - 1) % 7;
    const row = Math.floor((d - 1) / 7);
    const x = startX + col * (cell + gap);
    const y = top + 20 + row * (cell + gap);
    const daySeason = seasonForDay(d);
    ctx.fillStyle = d === state.day ? '#ffb703' : daySeason.accent;
    ctx.globalAlpha = d < state.day ? 0.45 : 1;
    roundRect(ctx, x, y, cell, cell, 7);
    ctx.fill();
    ctx.globalAlpha = 1;
    if (d === state.day) {
      ctx.strokeStyle = '#4a3200';
      ctx.lineWidth = 2;
      roundRect(ctx, x, y, cell, cell, 7);
      ctx.stroke();
    }
    text(ctx, String(d), x + cell / 2, y + cell / 2 + 1, 12.5, d === state.day ? '#4a3200' : '#ffffff', 'center', '800');
  }
  return top + 20 + 4 * (cell + gap);
}

export function render(ctx, state) {
  const season = seasonForDay(state.day);
  ctx.fillStyle = season.sky;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = '#8fce62';
  ctx.fillRect(0, 108, VIEW.width, VIEW.height - 108);

  // Top bar.
  ctx.fillStyle = '#3c2d1c';
  roundRect(ctx, 32, 24, VIEW.width - 64, 76, 14);
  ctx.fill();
  text(ctx, 'SUNPATCH GARDEN', 56, 52, 27, '#ffe9b8', 'left', '800');
  text(ctx, `${season.name} - Day ${state.day} of ${TOTAL_DAYS}`, 56, 82, 15, '#ffffff', 'left', '600');
  text(ctx, `Coins: ${state.coins}`, 700, 52, 19, '#ffd94d', 'center', '800');
  text(ctx, `Harvest goal: ${state.harvestedTotal} / ${WIN_HARVESTS}`, 700, 82, 15, '#ffffff', 'center', '700');
  text(ctx, state.won ? 'SEASON WON!' : 'Grow, water, harvest!', 1216, 62, 17,
    state.won ? '#7ec850' : '#caa27a', 'right', '800');

  for (let i = 0; i < state.beds.length; i++) drawBed(ctx, state, i);

  // Side panel.
  ctx.fillStyle = '#fdf8ec';
  roundRect(ctx, PANEL_X - 16, 116, PANEL_W + 32, 484, 14);
  ctx.fill();
  let y = drawToolCards(ctx, state);
  y = drawInventory(ctx, state, y + 8);
  drawCalendar(ctx, state, y + 2);

  // Message and controls strip.
  ctx.fillStyle = '#3c2d1c';
  roundRect(ctx, 32, 606, VIEW.width - 64, 90, 14);
  ctx.fill();
  text(ctx, state.message, 56, 632, 16.5, '#ffe9b8', 'left', '700');
  text(ctx,
    'Click a bed or use arrow keys + Enter - 1 hand - 2 watering can - Z/X/C choose seed - B buy seed - N next day - R restart',
    56, 668, 13.5, '#ffffff', 'left', '600');

  if (state.won || state.seasonOver) {
    ctx.fillStyle = 'rgba(60, 45, 28, 0.82)';
    roundRect(ctx, 240, 268, 520, 120, 18);
    ctx.fill();
    text(ctx, state.won ? 'YOU WIN THE SEASON!' : 'THE SEASON ENDS',
      500, 312, 30, '#ffd94d', 'center', '800');
    text(ctx, `${state.harvestedTotal} crops harvested - ${state.coins} coins earned`,
      500, 356, 17, '#ffffff', 'center', '700');
  }

  // Keep PLOT referenced for layout consumers that import this module.
  void PLOT;
}
