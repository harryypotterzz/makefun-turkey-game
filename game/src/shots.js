// The screenshot scenes behind ?shot=start|play|kitchen|end. Each one plays the
// real rules forward from a fresh world, steered by a simple autopilot (jump
// the obstacle ahead, duck under a flying knife, hide in a haystack when the
// farmer is close), so the frame is what a real game looks like and the same
// seed always gives the same frame. The end scene uses a careless pilot that
// never jumps, so the farmer catches the turkey like a hurried player.

import { GROUND_Y, STEP, TURKEY_X } from './config.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const PLAY_SECONDS = 12;
const KITCHEN_METRES = 1080;
const END_LIMIT_SECONDS = 600;

/** Decide this step's input for a pilot that plays well. */
function goodPilot(world) {
  const state = world.state;
  const input = { jump: false, duck: false };
  const p = state.player;
  if (p.hidden) return input;

  // The nearest knife and when it reaches the turkey, in seconds: the knife
  // flies at -200 in world space while the world scrolls at the run speed.
  let knifeX = Infinity;
  for (const knife of state.knives) {
    const screenX = knife.x - state.scrollX;
    if (screenX > TURKEY_X - 60 && screenX < knifeX) knifeX = screenX;
  }
  const tPass = knifeX === Infinity ? Infinity : (knifeX - TURKEY_X) / (state.speed + 200);
  const knifeClose = knifeX < TURKEY_X + 300;

  // The nearest solid obstacle, with a tight pair counted as one wide one.
  let nearest = null;
  let nearestX = Infinity;
  for (const ob of state.obstacles) {
    if (ob.kind === 'hay' || ob.kind === 'puddle') continue;
    const screenX = ob.x - state.scrollX;
    if (screenX >= TURKEY_X - 10 && screenX < nearestX) {
      nearest = ob;
      nearestX = screenX;
    }
  }
  let obstacleNeed = false;
  let gapAhead = Infinity;
  if (nearest) {
    gapAhead = nearestX - (TURKEY_X + 56);
    let groupBack = nearestX + nearest.width;
    let airtimeHigh = nearest.kind === 'oven' ? 0.74 : 0.78;
    for (const ob of state.obstacles) {
      if (ob.kind === 'hay' || ob.kind === 'puddle') continue;
      const screenX = ob.x - state.scrollX;
      if (screenX > nearestX && screenX < nearestX + 150 && screenX + ob.width > groupBack) {
        groupBack = screenX + ob.width;
        if (ob.kind === 'oven') airtimeHigh = 0.74;
      }
    }
    const lead = airtimeHigh * state.speed - (groupBack - nearestX + 56) - 12;
    obstacleNeed = gapAhead <= lead && gapAhead > -10;
    if (obstacleNeed) input.jump = true;
  }

  if (!p.onGround) {
    // Mid-air the turkey can only tuck under a knife.
    if (knifeClose) input.duck = true;
    return input;
  }
  if (knifeClose) {
    // The knife is about to pass: duck — unless jumping now clears both the
    // knife and an obstacle, because the leap is high when the knife crosses.
    if (obstacleNeed && tPass > 0.12) return input;
    input.jump = false;
    input.duck = true;
    return input;
  }
  if (obstacleNeed) {
    // A knife is on its way in: jumping now would put the turkey low, under
    // the knife's line, while the knife passes. So delay the jump to the
    // last safe moment for the obstacle instead — by then the knife has
    // passed, or the leap's high arc covers it. Jump at once only when the
    // knife's whole pass ends while the turkey is still high, or when it
    // arrives after the turkey has landed and can duck under it.
    if (knifeX !== Infinity) {
      const passEndsWhileHigh = tPass + 0.19 <= 0.74;
      const landsBeforeKnife = tPass >= 1.0;
      const lastSafeJump = 0.06 * state.speed + 10;
      if (!passEndsWhileHigh && !landsBeforeKnife && gapAhead > lastSafeJump) {
        input.jump = false;
        return input;
      }
    }
    return input;
  }
  // Hide in a haystack when the farmer is breathing down our neck — never
  // while a knife is on its way in, or it is waiting when the turkey pops out.
  if (knifeX !== Infinity) return input;
  for (const ob of state.obstacles) {
    const screenX = ob.x - state.scrollX;
    if (ob.kind === 'hay' && screenX > TURKEY_X - 20 && screenX < TURKEY_X + 70 && state.farmerGap < 150) {
      input.duck = true;
      return input;
    }
  }
  return input;
}

/** A pilot that never jumps and never hides: the turkey gets caught. */
function carelessPilot() {
  return { jump: false, duck: false };
}

/** Run the world forward with a pilot until `done` says stop. */
function playForward(world, pilot, done, maxSteps) {
  let steps = 0;
  while (steps < maxSteps && !done(world)) {
    world.step(pilot(world), STEP);
    steps += 1;
    if (world.state.over) break;
  }
  return steps;
}

export function stageShot(world, renderer, shot) {
  const state = world.state;
  let screen = SCREEN_TITLE;
  if (shot === 'start') {
    state.time = 3.0;
    screen = SCREEN_TITLE;
  } else if (shot === 'play') {
    // Catch the turkey mid-leap with an obstacle right beneath it: the frame
    // shows the jump, the obstacle and the HUD, not a quiet stretch of road.
    playForward(
      world,
      goodPilot,
      (w) => {
        if (w.state.time < PLAY_SECONDS || w.state.player.onGround) return false;
        return w.state.obstacles.some((ob) => {
          if (ob.kind === 'hay' || ob.kind === 'puddle') return false;
          // The obstacle's front edge must sit under the turkey's body,
          // so the leap reads as clearing that obstacle, not a distant one.
          const screenX = ob.x - w.state.scrollX;
          return screenX > TURKEY_X - 56 && screenX < TURKEY_X + 56;
        });
      },
      PLAY_SECONDS * 150,
    );
    screen = SCREEN_PLAY;
  } else if (shot === 'kitchen') {
    playForward(world, goodPilot, (w) => w.state.distanceM >= KITCHEN_METRES, 30000);
    screen = SCREEN_PLAY;
  } else if (shot === 'end') {
    playForward(world, carelessPilot, (w) => w.state.over !== null, END_LIMIT_SECONDS * 60);
    screen = SCREEN_OVER;
  } else {
    screen = SCREEN_TITLE;
  }
  // Paint twice so any time-based flicker settles, then signal readiness.
  renderer.draw(state, screen, 0, false);
  renderer.draw(state, screen, 0, false);
  window.__shotReady = true;
  window.__shotScreen = screen;
  return screen;
}
