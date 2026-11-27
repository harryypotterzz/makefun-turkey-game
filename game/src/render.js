// Every pixel of Gobble Dash is drawn here with canvas paths: the turkey, the
// farmer, the farmyard, the barn, the kitchen, the HUD and the menus. Nothing
// is an image file, so the game needs no assets at all.

import {
  GROUND_Y,
  STAGES,
  TURKEY,
  TURKEY_X,
  VIEW,
} from './config.js';
import {
  KIND_BALE,
  KIND_CRATE,
  KIND_FENCE,
  KIND_HAY,
  KIND_OVEN,
  KIND_PUDDLE,
} from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

/** Deterministic pseudo-random from an integer, for scenery placement. */
function hash(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

export function createRenderer(canvas) {
  canvas.width = VIEW.width;
  canvas.height = VIEW.height;
  const ctx = canvas.getContext('2d');

  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function text(str, x, y, size, color, align = 'left', weight = 'bold') {
    ctx.font = `${weight} ${size}px Verdana, Geneva, sans-serif`;
    ctx.textAlign = align;
    ctx.textBaseline = 'alphabetic';
    ctx.lineWidth = Math.max(3, size / 7);
    ctx.strokeStyle = 'rgba(43, 26, 14, 0.85)';
    ctx.strokeText(str, x, y);
    ctx.fillStyle = color;
    ctx.fillText(str, x, y);
  }

  function drawSky(stage, scrollX, time) {
    const grad = ctx.createLinearGradient(0, 0, 0, VIEW.height);
    grad.addColorStop(0, stage.skyTop);
    grad.addColorStop(1, stage.skyBottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    // Sun.
    ctx.fillStyle = '#fff2b0';
    ctx.beginPath();
    ctx.arc(830, 74, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 242, 176, 0.35)';
    ctx.beginPath();
    ctx.arc(830, 74, 52, 0, Math.PI * 2);
    ctx.fill();
    // Drifting clouds.
    ctx.fillStyle = 'rgba(255, 250, 235, 0.9)';
    for (let i = 0; i < 6; i += 1) {
      const span = VIEW.width + 240;
      const cx = (((i * 263 - scrollX * 0.12 - time * 6) % span) + span) % span - 120;
      const cy = 36 + hash(i * 7) * 96;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 46, 16, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 34, cy + 6, 34, 13, 0, 0, Math.PI * 2);
      ctx.ellipse(cx - 34, cy + 7, 30, 12, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // Rolling hills.
    ctx.fillStyle = stage.hill;
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y);
    for (let x = 0; x <= VIEW.width; x += 24) {
      const wx = x + scrollX * 0.35;
      ctx.lineTo(x, GROUND_Y - 66 - Math.sin(wx * 0.006) * 26 - Math.sin(wx * 0.013 + 2) * 12);
    }
    ctx.lineTo(VIEW.width, GROUND_Y);
    ctx.closePath();
    ctx.fill();
  }

  function drawFarmScenery(stage, scrollX) {
    if (stage.id === 'kitchen') {
      // Kitchen wall: warm tiles, a window onto autumn, hanging pans.
      ctx.fillStyle = '#e8c9a0';
      ctx.fillRect(0, 0, VIEW.width, GROUND_Y);
      ctx.strokeStyle = 'rgba(120, 70, 30, 0.25)';
      ctx.lineWidth = 2;
      for (let y = 0; y < GROUND_Y; y += 46) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(VIEW.width, y);
        ctx.stroke();
      }
      for (let x = 0; x < VIEW.width; x += 46) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, GROUND_Y);
        ctx.stroke();
      }
      // Window.
      ctx.fillStyle = '#7a4a22';
      roundRect(88, 66, 190, 150, 10);
      ctx.fill();
      const sky = ctx.createLinearGradient(0, 76, 0, 206);
      sky.addColorStop(0, '#f7b733');
      sky.addColorStop(1, '#fde9b8');
      ctx.fillStyle = sky;
      ctx.fillRect(100, 78, 166, 126);
      ctx.fillStyle = '#7fae4c';
      ctx.beginPath();
      ctx.ellipse(183, 210, 90, 34, 0, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = '#c96f2e';
      ctx.beginPath();
      ctx.arc(150, 120, 22, 0, Math.PI * 2);
      ctx.fill();
      // Hanging pans.
      ctx.strokeStyle = '#5c3a1e';
      ctx.lineWidth = 4;
      for (let i = 0; i < 4; i += 1) {
        const px = 560 + i * 92;
        ctx.beginPath();
        ctx.moveTo(px, 30);
        ctx.lineTo(px, 62);
        ctx.stroke();
        ctx.fillStyle = '#3d3d3d';
        ctx.beginPath();
        ctx.arc(px, 92, 26, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#6b6b6b';
        ctx.beginPath();
        ctx.arc(px, 92, 18, 0, Math.PI * 2);
        ctx.fill();
      }
      return;
    }
    // Farmyard and barn: fence posts, trees, and a red barn on the horizon.
    const span = VIEW.width + 200;
    for (let i = 0; i < 14; i += 1) {
      const wx = i * 150 - (scrollX * 0.6) % 150;
      const x = (((wx % span) + span) % span) - 100;
      ctx.fillStyle = '#8a5f33';
      ctx.fillRect(x, GROUND_Y - 44, 8, 44);
      ctx.fillStyle = '#a87c46';
      ctx.fillRect(x - 4, GROUND_Y - 46, 16, 6);
    }
    ctx.fillStyle = '#8a5f33';
    ctx.fillRect(0, GROUND_Y - 34, VIEW.width, 5);
    for (let i = 0; i < 5; i += 1) {
      const tx = (((i * 431 - scrollX * 0.45) % span) + span) % span - 100;
      const ty = GROUND_Y - 60 - hash(i * 13) * 30;
      ctx.fillStyle = '#6d4c2f';
      ctx.fillRect(tx - 7, ty, 14, GROUND_Y - ty);
      ctx.fillStyle = i % 2 ? '#c96f2e' : '#d99a2b';
      ctx.beginPath();
      ctx.arc(tx, ty - 16, 34, 0, Math.PI * 2);
      ctx.arc(tx - 24, ty + 2, 22, 0, Math.PI * 2);
      ctx.arc(tx + 24, ty + 2, 22, 0, Math.PI * 2);
      ctx.fill();
    }
    if (stage.id === 'barn') {
      const bx = (((900 - scrollX * 0.4) % span) + span) % span - 100;
      ctx.fillStyle = '#a8442a';
      ctx.fillRect(bx, GROUND_Y - 150, 190, 150);
      ctx.fillStyle = '#7e2f1d';
      ctx.beginPath();
      ctx.moveTo(bx - 12, GROUND_Y - 150);
      ctx.lineTo(bx + 95, GROUND_Y - 205);
      ctx.lineTo(bx + 202, GROUND_Y - 150);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fde9b8';
      ctx.fillRect(bx + 78, GROUND_Y - 120, 34, 34);
      ctx.strokeStyle = '#fde9b8';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(bx + 95, GROUND_Y - 120);
      ctx.lineTo(bx + 95, GROUND_Y - 86);
      ctx.moveTo(bx + 78, GROUND_Y - 103);
      ctx.lineTo(bx + 112, GROUND_Y - 103);
      ctx.stroke();
    }
  }

  function drawGround(stage, scrollX) {
    ctx.fillStyle = stage.ground;
    ctx.fillRect(0, GROUND_Y, VIEW.width, VIEW.height - GROUND_Y);
    ctx.fillStyle = stage.groundDark;
    ctx.fillRect(0, GROUND_Y, VIEW.width, 8);
    if (stage.id === 'kitchen') {
      ctx.strokeStyle = 'rgba(60, 30, 10, 0.4)';
      ctx.lineWidth = 2;
      for (let x = -((scrollX % 64) + 64) % 64; x < VIEW.width; x += 64) {
        ctx.beginPath();
        ctx.moveTo(x, GROUND_Y);
        ctx.lineTo(x - 30, VIEW.height);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(0, GROUND_Y + 44);
      ctx.lineTo(VIEW.width, GROUND_Y + 44);
      ctx.stroke();
      return;
    }
    // Grass tufts and fallen leaves.
    const span = VIEW.width + 120;
    for (let i = 0; i < 24; i += 1) {
      const gx = (((i * 173 - scrollX) % span) + span) % span - 60;
      const gy = GROUND_Y + 14 + hash(i * 3) * (VIEW.height - GROUND_Y - 26);
      ctx.strokeStyle = i % 3 ? '#5d8a35' : '#c96f2e';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(gx, gy);
      ctx.lineTo(gx - 4, gy - 9);
      ctx.moveTo(gx + 3, gy);
      ctx.lineTo(gx + 5, gy - 10);
      ctx.stroke();
    }
  }

  function drawGate(state) {
    const gx = state.gateX - state.scrollX;
    if (gx < -120 || gx > VIEW.width + 120) return;
    ctx.fillStyle = '#4a6b2f';
    ctx.beginPath();
    ctx.arc(gx + 30, GROUND_Y - 90, 70, 0, Math.PI * 2);
    ctx.arc(gx - 40, GROUND_Y - 60, 52, 0, Math.PI * 2);
    ctx.arc(gx + 100, GROUND_Y - 60, 52, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#6d4c2f';
    ctx.fillRect(gx - 14, GROUND_Y - 150, 14, 150);
    ctx.fillRect(gx + 96, GROUND_Y - 150, 14, 150);
    ctx.fillStyle = '#8a5f33';
    ctx.fillRect(gx - 20, GROUND_Y - 158, 136, 16);
    text('FOREST', gx + 48, GROUND_Y - 168, 20, '#fff3c4', 'center');
  }

  function drawTurkey(x, y, phase, ducking, hidden) {
    if (hidden) return;
    const bodyY = y + 34;
    // Legs reach the ground while running, and tuck under the body mid-jump.
    const airborne = y < GROUND_Y - TURKEY.height - 4;
    const legSwing = airborne ? 4 : Math.sin(phase) * 10;
    const footY = airborne ? bodyY + 30 : GROUND_Y + 2;
    ctx.strokeStyle = '#e8912d';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x + 20, bodyY + 16);
    ctx.lineTo(x + 16 + legSwing, footY);
    ctx.moveTo(x + 36, bodyY + 16);
    ctx.lineTo(x + 40 - legSwing, footY);
    ctx.stroke();
    // Tail fan.
    ctx.fillStyle = '#6d4423';
    for (let i = -2; i <= 2; i += 1) {
      ctx.save();
      ctx.translate(x + 4, bodyY - 6);
      ctx.rotate(i * 0.38 - 0.5);
      ctx.beginPath();
      ctx.ellipse(-16, -16, 9, 24, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = '#c96f2e';
    for (let i = -2; i <= 2; i += 1) {
      ctx.save();
      ctx.translate(x + 4, bodyY - 6);
      ctx.rotate(i * 0.38 - 0.5);
      ctx.beginPath();
      ctx.ellipse(-16, -30, 4, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    // Body.
    ctx.fillStyle = '#8a5a2e';
    ctx.beginPath();
    ctx.ellipse(x + 28, bodyY, 30, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#a8743f';
    ctx.beginPath();
    ctx.ellipse(x + 30, bodyY + 6, 22, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    // Wing.
    ctx.fillStyle = '#6d4423';
    ctx.beginPath();
    ctx.ellipse(x + 26, bodyY + 2, 16, 10, -0.4 + Math.sin(phase * 2) * 0.08, 0, Math.PI * 2);
    ctx.fill();
    // Head and neck.
    const headX = ducking ? x + 46 : x + 48;
    const headY = ducking ? bodyY - 8 : y + 8;
    ctx.strokeStyle = '#8a5a2e';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(x + 44, bodyY - 12);
    ctx.lineTo(headX, headY + 6);
    ctx.stroke();
    ctx.fillStyle = '#7d4a26';
    ctx.beginPath();
    ctx.arc(headX, headY, 12, 0, Math.PI * 2);
    ctx.fill();
    // Beak, wattle, eye.
    ctx.fillStyle = '#e8912d';
    ctx.beginPath();
    ctx.moveTo(headX + 8, headY - 2);
    ctx.lineTo(headX + 24, headY + 3);
    ctx.lineTo(headX + 8, headY + 7);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#d94f2b';
    ctx.beginPath();
    ctx.ellipse(headX + 10, headY + 10, 4, 7, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(headX + 3, headY - 3, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1d1d1d';
    ctx.beginPath();
    ctx.arc(headX + 4, headY - 3, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawFarmer(x, y, phase, close) {
    // Legs.
    const swing = Math.sin(phase) * 12;
    ctx.strokeStyle = '#2e4a7a';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x + 18, y + 66);
    ctx.lineTo(x + 12 + swing, y + 96);
    ctx.moveTo(x + 34, y + 66);
    ctx.lineTo(x + 40 - swing, y + 96);
    ctx.stroke();
    // Body: red shirt, blue overalls.
    ctx.fillStyle = '#b03a2e';
    ctx.beginPath();
    ctx.ellipse(x + 26, y + 42, 24, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2e4a7a';
    ctx.fillRect(x + 8, y + 46, 36, 26);
    ctx.fillStyle = '#f2c14e';
    ctx.fillRect(x + 22, y + 46, 4, 26);
    ctx.fillRect(x + 30, y + 46, 4, 26);
    // Arm reaching forward with a pitchfork.
    ctx.strokeStyle = '#b03a2e';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(x + 40, y + 34);
    ctx.lineTo(x + 58, y + 22);
    ctx.stroke();
    ctx.strokeStyle = '#8a6a3f';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x + 56, y - 6);
    ctx.lineTo(x + 66, y + 52);
    ctx.stroke();
    ctx.strokeStyle = '#c8c8c8';
    ctx.lineWidth = 3;
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.moveTo(x + 56 + i * 7, y - 6);
      ctx.lineTo(x + 60 + i * 8, y - 22);
      ctx.stroke();
    }
    // Head, beard, straw hat.
    ctx.fillStyle = '#f2c79b';
    ctx.beginPath();
    ctx.arc(x + 26, y + 12, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8e8e8';
    ctx.beginPath();
    ctx.ellipse(x + 26, y + 24, 12, 7, 0, 0, Math.PI);
    ctx.fill();
    ctx.fillStyle = '#d9b23c';
    ctx.beginPath();
    ctx.ellipse(x + 26, y + 2, 24, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(x + 12, y - 12, 28, 14);
    // Angry eyes and open shouting mouth.
    ctx.strokeStyle = '#1d1d1d';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + 16, y + 6);
    ctx.lineTo(x + 24, y + 10);
    ctx.moveTo(x + 36, y + 6);
    ctx.lineTo(x + 28, y + 10);
    ctx.stroke();
    ctx.fillStyle = '#7a2a1e';
    ctx.beginPath();
    ctx.ellipse(x + 28, y + 20, 5, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    if (close) {
      text('!', x + 26, y - 26, 34, '#ff5a3c', 'center');
    }
  }

  function drawObstacle(ob, scrollX, time) {
    const x = ob.x - scrollX;
    const top = GROUND_Y - ob.height;
    if (ob.kind === KIND_FENCE) {
      ctx.fillStyle = '#8a5f33';
      ctx.fillRect(x, top, 7, ob.height);
      ctx.fillRect(x + ob.width - 7, top, 7, ob.height);
      ctx.fillStyle = '#a87c46';
      ctx.fillRect(x - 3, top + 8, ob.width + 6, 7);
      ctx.fillRect(x - 3, top + 30, ob.width + 6, 7);
    } else if (ob.kind === KIND_BALE) {
      ctx.fillStyle = '#d9a441';
      ctx.beginPath();
      ctx.arc(x + ob.width / 2, top + ob.height / 2, 30, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#b98a3e';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(x + ob.width / 2, top + ob.height / 2, 22, 0, Math.PI * 2);
      ctx.arc(x + ob.width / 2, top + ob.height / 2, 13, 0, Math.PI * 2);
      ctx.stroke();
    } else if (ob.kind === KIND_CRATE) {
      ctx.fillStyle = '#a87c46';
      ctx.fillRect(x, top, ob.width, ob.height);
      ctx.strokeStyle = '#6d4c2f';
      ctx.lineWidth = 4;
      ctx.strokeRect(x + 2, top + 2, ob.width - 4, ob.height - 4);
      ctx.beginPath();
      ctx.moveTo(x, top);
      ctx.lineTo(x + ob.width, top + ob.height);
      ctx.moveTo(x + ob.width, top);
      ctx.lineTo(x, top + ob.height);
      ctx.stroke();
    } else if (ob.kind === KIND_OVEN) {
      ctx.fillStyle = '#3d3d3d';
      roundRect(x, top, ob.width, ob.height, 8);
      ctx.fill();
      ctx.fillStyle = '#1d1d1d';
      roundRect(x + 10, top + 12, ob.width - 20, 34, 6);
      ctx.fill();
      // Fire glow inside the oven door.
      const flicker = 0.6 + Math.sin(time * 11 + x) * 0.25;
      ctx.fillStyle = `rgba(255, ${Math.floor(120 + flicker * 60)}, 30, ${flicker})`;
      ctx.beginPath();
      ctx.ellipse(x + ob.width / 2, top + 30, 26, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ff7a2a';
      ctx.beginPath();
      ctx.moveTo(x + ob.width / 2 - 14, top + 34);
      ctx.quadraticCurveTo(x + ob.width / 2, top + 2 - flicker * 8, x + ob.width / 2 + 14, top + 34);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#c8c8c8';
      ctx.fillRect(x + 14, top + 54, ob.width - 28, 5);
      ctx.fillStyle = '#8a8a8a';
      ctx.beginPath();
      ctx.arc(x + ob.width / 2, top + 66, 5, 0, Math.PI * 2);
      ctx.fill();
      text('HOT!', x + ob.width / 2, top - 8, 16, '#ff5a3c', 'center');
    } else if (ob.kind === KIND_PUDDLE) {
      ctx.fillStyle = '#5b9bd5';
      ctx.beginPath();
      ctx.ellipse(x + ob.width / 2, GROUND_Y - 4, ob.width / 2, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
      ctx.beginPath();
      ctx.ellipse(x + ob.width / 2 - 14, GROUND_Y - 6, 18, 3, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (ob.kind === KIND_HAY) {
      ctx.fillStyle = '#e8b93c';
      ctx.beginPath();
      ctx.moveTo(x, GROUND_Y);
      ctx.quadraticCurveTo(x + ob.width / 2, top - 26, x + ob.width, GROUND_Y);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#c9962a';
      ctx.lineWidth = 2;
      for (let i = 0; i < 7; i += 1) {
        ctx.beginPath();
        ctx.moveTo(x + 8 + i * 10, GROUND_Y - 4);
        ctx.lineTo(x + 12 + i * 10, top + 18 + (i % 3) * 8);
        ctx.stroke();
      }
      text('HIDE ↓', x + ob.width / 2, top - 10, 14, '#fff3c4', 'center');
    }
  }

  function drawCorn(corn, scrollX, time) {
    const x = corn.x - scrollX;
    const bob = Math.sin(time * 3 + corn.x * 0.05) * 3;
    ctx.fillStyle = '#ffd94d';
    ctx.beginPath();
    ctx.ellipse(x, corn.y + bob, 10, 15, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f2b705';
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.ellipse(x + i * 5, corn.y + bob - 4, 2.5, 8, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#5d8a35';
    ctx.beginPath();
    ctx.moveTo(x - 8, corn.y + bob + 10);
    ctx.quadraticCurveTo(x - 16, corn.y + bob + 22, x - 6, corn.y + bob + 24);
    ctx.lineTo(x, corn.y + bob + 12);
    ctx.closePath();
    ctx.fill();
  }

  function drawKnife(knife, scrollX, time) {
    const x = knife.x - scrollX;
    ctx.save();
    ctx.translate(x + 26, knife.y + 7);
    ctx.rotate(Math.sin(time * 9 + knife.x * 0.01) * 0.25);
    ctx.fillStyle = '#dfe6ea';
    ctx.beginPath();
    ctx.moveTo(-26, -6);
    ctx.lineTo(8, -7);
    ctx.lineTo(26, 0);
    ctx.lineTo(8, 7);
    ctx.lineTo(-26, 6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#6d4c2f';
    ctx.fillRect(-34, -6, 12, 12);
    ctx.restore();
  }

  function drawParticles(state) {
    for (const pt of state.particles) {
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawPopups(state) {
    for (const pop of state.popups) {
      ctx.globalAlpha = Math.max(0, Math.min(1, pop.life));
      text(pop.text, pop.x, pop.y, 20, pop.color, 'center');
    }
    ctx.globalAlpha = 1;
  }

  function drawHeart(x, y, filled) {
    ctx.fillStyle = filled ? '#e63946' : 'rgba(255, 255, 255, 0.25)';
    ctx.beginPath();
    ctx.moveTo(x, y + 8);
    ctx.bezierCurveTo(x - 12, y - 2, x - 6, y - 12, x, y - 4);
    ctx.bezierCurveTo(x + 6, y - 12, x + 12, y - 2, x, y + 8);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(43, 26, 14, 0.7)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  function drawHud(state, muted) {
    // Top bar.
    ctx.fillStyle = 'rgba(43, 26, 14, 0.55)';
    roundRect(12, 10, 300, 74, 12);
    ctx.fill();
    text(`SCORE ${Math.floor(state.score)}`, 26, 38, 22, '#fff3c4');
    text(`DIST ${Math.floor(state.distanceM)} m / 1500 m`, 26, 64, 16, '#ffe9a8');
    // Stage pill, top centre.
    const stage = STAGES[state.stageIndex];
    ctx.fillStyle = 'rgba(43, 26, 14, 0.55)';
    const pillW = 200;
    roundRect(VIEW.width / 2 - pillW / 2, 10, pillW, 36, 18);
    ctx.fill();
    text(stage.name, VIEW.width / 2, 35, 18, '#ffd94d', 'center');
    // Lives, top right.
    ctx.fillStyle = 'rgba(43, 26, 14, 0.55)';
    roundRect(VIEW.width - 150, 10, 138, 40, 12);
    ctx.fill();
    for (let i = 0; i < 3; i += 1) {
      drawHeart(VIEW.width - 128 + i * 34, 26, i < state.lives);
    }
    // Farmer proximity bar, bottom left.
    const gapRatio = Math.max(0, Math.min(1, state.farmerGap / 300));
    const barW = 210;
    const barX = 16;
    const barY = VIEW.height - 34;
    ctx.fillStyle = 'rgba(43, 26, 14, 0.6)';
    roundRect(barX - 6, barY - 22, barW + 12, 46, 10);
    ctx.fill();
    text('FARMER', barX, barY - 4, 13, gapRatio < 0.3 ? '#ff8a70' : '#fff3c4');
    ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
    roundRect(barX, barY + 2, barW, 12, 6);
    ctx.fill();
    ctx.fillStyle = gapRatio < 0.3 ? '#ff5a3c' : '#7ddb4f';
    roundRect(barX, barY + 2, barW * gapRatio, 12, 6);
    ctx.fill();
    if (gapRatio < 0.3 && Math.floor(state.time * 4) % 2 === 0) {
      text("HE'S RIGHT BEHIND YOU!", barX + barW + 16, barY + 14, 16, '#ff8a70');
    }
    if (muted) text('MUTED (M)', VIEW.width - 16, VIEW.height - 14, 13, '#fff3c4', 'right');
  }

  function drawWorld(state) {
    const stage = STAGES[state.stageIndex];
    drawSky(stage, state.scrollX, state.time);
    drawFarmScenery(stage, state.scrollX);
    drawGround(stage, state.scrollX);
    drawGate(state);
    for (const ob of state.obstacles) drawObstacle(ob, state.scrollX, state.time);
    for (const corn of state.corns) drawCorn(corn, state.scrollX, state.time);
    for (const knife of state.knives) drawKnife(knife, state.scrollX, state.time);
    // The farmer chases from the left; he only shows once he is close.
    const farmerScreenX = TURKEY_X - state.farmerGap - 46;
    if (farmerScreenX > -90 && !state.player.hidden) {
      drawFarmer(farmerScreenX, GROUND_Y - 96, state.time * 11, state.farmerGap < 90);
    }
    const p = state.player;
    const flashing = p.invulnTimer > 0 && Math.floor(state.time * 12) % 2 === 0;
    if (!flashing) {
      drawTurkey(TURKEY_X, p.y, p.runPhase, p.ducking, p.hidden);
    }
    if (p.hidden) {
      // The turkey is tucked inside the nearest haystack: show a tail feather.
      ctx.fillStyle = '#6d4423';
      ctx.beginPath();
      ctx.ellipse(TURKEY_X + 30, GROUND_Y - 58, 8, 16, -0.4, 0, Math.PI * 2);
      ctx.fill();
      text('HIDING…', TURKEY_X + 30, GROUND_Y - 84, 15, '#fff3c4', 'center');
    }
    drawParticles(state);
    drawPopups(state);
  }

  function drawTitle(state, best) {
    drawWorld(state);
    ctx.fillStyle = 'rgba(43, 26, 14, 0.45)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    text('GOBBLE DASH', VIEW.width / 2, 118, 64, '#ffd94d', 'center');
    text("A TURKEY'S GREAT ESCAPE", VIEW.width / 2, 156, 24, '#fff3c4', 'center');
    text('Thanksgiving is coming. The farmer is coming faster.', VIEW.width / 2, 196, 18, '#ffe9a8', 'center');
    // Instruction card.
    ctx.fillStyle = 'rgba(43, 26, 14, 0.72)';
    roundRect(VIEW.width / 2 - 300, 224, 600, 168, 16);
    ctx.fill();
    text('SPACE / CLICK  —  jump fences, bales & ovens', VIEW.width / 2, 262, 18, '#fff3c4', 'center');
    text('↓ / S  —  duck the carving knives, hide in haystacks', VIEW.width / 2, 294, 18, '#fff3c4', 'center');
    text('Grab corn to pull ahead of the farmer', VIEW.width / 2, 326, 18, '#fff3c4', 'center');
    text('Reach the forest gate, 1500 m away — and live!', VIEW.width / 2, 358, 18, '#ffd94d', 'center');
    if (best > 0) text(`BEST ESCAPE: ${best} m`, VIEW.width / 2, 424, 20, '#b8f79a', 'center');
    if (Math.floor(state.time * 1.6) % 2 === 0) {
      text('PRESS SPACE OR CLICK TO START', VIEW.width / 2, 476, 22, '#ffffff', 'center');
    }
    text('P pause · M mute', VIEW.width / 2, 512, 14, '#ffe9a8', 'center');
  }

  function drawPaused() {
    ctx.fillStyle = 'rgba(43, 26, 14, 0.6)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    text('PAUSED', VIEW.width / 2, 250, 52, '#fff3c4', 'center');
    text('Press P or click to keep running', VIEW.width / 2, 300, 20, '#ffe9a8', 'center');
  }

  function drawOver(state, best) {
    const escaped = state.over === 'escaped';
    ctx.fillStyle = escaped ? 'rgba(30, 70, 25, 0.55)' : 'rgba(90, 20, 10, 0.6)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    text(escaped ? 'ESCAPED!' : 'CAUGHT!', VIEW.width / 2, 150, 64, escaped ? '#b8f79a' : '#ff8a70', 'center');
    text(state.overReason, VIEW.width / 2, 196, 20, '#fff3c4', 'center');
    ctx.fillStyle = 'rgba(43, 26, 14, 0.72)';
    roundRect(VIEW.width / 2 - 240, 224, 480, 150, 16);
    ctx.fill();
    text(`SCORE  ${Math.floor(state.score)}`, VIEW.width / 2, 266, 24, '#ffd94d', 'center');
    text(`DISTANCE  ${Math.floor(state.distanceM)} m`, VIEW.width / 2, 300, 20, '#fff3c4', 'center');
    text(`BEST ESCAPE  ${best} m`, VIEW.width / 2, 334, 20, '#b8f79a', 'center');
    if (Math.floor(state.time * 1.6) % 2 === 0) {
      text('PRESS R OR CLICK TO RUN AGAIN', VIEW.width / 2, 428, 22, '#ffffff', 'center');
    }
  }

  return {
    draw(state, screen, best, muted) {
      ctx.clearRect(0, 0, VIEW.width, VIEW.height);
      if (screen === SCREEN_TITLE) {
        drawTitle(state, best);
        return;
      }
      drawWorld(state);
      drawHud(state, muted);
      if (screen === SCREEN_PAUSED) drawPaused();
      if (screen === SCREEN_OVER) drawOver(state, best);
    },
  };
}
