// Sunpatch Garden - entry point for the game page.
// Boots the canvas, picks the starting state (a fresh season, or one of the
// composed screenshot scenes when the page is opened with ?shot=<name>),
// wires up input and draws. The game is turn based, so it redraws after each
// action rather than running an animation loop.

import { VIEW } from './config.js';
import { attachInput } from './input.js';
import { render } from './render.js';
import { stateForShot } from './shots.js';

const canvas = document.getElementById('game');
canvas.width = VIEW.width;
canvas.height = VIEW.height;
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const state = stateForShot(params.get('shot'));

function redraw() {
  render(ctx, state);
}

// Exposed for the maker's screenshot and play-test scripts: they drive the
// real game through the same state the player sees.
window.__sunpatch = { state, redraw };

attachInput(canvas, state, redraw);
redraw();
