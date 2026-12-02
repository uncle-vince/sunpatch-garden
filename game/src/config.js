// Sunpatch Garden - configuration.
// All tuning for the garden lives here: the plot layout, the crop catalogue,
// the growth stages and the season calendar. Nothing in this file touches the
// DOM; the other modules read these constants and act on them.

export const VIEW = {
  width: 1280,
  height: 720,
};

export const PLOT = {
  cols: 4,
  rows: 3,
  originX: 48,
  originY: 132,
  bedW: 196,
  bedH: 148,
  gapX: 18,
  gapY: 16,
};

export const BED_COUNT = PLOT.cols * PLOT.rows;

// Five growth stages, indexed 0..4. A crop advances one stage each time it is
// watered, and only the last stage can be harvested.
export const STAGES = [
  { id: 'seed', label: 'Seed' },
  { id: 'sprout', label: 'Sprout' },
  { id: 'growing', label: 'Growing' },
  { id: 'flowering', label: 'Flowering' },
  { id: 'mature', label: 'Mature' },
];

export const MATURE_STAGE = STAGES.length - 1;

// The crop catalogue. `price` is what a harvested crop sells for, `seedCost`
// is charged when the player runs out of the free starting seeds and buys
// more with the B key, and the colours drive the renderer's plant drawings.
export const CROPS = {
  tomato: {
    id: 'tomato',
    name: 'Tomato',
    key: 'Z',
    price: 12,
    seedCost: 4,
    startSeeds: 6,
    leaf: '#3e9e4f',
    fruit: '#e2483d',
    flower: '#ffd94d',
  },
  carrot: {
    id: 'carrot',
    name: 'Carrot',
    key: 'X',
    price: 9,
    seedCost: 3,
    startSeeds: 6,
    leaf: '#57b25e',
    fruit: '#f07f2e',
    flower: '#fff3f8',
  },
  pumpkin: {
    id: 'pumpkin',
    name: 'Pumpkin',
    key: 'C',
    price: 18,
    seedCost: 6,
    startSeeds: 4,
    leaf: '#2f8f46',
    fruit: '#f59b23',
    flower: '#ffcf3f',
  },
};

export const CROP_ORDER = ['tomato', 'carrot', 'pumpkin'];

// A season is four weeks of seven days. The calendar panel draws all 28 days
// and marks the current one; the season name and colours change as it turns.
export const SEASONS = [
  { id: 'spring', name: 'Spring', sky: '#bfe8ff', accent: '#7ec850' },
  { id: 'summer', name: 'Summer', sky: '#a5dcff', accent: '#ffb703' },
  { id: 'autumn', name: 'Autumn', sky: '#ffd9a0', accent: '#e07b39' },
  { id: 'winter', name: 'Winter', sky: '#dfe9f5', accent: '#7fa8c9' },
];

export const DAYS_PER_SEASON = 7;
export const TOTAL_DAYS = SEASONS.length * DAYS_PER_SEASON;

export const WIN_HARVESTS = 12;
export const START_COINS = 20;

export const TOOLS = [
  { id: 'hand', name: 'Hand', key: '1', hint: 'plant / harvest' },
  { id: 'water', name: 'Watering Can', key: '2', hint: 'water a crop' },
];

export function seasonForDay(day) {
  const idx = Math.min(SEASONS.length - 1, Math.floor((day - 1) / DAYS_PER_SEASON));
  return SEASONS[idx];
}

export function bedRect(index) {
  const col = index % PLOT.cols;
  const row = Math.floor(index / PLOT.cols);
  return {
    x: PLOT.originX + col * (PLOT.bedW + PLOT.gapX),
    y: PLOT.originY + row * (PLOT.bedH + PLOT.gapY),
    w: PLOT.bedW,
    h: PLOT.bedH,
  };
}
