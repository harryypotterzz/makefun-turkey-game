// Keyboard and mouse input, one small object the loop reads each frame.
// Keys are edge-triggered where it matters (jump, confirm) and held where it
// matters (duck). Mouse clicks map to the same actions, so the game is fully
// playable with either hand.

export const ACTION_JUMP = 'jump';
export const ACTION_DUCK = 'duck';
export const ACTION_CONFIRM = 'confirm';
export const ACTION_PAUSE = 'pause';
export const ACTION_MUTE = 'mute';
export const ACTION_RESTART = 'restart';

const JUMP_KEYS = new Set(['Space', 'ArrowUp', 'KeyW']);
const DUCK_KEYS = new Set(['ArrowDown', 'KeyS']);
const CONFIRM_KEYS = new Set(['Enter', 'Space']);
const PAUSE_KEYS = new Set(['KeyP', 'Escape']);
const MUTE_KEYS = new Set(['KeyM']);
const RESTART_KEYS = new Set(['KeyR', 'Enter', 'Space']);

export function createInput(canvas, onFirstGesture) {
  const held = new Set();
  const pressed = new Set();
  let click = null;
  let unlocked = false;

  function unlockOnce() {
    if (!unlocked) {
      unlocked = true;
      onFirstGesture();
    }
  }

  function codeOf(event) {
    return event.code;
  }

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const code = codeOf(event);
    if (JUMP_KEYS.has(code) || DUCK_KEYS.has(code) || CONFIRM_KEYS.has(code)) {
      event.preventDefault();
    }
    held.add(code);
    pressed.add(code);
    unlockOnce();
  });
  window.addEventListener('keyup', (event) => {
    held.delete(codeOf(event));
  });
  window.addEventListener('blur', () => held.clear());

  canvas.addEventListener('pointerdown', (event) => {
    const rect = canvas.getBoundingClientRect();
    click = {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
    pressed.add('Pointer');
    unlockOnce();
  });

  function anyPressed(codes) {
    for (const code of codes) if (pressed.has(code)) return true;
    return false;
  }

  function anyHeld(codes) {
    for (const code of codes) if (held.has(code)) return true;
    return false;
  }

  return {
    /** Snapshot of this frame's actions; call once per frame. */
    poll() {
      const actions = {
        jump: anyPressed(JUMP_KEYS) || pressed.has('Pointer'),
        duck: anyHeld(DUCK_KEYS),
        confirm: anyPressed(CONFIRM_KEYS) || pressed.has('Pointer'),
        pause: anyPressed(PAUSE_KEYS),
        mute: anyPressed(MUTE_KEYS),
        restart: anyPressed(RESTART_KEYS) || pressed.has('Pointer'),
        click,
      };
      pressed.clear();
      click = null;
      return actions;
    },
  };
}
