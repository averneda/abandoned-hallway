// La sombra del científico (Elora): una figura oscura que vigila a los Bloodies, sus creaciones.
// Si el jugador la mira más de 3 s, la pantalla se oscurece y solo ve por dos círculos (los ojos).

import { TILE, VIEW_W, VIEW_H, SOMBRA } from './config.js';

const FACING_VEC = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };

export function crearSombra(level, rand, spawnX, spawnY) {
  if (rand() > SOMBRA.prob) return null;
  const stx = Math.floor(spawnX / TILE), sty = Math.floor(spawnY / TILE);
  const suelo = [];
  for (let ty = 0; ty < level.h; ty++) for (let tx = 0; tx < level.w; tx++) {
    const t = level.map[ty * level.w + tx];
    if (t !== 0) continue;
    if (level.seguro && level.seguro[ty * level.w + tx]) continue;
    if (level.refugio && level.refugio[ty * level.w + tx]) continue;
    if (Math.abs(tx - stx) + Math.abs(ty - sty) <= 8) continue;
    suelo.push([tx, ty]);
  }
  if (!suelo.length) return null;
  const [tx, ty] = suelo[Math.floor(rand() * suelo.length)];
  return {
    x: (tx + 0.5) * TILE, y: (ty + 0.5) * TILE,
    mirando: 0,
    efecto: 0,
    activa: true,
    visible: true,
    tiempo: 0,
    espera: 0,
    suelos: suelo,
  };
}

function blocksSight(level, tx, ty) {
  if (tx < 0 || ty < 0 || tx >= level.w || ty >= level.h) return true;
  const t = level.map[ty * level.w + tx];
  return t !== 0;
}

function canSee(level, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay;
  const d = Math.sqrt(dx * dx + dy * dy);
  const steps = Math.ceil(d / 8);
  for (let i = 1; i < steps; i++) {
    const x = ax + dx * i / steps, y = ay + dy * i / steps;
    if (blocksSight(level, Math.floor(x / TILE), Math.floor(y / TILE))) return false;
  }
  return true;
}

export function updateSombra(sombra, player, level, dt, camX, camY) {
  if (!sombra || !sombra.activa) return;

  if (sombra.efecto > 0) {
    sombra.efecto -= dt;
    if (sombra.efecto <= 0) {
      sombra.efecto = 0;
      sombra.visible = false;
      sombra.espera = 10;
      sombra.mirando = 0;
    }
    return;
  }

  // aparece cada 10 s en un lugar distinto
  if (!sombra.visible) {
    sombra.espera -= dt;
    if (sombra.espera <= 0) {
      if (sombra.suelos && sombra.suelos.length) {
        const [tx, ty] = sombra.suelos[Math.floor(Math.random() * sombra.suelos.length)];
        sombra.x = (tx + 0.5) * TILE;
        sombra.y = (ty + 0.5) * TILE;
      }
      sombra.visible = true;
      sombra.tiempo = 0;
    }
    return;
  }

  const sx = sombra.x - camX, sy = sombra.y - camY;
  const enPantalla = sx > -TILE && sx < VIEW_W + TILE && sy > -TILE && sy < VIEW_H + TILE;
  if (!enPantalla) { sombra.mirando = 0; return; }

  const [fx, fy] = FACING_VEC[player.facing] || [0, 1];
  const dx = sombra.x - player.x, dy = sombra.y - player.y;
  const d = Math.sqrt(dx * dx + dy * dy);
  if (d < 1) { sombra.mirando = 0; return; }

  const dot = (dx / d) * fx + (dy / d) * fy;
  const mira = dot > 0.5 && canSee(level, player.x, player.y, sombra.x, sombra.y);

  if (mira) {
    sombra.mirando += dt;
    if (sombra.mirando >= SOMBRA.miraTiempo) {
      sombra.efecto = SOMBRA.efectoTiempo;
      sombra.mirando = 0;
    }
  } else {
    sombra.mirando = Math.max(0, sombra.mirando - dt * 0.5);
  }
}

