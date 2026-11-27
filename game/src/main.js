// Boot and the one loop: input is read every frame, the world advances in
// fixed 1/60 s steps (several in a slow frame, none in a fast one), and the
// renderer paints what is there. The game moves between four screens: title,
// play, paused and game over.
//
// ?seed=N fixes the falling pattern. ?shot=start|play|kitchen|end (with
// &seed=N) stages that scene instead of running the loop, paints it twice
// and sets window.__shotReady for a screenshot.

import { BEST_KEY, STEP } from './config.js';
import { createRandom } from './random.js';
import { createAudio } from './audio.js';
import { createInput } from './input.js';
import { createWorld, EVENT_ALARM, EVENT_CAUGHT, EVENT_ESCAPED, EVENT_HIDE, EVENT_HIT, EVENT_JUMP, EVENT_KNIFE, EVENT_PICKUP, EVENT_PUDDLE, EVENT_STAGE } from './world.js';
import { createRenderer, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall is dropped. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const audio = createAudio();
const input = createInput(canvas, () => audio.unlock());
const renderer = createRenderer(canvas);

let world = createWorld(createRandom(seed));
let screen = SCREEN_TITLE;
let best = readBest();

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best then lasts this visit only.
  }
}

function announce(text) {
  status.textContent = text;
}

/** Play the sound and the status line for one world event. */
function handleEvent(event) {
  const state = world.state;
  if (event === EVENT_JUMP) audio.jump();
  else if (event === EVENT_PICKUP) audio.pickup();
  else if (event === EVENT_HIT) {
    audio.hit();
    announce(`Ouch! ${state.lives} ${state.lives === 1 ? 'life' : 'lives'} left.`);
  } else if (event === EVENT_PUDDLE) {
    audio.hit();
    announce('Splashed through a puddle — the farmer gains on you!');
  } else if (event === EVENT_HIDE) {
    audio.hide();
    announce('Hidden in the haystack — the farmer ran straight past!');
  } else if (event === EVENT_ALARM) {
    audio.alarm();
    announce("The farmer is right behind you — run!");
  } else if (event === EVENT_STAGE) {
    announce(`You reached ${world.stage().name}.`);
  } else if (event === EVENT_KNIFE) {
    audio.whoosh();
  } else if (event === EVENT_CAUGHT) {
    audio.caught();
    announce(`Caught! ${state.overReason}`);
  } else if (event === EVENT_ESCAPED) {
    audio.win();
    announce('Escaped! You reached the forest — free at last!');
  }
}

function startRun() {
  world = createWorld(createRandom(Math.floor(Math.random() * 4294967296)));
  screen = SCREEN_PLAY;
  audio.gobble();
  announce("Run! Jump the fences, duck the knives, and don't let the farmer catch you.");
}

function endRunToTitle() {
  const metres = Math.floor(world.state.distanceM);
  if (metres > best) {
    best = metres;
    saveBest(best);
  }
  screen = SCREEN_OVER;
}

function frame(now) {
  const actions = input.poll();
  if (actions.mute) audio.toggleMute();

  if (screen === SCREEN_TITLE) {
    world.state.time += STEP;
    if (actions.confirm) startRun();
  } else if (screen === SCREEN_PLAY) {
    if (actions.pause) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    } else {
      let steps = 0;
      let lag = Math.min(MAX_FRAME, (now - lastNow) / 1000 || STEP);
      while (lag >= STEP && steps < 5) {
        const events = world.step({ jump: actions.jump, duck: actions.duck }, STEP);
        for (const event of events) handleEvent(event);
        lag -= STEP;
        steps += 1;
      }
      if (world.state.over) endRunToTitle();
    }
  } else if (screen === SCREEN_PAUSED) {
    if (actions.pause || actions.confirm) {
      screen = SCREEN_PLAY;
      announce('Running again!');
    }
  } else if (screen === SCREEN_OVER) {
    if (actions.restart) startRun();
  }

  renderer.draw(world.state, screen, best, audio.muted);
  lastNow = now;
  requestAnimationFrame(frame);
}

let lastNow = performance.now();

// Test hook: the playtest reads the live state through this, never the DOM.
window.__game = {
  get screen() {
    return screen;
  },
  get snapshot() {
    return world.snapshot();
  },
  get best() {
    return best;
  },
};

if (shot) {
  screen = stageShot(world, renderer, shot);
  if (world.state.over) {
    const metres = Math.floor(world.state.distanceM);
    if (metres > best) best = metres;
  }
  renderer.draw(world.state, screen, best, audio.muted);
} else {
  requestAnimationFrame(frame);
}
