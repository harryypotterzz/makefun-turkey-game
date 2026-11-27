// Tunables for Gobble Dash: one place for every number the world and the
// renderer share, so a difficulty tweak never needs a hunt through the code.

/** Canvas size the game is drawn at (CSS scales it to the window). */
export const VIEW = { width: 960, height: 540 };

/** Fixed simulation step, in seconds. */
export const STEP = 1 / 60;

/** Ground line, in canvas pixels from the top. */
export const GROUND_Y = 452;

/** Where the turkey stands on screen (the world scrolls past it). */
export const TURKEY_X = 190;

/** The turkey's body box, used for collisions. */
export const TURKEY = {
  width: 56,
  height: 62,
  duckHeight: 38,
  jumpVelocity: -1050,
  gravity: 2500,
};

/** Pixels of world per metre of distance shown in the HUD. */
export const PX_PER_METRE = 40;

/** Distance, in metres, the turkey must cover to reach the forest gate. */
export const ESCAPE_DISTANCE = 1500;

/** Lives the turkey starts with. */
export const LIVES = 3;

/** Farmer gap, in screen pixels behind the turkey. 0 means caught. */
export const FARMER = {
  startGap: 250,
  maxGap: 300,
  caughtGap: 0,
  /** How fast the farmer closes in on his own, pixels per second. */
  creep: 4,
  /** Gap lost when the turkey stumbles into an obstacle. */
  stumbleCost: 55,
  /** Gap lost when the turkey wades a puddle. */
  puddleCost: 25,
  /** Gap gained per corn cob eaten. */
  cornGain: 18,
  /** Gap after the turkey shakes the farmer off in a haystack. */
  hideReset: 300,
};

/** Scroll speed, pixels per second, at the start and at full tilt. */
export const SPEED = { start: 250, max: 430 };

/** The three stages of the escape, by distance in metres. */
export const STAGES = [
  {
    id: 'farmyard',
    name: 'THE FARMYARD',
    from: 0,
    to: 500,
    skyTop: '#f7b733',
    skyBottom: '#fde9b8',
    hill: '#7fae4c',
    ground: '#b98a3e',
    groundDark: '#9c6f2c',
    accent: '#c96f2e',
  },
  {
    id: 'barn',
    name: 'THE BARN',
    from: 500,
    to: 1000,
    skyTop: '#8a5a2e',
    skyBottom: '#e8b06a',
    hill: '#6d4c2f',
    ground: '#8a5f33',
    groundDark: '#6f4a24',
    accent: '#a8442a',
  },
  {
    id: 'kitchen',
    name: 'THE KITCHEN',
    from: 1000,
    to: 1500,
    skyTop: '#5c2e1e',
    skyBottom: '#e8a34c',
    hill: '#4a2c1c',
    ground: '#7d4a26',
    groundDark: '#5f3620',
    accent: '#d94f2b',
  },
];

/** Local-storage key for the best escape distance. */
export const BEST_KEY = 'gobble-dash-best-metres';
