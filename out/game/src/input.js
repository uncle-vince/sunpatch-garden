// Sunpatch Garden - input.
// Mouse clicks land on beds or on the side-panel cards; the keyboard mirrors
// the same actions so the whole game plays either way. This module only
// translates events into state calls - the rules live in state.js.

import { PLOT, bedRect } from './config.js';
import { applyTool, buySeed, nextDay, restart } from './state.js';

function bedAt(state, px, py) {
  for (let i = 0; i < state.beds.length; i++) {
    const r = bedRect(i);
    if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) return i;
  }
  return -1;
}

function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (canvas.width / rect.width),
    y: (event.clientY - rect.top) * (canvas.height / rect.height),
  };
}

export function attachInput(canvas, state, redraw) {
  canvas.addEventListener('mousedown', (event) => {
    const { x, y } = canvasPoint(canvas, event);

    // Tool cards sit at the top of the side panel.
    if (y >= 144 && y <= 210 && x >= 920) {
      state.tool = x < 920 + 160 ? 'hand' : 'water';
      state.message = state.tool === 'water'
        ? 'Watering can in hand - click a crop to water it.'
        : 'Hand tool ready - click to plant or harvest.';
      redraw();
      return;
    }
    // Seed rows in the inventory select the seed the hand will plant.
    if (x >= 920 && y >= 246 && y <= 322) {
      const row = Math.floor((y - 246) / 26);
      const ids = ['tomato', 'carrot', 'pumpkin'];
      if (ids[row]) {
        state.seedId = ids[row];
        state.message = `${state.seedId[0].toUpperCase() + state.seedId.slice(1)} seeds selected.`;
        redraw();
        return;
      }
    }

    const index = bedAt(state, x, y);
    if (index >= 0) {
      applyTool(state, index);
      redraw();
    }
  });

  window.addEventListener('keydown', (event) => {
    const key = event.key;
    const lower = key.toLowerCase();
    let handled = true;

    if (key === '1') {
      state.tool = 'hand';
      state.message = 'Hand tool ready - plant or harvest.';
    } else if (key === '2') {
      state.tool = 'water';
      state.message = 'Watering can in hand - click a crop to water it.';
    } else if (lower === 'z') {
      state.seedId = 'tomato';
      state.message = 'Tomato seeds selected.';
    } else if (lower === 'x') {
      state.seedId = 'carrot';
      state.message = 'Carrot seeds selected.';
    } else if (lower === 'c') {
      state.seedId = 'pumpkin';
      state.message = 'Pumpkin seeds selected.';
    } else if (lower === 'b') {
      buySeed(state);
    } else if (lower === 'n' || lower === 'p') {
      nextDay(state);
    } else if (lower === 'r') {
      restart(state);
    } else if (key === 'ArrowLeft') {
      state.cursor = (state.cursor + state.beds.length - 1) % state.beds.length;
    } else if (key === 'ArrowRight') {
      state.cursor = (state.cursor + 1) % state.beds.length;
    } else if (key === 'ArrowUp') {
      state.cursor = (state.cursor + state.beds.length - PLOT.cols) % state.beds.length;
    } else if (key === 'ArrowDown') {
      state.cursor = (state.cursor + PLOT.cols) % state.beds.length;
    } else if (key === 'Enter' || key === ' ') {
      applyTool(state, state.cursor);
    } else {
      handled = false;
    }

    if (handled) {
      event.preventDefault();
      redraw();
    }
  });
}
