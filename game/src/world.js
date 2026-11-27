// The simulation: the turkey, the farmer behind it, and everything the farm
// throws at them both. The world scrolls left past a turkey that stays near
// the left of the screen; distance is measured in metres, and the escape ends
// at the forest gate. No drawing happens here — render.js paints this state.

import {
  ESCAPE_DISTANCE,
  FARMER,
  GROUND_Y,
  LIVES,
  PX_PER_METRE,
  SPEED,
  STAGES,
  TURKEY,
  TURKEY_X,
  VIEW,
} from './config.js';

export const KIND_FENCE = 'fence';
export const KIND_BALE = 'bale';
export const KIND_CRATE = 'crate';
export const KIND_OVEN = 'oven';
export const KIND_PUDDLE = 'puddle';
export const KIND_HAY = 'hay';
export const KIND_CORN = 'corn';

export const EVENT_JUMP = 'jump';
export const EVENT_PICKUP = 'pickup';
export const EVENT_HIT = 'hit';
export const EVENT_PUDDLE = 'puddle';
export const EVENT_HIDE = 'hide';
export const EVENT_ALARM = 'alarm';
export const EVENT_STAGE = 'stage';
export const EVENT_CAUGHT = 'caught';
export const EVENT_ESCAPED = 'escaped';
export const EVENT_KNIFE = 'knife';

const OBSTACLE_DEFS = {
  [KIND_FENCE]: { width: 30, height: 58 },
  [KIND_BALE]: { width: 64, height: 52 },
  [KIND_CRATE]: { width: 58, height: 58 },
  [KIND_OVEN]: { width: 84, height: 76 },
  [KIND_PUDDLE]: { width: 92, height: 12 },
  [KIND_HAY]: { width: 78, height: 66 },
};

/** Knife flight height: head height of a standing turkey, so ducking clears it. */
const KNIFE_Y = GROUND_Y - TURKEY.height + 6;

