// Sunpatch Garden - game state and rules.
// This module owns the mutable garden: which crop sits in each bed and how
// far it has grown, the player's seed and harvest inventories, the coin
// purse, the calendar day and the currently held tool and seed. Every rule
// (planting, watering, harvesting, ending a day) is a function here so the
// renderer and input layers stay free of game logic.

import {
  BED_COUNT,
  CROPS,
  CROP_ORDER,
  MATURE_STAGE,
  START_COINS,
  TOTAL_DAYS,
  WIN_HARVESTS,
} from './config.js';

export function emptyBed() {
  return { crop: null, stage: 0, wateredToday: false };
}

export function createState() {
  const seeds = {};
  const harvest = {};
  for (const id of CROP_ORDER) {
    seeds[id] = CROPS[id].startSeeds;
    harvest[id] = 0;
  }
  return {
    beds: Array.from({ length: BED_COUNT }, emptyBed),
    seeds,
    harvest,
    coins: START_COINS,
    day: 1,
    harvestedTotal: 0,
    tool: 'water',
    seedId: 'tomato',
    cursor: 0,
    won: false,
    seasonOver: false,
    message: 'Pick a seed, plant a bed, then water it with the can.',
  };
}

export function plant(state, index) {
  const bed = state.beds[index];
  if (!bed || bed.crop) {
    state.message = 'That bed is already planted.';
    return false;
  }
  const crop = CROPS[state.seedId];
  if (state.seeds[crop.id] <= 0) {
    state.message = `No ${crop.name} seeds left - press B to buy one for ${crop.seedCost} coins.`;
    return false;
  }
  state.seeds[crop.id] -= 1;
  bed.crop = crop.id;
  bed.stage = 0;
  bed.wateredToday = false;
  state.message = `${crop.name} seed planted. Water it to help it grow.`;
  return true;
}

export function water(state, index) {
  const bed = state.beds[index];
  if (!bed || !bed.crop) {
    state.message = 'Nothing to water in an empty bed.';
    return false;
  }
  if (bed.stage >= MATURE_STAGE) {
    state.message = 'That crop is mature - harvest it with the hand tool.';
    return false;
  }
  bed.stage += 1;
  bed.wateredToday = true;
  const crop = CROPS[bed.crop];
  state.message = bed.stage >= MATURE_STAGE
    ? `${crop.name} is mature and ready to harvest!`
    : `${crop.name} watered - now at the ${['Seed', 'Sprout', 'Growing', 'Flowering', 'Mature'][bed.stage]} stage.`;
  return true;
}

export function harvestBed(state, index) {
  const bed = state.beds[index];
  if (!bed || !bed.crop) {
    state.message = 'That bed is empty - plant a seed first.';
    return false;
  }
  if (bed.stage < MATURE_STAGE) {
    state.message = 'Not ready yet - keep watering until it is mature.';
    return false;
  }
  const crop = CROPS[bed.crop];
  state.harvest[crop.id] += 1;
  state.coins += crop.price;
  state.harvestedTotal += 1;
  state.beds[index] = emptyBed();
  if (state.harvestedTotal >= WIN_HARVESTS && !state.won) {
    state.won = true;
    state.message = `Harvest goal reached! ${WIN_HARVESTS} crops gathered - Sunpatch Garden wins the season!`;
  } else {
    state.message = `Harvested a ${crop.name} (+${crop.price} coins). ${state.harvestedTotal}/${WIN_HARVESTS} gathered.`;
  }
  return true;
}

// The hand tool is context sensitive: it plants into an empty bed and
// harvests a mature one, so a mouse click or an Enter press always does the
// sensible thing for the bed under the cursor.
export function useHand(state, index) {
  const bed = state.beds[index];
  if (!bed) return false;
  if (!bed.crop) return plant(state, index);
  if (bed.stage >= MATURE_STAGE) return harvestBed(state, index);
  state.message = 'Still growing - switch to the watering can (2).';
  return false;
}

export function applyTool(state, index) {
  state.cursor = index;
  if (state.tool === 'water') return water(state, index);
  return useHand(state, index);
}

export function buySeed(state) {
  const crop = CROPS[state.seedId];
  if (state.coins < crop.seedCost) {
    state.message = `Not enough coins for a ${crop.name} seed (${crop.seedCost} needed).`;
    return false;
  }
  state.coins -= crop.seedCost;
  state.seeds[crop.id] += 1;
  state.message = `Bought a ${crop.name} seed for ${crop.seedCost} coins.`;
  return true;
}

export function nextDay(state) {
  if (state.day >= TOTAL_DAYS) {
    state.seasonOver = true;
    state.message = state.won
      ? 'The season ends in triumph - every basket is full.'
      : 'The season ends. The garden rests until spring.';
    return false;
  }
  state.day += 1;
  for (const bed of state.beds) bed.wateredToday = false;
  state.message = `Day ${state.day} dawns over Sunpatch Garden.`;
  return true;
}

export function restart(state) {
  const fresh = createState();
  Object.assign(state, fresh);
  state.message = 'A fresh season begins at Sunpatch Garden.';
  return true;
}