export function drawSombra(ctx, sombra, camX, camY, time) {
  if (!sombra || !sombra.activa || !sombra.visible || sombra.efecto > 0) return;
  const sx = sombra.x - camX, sy = sombra.y - camY;
  if (sx < -TILE * 2 || sx > VIEW_W + TILE * 2 || sy < -TILE * 2 || sy > VIEW_H + TILE * 2) return;

  ctx.save();
  ctx.translate(sx, sy);

  const flicker = 0.4 + Math.sin(time * 1.5) * 0.15;
  ctx.globalAlpha = flicker;

  ctx.fillStyle = '#0a0a0f';
  ctx.beginPath();
  ctx.ellipse(0, 10, 12, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#0e0e14';
  ctx.beginPath();
  ctx.moveTo(-10, 8);
  ctx.quadraticCurveTo(-14, -10, -8, -26);
  ctx.quadraticCurveTo(0, -32, 8, -26);
  ctx.quadraticCurveTo(14, -10, 10, 8);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#0a0a0f';
  ctx.beginPath();
  ctx.moveTo(-6, -4);
  ctx.quadraticCurveTo(-10, 10, -4, 10);
  ctx.lineTo(-2, 0);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(6, -4);
  ctx.quadraticCurveTo(10, 10, 4, 10);
  ctx.lineTo(2, 0);
  ctx.closePath();
  ctx.fill();

  const eyeGlow = 0.7 + Math.sin(time * 3) * 0.3;
  ctx.globalAlpha = eyeGlow;
  ctx.fillStyle = '#fff8d0';
  ctx.shadowColor = '#ffe888';
  ctx.shadowBlur = 8;
  ctx.beginPath(); ctx.arc(-4, -18, 2.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(4, -18, 2.5, 0, Math.PI * 2); ctx.fill();
  ctx.shadowBlur = 0;

  ctx.restore();
}

let _sombraOff = null;
function sombraOff() {
  if (!_sombraOff) { _sombraOff = document.createElement('canvas'); _sombraOff.width = VIEW_W; _sombraOff.height = VIEW_H; }
  return _sombraOff;
}

export function drawEfectoSombra(ctx, sombra, time) {
  if (!sombra || sombra.efecto <= 0) return;

  const fadeIn = Math.min(1, (SOMBRA.efectoTiempo - sombra.efecto) / 0.5);
  const fadeOut = Math.min(1, sombra.efecto / 0.8);
  const alpha = Math.min(fadeIn, fadeOut) * 0.85;

  const cx = VIEW_W / 2, cy = SOMBRA.ojoY;
  const sep = SOMBRA.ojoSep;
  const r = SOMBRA.ojoRadio;
  const pulse = 1 + Math.sin(time * 2) * 0.08;
  const rr = r * pulse;

  const off = sombraOff();
  const d = off.getContext('2d');
  d.clearRect(0, 0, VIEW_W, VIEW_H);
  d.globalAlpha = 1;
  d.fillStyle = '#050508';
  d.fillRect(0, 0, VIEW_W, VIEW_H);
  d.globalCompositeOperation = 'destination-out';
  d.fillStyle = '#000';
  for (const ox of [-sep / 2, sep / 2]) {
    d.beginPath(); d.arc(cx + ox, cy, rr, 0, Math.PI * 2); d.fill();
  }
  d.globalCompositeOperation = 'source-over';
  d.globalAlpha = 0.4;
  d.strokeStyle = '#fff8d0';
  d.lineWidth = 1.5;
  for (const ox of [-sep / 2, sep / 2]) {
    d.beginPath(); d.arc(cx + ox, cy, rr, 0, Math.PI * 2); d.stroke();
  }

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.drawImage(off, 0, 0);
  ctx.restore();
}