export function createWorld(random) {
  const state = {
    time: 0,
    scrollX: 0,
    distanceM: 0,
    speed: SPEED.start,
    score: 0,
    lives: LIVES,
    farmerGap: FARMER.startGap,
    stageIndex: 0,
    over: null,
    overReason: '',
    player: {
      y: GROUND_Y - TURKEY.height,
      vy: 0,
      onGround: true,
      ducking: false,
      hidden: false,
      hiddenTimer: 0,
      stumbleTimer: 0,
      invulnTimer: 0,
      runPhase: 0,
      puddleTimer: 0,
    },
    obstacles: [],
    corns: [],
    knives: [],
    particles: [],
    popups: [],
    nextSpawnX: 900,
    nextKnifeAt: 14,
    alarmOn: false,
    stageAnnounced: false,
    gateX: ESCAPE_DISTANCE * PX_PER_METRE,
  };

  function stage() {
    return STAGES[state.stageIndex];
  }

  function addPopup(text, color) {
    state.popups.push({ x: TURKEY_X + 30, y: state.player.y - 14, text, life: 1.4, color });
  }

  function burst(x, y, color, count, power) {
    for (let i = 0; i < count; i += 1) {
      const angle = random.next() * Math.PI * 2;
      const speed = power * (0.4 + random.next() * 0.6);
      state.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 60,
        life: 0.5 + random.next() * 0.4,
        maxLife: 0.9,
        color,
        size: 3 + random.next() * 4,
      });
    }
  }

  function spawnCornArc(x, baseY) {
    for (let i = 0; i < 4; i += 1) {
      state.corns.push({ x: x + i * 34, y: baseY - [0, 34, 44, 34][i], taken: false });
    }
  }

  function spawnPattern(x, events) {
    const stageId = stage().id;
    const roll = random.next();
    if (stageId === 'farmyard') {
      if (roll < 0.3) {
        state.obstacles.push({ kind: KIND_FENCE, x, ...OBSTACLE_DEFS[KIND_FENCE], hit: false });
        spawnCornArc(x + 10, GROUND_Y - 130);
      } else if (roll < 0.55) {
        state.obstacles.push({ kind: KIND_BALE, x, ...OBSTACLE_DEFS[KIND_BALE], hit: false });
        spawnCornArc(x + 16, GROUND_Y - 120);
      } else if (roll < 0.72) {
        state.obstacles.push({ kind: KIND_PUDDLE, x, ...OBSTACLE_DEFS[KIND_PUDDLE], hit: false });
        state.corns.push({ x: x + 30, y: GROUND_Y - 96, taken: false });
      } else if (roll < 0.88) {
        state.obstacles.push({ kind: KIND_HAY, x, ...OBSTACLE_DEFS[KIND_HAY], hit: false });
        state.corns.push({ x: x + 90, y: GROUND_Y - 96, taken: false });
      } else {
        state.obstacles.push({ kind: KIND_FENCE, x, ...OBSTACLE_DEFS[KIND_FENCE], hit: false });
        state.obstacles.push({ kind: KIND_FENCE, x: x + 55, ...OBSTACLE_DEFS[KIND_FENCE], hit: false });
      }
    } else if (stageId === 'barn') {
      if (roll < 0.3) {
        state.obstacles.push({ kind: KIND_CRATE, x, ...OBSTACLE_DEFS[KIND_CRATE], hit: false });
        spawnCornArc(x + 12, GROUND_Y - 130);
      } else if (roll < 0.55) {
        state.obstacles.push({ kind: KIND_FENCE, x, ...OBSTACLE_DEFS[KIND_FENCE], hit: false });
        state.obstacles.push({ kind: KIND_BALE, x: x + 55, ...OBSTACLE_DEFS[KIND_BALE], hit: false });
      } else if (roll < 0.78) {
        state.obstacles.push({ kind: KIND_HAY, x, ...OBSTACLE_DEFS[KIND_HAY], hit: false });
        state.corns.push({ x: x + 92, y: GROUND_Y - 96, taken: false });
      } else {
        state.obstacles.push({ kind: KIND_PUDDLE, x, ...OBSTACLE_DEFS[KIND_PUDDLE], hit: false });
        state.corns.push({ x: x + 120, y: GROUND_Y - 96, taken: false });
      }
    } else {
      // Kitchen: the oven is the wide jump; knives fly more often.
      if (roll < 0.4) {
        state.obstacles.push({ kind: KIND_OVEN, x, ...OBSTACLE_DEFS[KIND_OVEN], hit: false });
        spawnCornArc(x + 26, GROUND_Y - 150);
      } else if (roll < 0.65) {
        state.obstacles.push({ kind: KIND_CRATE, x, ...OBSTACLE_DEFS[KIND_CRATE], hit: false });
        state.obstacles.push({ kind: KIND_OVEN, x: x + 55, ...OBSTACLE_DEFS[KIND_OVEN], hit: false });
      } else if (roll < 0.85) {
        state.obstacles.push({ kind: KIND_HAY, x, ...OBSTACLE_DEFS[KIND_HAY], hit: false });
        state.corns.push({ x: x + 92, y: GROUND_Y - 96, taken: false });
      } else {
        state.obstacles.push({ kind: KIND_FENCE, x, ...OBSTACLE_DEFS[KIND_FENCE], hit: false });
        state.obstacles.push({ kind: KIND_FENCE, x: x + 55, ...OBSTACLE_DEFS[KIND_FENCE], hit: false });
      }
    }
    const gapBase = 380 + random.next() * 160;
    const difficulty = Math.min(1, state.distanceM / ESCAPE_DISTANCE);
    state.nextSpawnX = x + gapBase * (1 - difficulty * 0.25) + 140;
  }

  function throwKnife(events) {
    state.knives.push({
      x: state.scrollX + VIEW.width + 40,
      y: KNIFE_Y,
      // Fixed world speed: on screen the knife still rushes in at the scroll
      // speed plus this, fast but dodgeable, never a blur.
      vx: -200,
      width: 52,
      height: 14,
      passed: false,
    });
    events.push(EVENT_KNIFE);
  }

  function turkeyBox() {
    const p = state.player;
    const height = p.ducking ? TURKEY.duckHeight : TURKEY.height;
    return { x: TURKEY_X, y: p.y + (TURKEY.height - height), width: TURKEY.width, height };
  }

  function overlaps(a, b) {
    return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
  }

  function endRun(kind, reason) {
    state.over = kind;
    state.overReason = reason;
  }

  /** Advance the world one fixed step. `input` is { jump, duck }. Returns events. */
  function step(input, dt) {
    const events = [];
    if (state.over) return events;
    const p = state.player;
    state.time += dt;

    // --- Difficulty: speed and stage follow distance. ---
    state.speed = Math.min(SPEED.max, SPEED.start + state.distanceM * 0.12);
    const nextStage = STAGES.findIndex((s) => state.distanceM >= s.from && state.distanceM < s.to);
    if (nextStage !== -1 && nextStage !== state.stageIndex) {
      state.stageIndex = nextStage;
      state.stageAnnounced = false;
    }
    if (!state.stageAnnounced && state.distanceM > stage().from + 4) {
      state.stageAnnounced = true;
      addPopup(stage().name, '#fff3c4');
      events.push(EVENT_STAGE);
    }

    // --- Player vertical movement. Ducking tucks the turkey low, on the
    // ground or mid-jump, so a low knife can be ducked under at any time. ---
    p.ducking = input.duck && !p.hidden;
    if (input.jump && p.onGround && !p.hidden && p.stumbleTimer <= 0) {
      p.vy = TURKEY.jumpVelocity;
      p.onGround = false;
      events.push(EVENT_JUMP);
    }
    if (!p.onGround) {
      p.vy += TURKEY.gravity * dt;
      p.y += p.vy * dt;
      if (p.y >= GROUND_Y - TURKEY.height) {
        p.y = GROUND_Y - TURKEY.height;
        p.vy = 0;
        p.onGround = true;
      }
    }

    // --- Timers. ---
    if (p.stumbleTimer > 0) p.stumbleTimer -= dt;
    if (p.invulnTimer > 0) p.invulnTimer -= dt;
    if (p.puddleTimer > 0) p.puddleTimer -= dt;
    if (p.hiddenTimer > 0) {
      p.hiddenTimer -= dt;
      if (p.hiddenTimer <= 0) {
        p.hidden = false;
        state.farmerGap = FARMER.hideReset;
        state.score += 100;
        // A breath of cover as the turkey pops out: a knife that flew in
        // while it hid must not land on the first frame back out.
        p.invulnTimer = 0.6;
        addPopup('LOST HIM! +100', '#b8f79a');
        events.push(EVENT_HIDE);
      }
    }

    // --- Scroll: stumbling and puddles slow the turkey, and the farmer gains. ---
    let speedFactor = 1;
    if (p.stumbleTimer > 0) speedFactor = 0.45;
    if (p.puddleTimer > 0 && p.onGround) speedFactor = 0.55;
    if (p.hidden) speedFactor = 0;
    const advance = state.speed * speedFactor * dt;
    state.scrollX += advance;
    state.distanceM = state.scrollX / PX_PER_METRE;
    state.score += advance / PX_PER_METRE;
    if (p.onGround && !p.hidden && speedFactor > 0) {
      p.runPhase += dt * state.speed * 0.045;
      if (random.next() < dt * 6) {
        state.particles.push({
          x: TURKEY_X + 8,
          y: GROUND_Y - 2,
          vx: -40 - random.next() * 40,
          vy: -20 - random.next() * 30,
          life: 0.4,
          maxLife: 0.4,
          color: '#d9c49a',
          size: 3,
        });
      }
    }

    // --- The farmer creeps closer unless the turkey pulls ahead. ---
    if (!p.hidden) state.farmerGap -= FARMER.creep * dt;
    if (state.farmerGap < 90 && !state.alarmOn) {
      state.alarmOn = true;
      events.push(EVENT_ALARM);
    } else if (state.farmerGap > 130) {
      state.alarmOn = false;
    }
    if (state.farmerGap <= FARMER.caughtGap) {
      endRun('caught', 'The farmer caught up with you!');
      events.push(EVENT_CAUGHT);
      return events;
    }

    // --- Spawn patterns and knives. ---
    if (state.scrollX + VIEW.width + 260 > state.nextSpawnX && state.distanceM < ESCAPE_DISTANCE - 120) {
      spawnPattern(state.nextSpawnX, events);
    }
    const knifeInterval = state.stageIndex === 2 ? 3.2 : state.stageIndex === 1 ? 4.5 : 9999;
    if (state.time > state.nextKnifeAt && state.stageIndex >= 1 && state.distanceM > 60 && state.distanceM < ESCAPE_DISTANCE - 80) {
      throwKnife(events);
      state.nextKnifeAt = state.time + knifeInterval * (0.8 + random.next() * 0.5);
    }

    // --- Knives fly left; ducking clears them, jumping into them hurts. ---
    const box = turkeyBox();
    for (const knife of state.knives) {
      knife.x += knife.vx * dt;
      if (!knife.passed && knife.x + knife.width < TURKEY_X) {
        knife.passed = true;
        state.score += 10;
      }
      const knifeBox = { x: knife.x - state.scrollX, y: knife.y, width: knife.width, height: knife.height };
      if (p.invulnTimer <= 0 && !p.hidden && overlaps(box, knifeBox)) {
        hurt(events, 'A carving knife caught your feathers!');
      }
    }
    state.knives = state.knives.filter((k) => k.x - state.scrollX > -120);

    // --- Obstacles: jump them, wade puddles, hide in haystacks. ---
    for (const ob of state.obstacles) {
      const screenX = ob.x - state.scrollX;
      if (screenX < -160 || screenX > VIEW.width + 200) continue;
      const obBox = { x: screenX, y: GROUND_Y - ob.height, width: ob.width, height: ob.height };
      if (ob.kind === KIND_HAY) {
        if (!p.hidden && p.onGround && input.duck && overlaps(box, obBox)) {
          p.hidden = true;
          p.hiddenTimer = 1.3;
          p.ducking = false;
        }
        continue;
      }
      if (ob.kind === KIND_PUDDLE) {
        // A jumping turkey sails over the puddle; only a grounded one splashes.
        if (!ob.hit && p.onGround && overlaps(box, obBox)) {
          ob.hit = true;
          p.puddleTimer = 0.6;
          state.farmerGap -= FARMER.puddleCost;
          events.push(EVENT_PUDDLE);
          burst(TURKEY_X + 20, GROUND_Y - 6, '#7fb2d9', 10, 130);
        }
        continue;
      }
      if (!ob.hit && p.invulnTimer <= 0 && !p.hidden && overlaps(box, obBox)) {
        ob.hit = true;
        hurt(events, ob.kind === KIND_OVEN ? 'You tripped into the oven!' : 'You crashed into it!');
      }
    }
    state.obstacles = state.obstacles.filter((o) => o.x - state.scrollX > -220);

    // --- Corn: fuel that pulls the turkey ahead of the farmer. ---
    for (const corn of state.corns) {
      if (corn.taken) continue;
      const screenX = corn.x - state.scrollX;
      const cornBox = { x: screenX - 12, y: corn.y - 12, width: 24, height: 24 };
      if (!p.hidden && overlaps(box, cornBox)) {
        corn.taken = true;
        state.score += 50;
        state.farmerGap = Math.min(FARMER.maxGap, state.farmerGap + FARMER.cornGain);
        addPopup('+50', '#ffd94d');
        burst(screenX, corn.y, '#ffd94d', 8, 110);
        events.push(EVENT_PICKUP);
      }
    }
    state.corns = state.corns.filter((c) => !c.taken && c.x - state.scrollX > -60);

    // --- Particles and popups age out. ---
    for (const pt of state.particles) {
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 300 * dt;
      pt.life -= dt;
    }
    state.particles = state.particles.filter((pt) => pt.life > 0);
    for (const pop of state.popups) {
      pop.y -= 26 * dt;
      pop.life -= dt;
    }
    state.popups = state.popups.filter((pop) => pop.life > 0);

    // --- The forest gate: reach it and the turkey is free. ---
    if (state.distanceM >= ESCAPE_DISTANCE) {
      endRun('escaped', 'You reached the forest — free at last!');
      events.push(EVENT_ESCAPED);
    }
    return events;

    function hurt(eventsList, reason) {
      state.lives -= 1;
      state.farmerGap -= FARMER.stumbleCost;
      p.stumbleTimer = 0.7;
      p.invulnTimer = 1.4;
      burst(TURKEY_X + 28, p.y + 30, '#c96f2e', 16, 200);
      burst(TURKEY_X + 28, p.y + 30, '#fff3c4', 8, 140);
      eventsList.push(EVENT_HIT);
      if (state.lives <= 0) {
        endRun('caught', reason);
        eventsList.push(EVENT_CAUGHT);
      }
    }
  }

  return {
    state,
    step,
    stage,
    /** Small read-only snapshot for the HUD and for tests. */
    snapshot() {
      return {
        distanceM: Math.floor(state.distanceM),
        score: Math.floor(state.score),
        lives: state.lives,
        farmerGap: Math.round(state.farmerGap),
        stage: stage().name,
        stageIndex: state.stageIndex,
        over: state.over,
        overReason: state.overReason,
        speed: Math.round(state.speed),
        hidden: state.player.hidden,
        ducking: state.player.ducking,
        onGround: state.player.onGround,
        turkeyY: Math.round(state.player.y),
        obstacles: state.obstacles.length,
        corns: state.corns.length,
        knives: state.knives.length,
      };
    },
  };
}
