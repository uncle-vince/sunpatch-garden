// Sunpatch Garden - screenshot scenes.
// The game reads a ?shot=<name> query parameter and, when it matches one of
// these scenes, arranges the garden into a composed mid-game moment instead
// of a fresh season. The maker's screenshot script visits each scene in a
// real browser and saves what the game itself renders; playing without a
// ?shot parameter always starts a normal new game.

import { createState } from './state.js';

function fill(state, layout) {
  layout.forEach((entry, index) => {
    if (!entry) return;
    const [crop, stage] = entry;
    state.beds[index] = { crop, stage, wateredToday: stage > 0 };
  });
  return state;
}

const SCENES = {
  // Cover: a spring garden a few days in, every growth stage on show and
  // the watering can already in hand.
  start() {
    const s = createState();
    s.day = 5;
    s.tool = 'water';
    s.seedId = 'tomato';
    s.cursor = 5;
    fill(s, [
      ['tomato', 4], ['carrot', 2], ['pumpkin', 1], ['tomato', 3],
      ['carrot', 4], ['tomato', 0], ['pumpkin', 3], ['carrot', 1],
      null, ['tomato', 2], ['pumpkin', 4], ['carrot', 0],
    ]);
    s.seeds.tomato = 3;
    s.seeds.carrot = 4;
    s.seeds.pumpkin = 2;
    s.message = 'Spring, day 5: the beds are waking up. Keep watering!';
    return s;
  },

  // Mid-game: summer, a fuller garden, the first harvests in the basket.
  play() {
    const s = createState();
    s.day = 12;
    s.tool = 'water';
    s.seedId = 'carrot';
    s.cursor = 6;
    fill(s, [
      ['pumpkin', 4], ['tomato', 3], ['carrot', 4], ['pumpkin', 2],
      ['tomato', 4], ['carrot', 1], ['tomato', 2], ['pumpkin', 4],
      ['carrot', 3], null, ['tomato', 1], ['carrot', 4],
    ]);
    s.seeds.tomato = 2;
    s.seeds.carrot = 3;
    s.seeds.pumpkin = 1;
    s.harvest.tomato = 2;
    s.harvest.carrot = 1;
    s.harvestedTotal = 3;
    s.coins = 65;
    s.message = 'Summer, day 12: three crops gathered, the pumpkins are swelling.';
    return s;
  },

  // Finale: autumn with the harvest goal met and the win banner raised.
  end() {
    const s = createState();
    s.day = 20;
    s.tool = 'hand';
    s.seedId = 'pumpkin';
    s.cursor = 0;
    fill(s, [
      ['tomato', 4], ['pumpkin', 4], ['carrot', 3], ['tomato', 2],
      ['carrot', 4], ['pumpkin', 3], null, ['tomato', 4],
      ['pumpkin', 1], ['carrot', 2], ['tomato', 3], ['pumpkin', 4],
    ]);
    s.seeds.tomato = 1;
    s.seeds.carrot = 2;
    s.seeds.pumpkin = 0;
    s.harvest.tomato = 5;
    s.harvest.carrot = 3;
    s.harvest.pumpkin = 4;
    s.harvestedTotal = 12;
    s.coins = 176;
    s.won = true;
    s.message = 'Harvest goal reached! 12 crops gathered - Sunpatch Garden wins the season!';
    return s;
  },
};

export function stateForShot(name) {
  if (name && Object.prototype.hasOwnProperty.call(SCENES, name)) {
    return SCENES[name]();
  }
  return createState();
}
