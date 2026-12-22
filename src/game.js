// El nivel en marcha: jugador, Bloodies, objetos, botón, puertas y dibujo.

import { TILE, VIEW_W, VIEW_H, PLAYER, ANXIETY, STRESS, STAMINA, ENEMY, ABILITIES, LIGHT_RADIUS_TILES, DOOR_CLOSE_DELAY, statMul, maxHearts, DRAKE, NIEVE, ARBOL, BLOODIES_ESPECIALES as BE, SOMBRA, zoomJuego, trinketNivel } from './config.js';
import { T, generateLevel, tileAt, setTile, solidFor, blocksSight, rng } from './level.js';
import { CHARACTERS, drawCharacter, PINTURAS_FOSFORITO, DRAKE_SANGRIENTO, characterById, TARDA_GRIS, rrect } from './characters.js';
// de quién puede ir disfrazado un Bloodie: de todos menos del personaje secreto de Navidad (el reno),
// para no descubrir la sorpresa
const BLOODY_LOOKS = CHARACTERS.filter((c) => !c.navidad && !c.soloCodigo);   // la perrita (solo con su código) no sale de Bloodie
import { t, getLang } from './i18n.js';
import { sfx } from './sound.js';
import { music } from './music.js';
import { poseAndando } from './andares.js';
import { decidirEspecial, soloEspecial, drawLirioPisado, drawBloodieEspecial, hacerBocas, drawBoca, drawMediaCaty, drawBrazosCaty, moverBoca, drawZarpazos, hacerGirasoles, drawGirasol, drawGirasolGarra, nuevaPecera, updatePecera, drawPecera, entre, enteroEntre } from './especiales.js';
import { sortearAdorno, drawAdorno, adorno, drawArbolCompleto } from './adornos.js';
import { crearSombra, updateSombra, drawSombra, drawEfectoSombra } from './sombra.js';
import { drawCoinFast, glowSprite, pickCoinKind, coinValue } from './coins.js';

const ESTAMINA = '#2fe0a6';   // verde-turquesa de la estamina (barra y bolitas)
const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const FACING_VEC = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };

export function dist(ax, ay, bx, by) { return Math.hypot(ax - bx, ay - by); }

// La mancha de luz que "agujerea" la oscuridad: fuerte en el centro y difuminada en el borde.
let luz = null;
function lightSprite() {
  if (luz) return luz;
  const S = 128, c = document.createElement('canvas');
  c.width = c.height = S;
  const g2 = c.getContext('2d'), g = g2.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  g.addColorStop(0, 'rgba(0,0,0,1)');
  g.addColorStop(0.55, 'rgba(0,0,0,0.85)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  g2.fillStyle = g; g2.fillRect(0, 0, S, S);
  luz = c;
  return luz;
}

// ¿Un cuadrado de radio r en (x,y) choca con alguna casilla sólida?
export function collides(level, x, y, r, who, jumping) {
  const x0 = Math.floor((x - r) / TILE), x1 = Math.floor((x + r) / TILE);
  const y0 = Math.floor((y - r) / TILE), y1 = Math.floor((y + r) / TILE);
  for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
    if (solidFor(tileAt(level, tx, ty), who, jumping)) return true;
  }
  return false;
}

// Mueve una entidad eje por eje, parándola contra las paredes. Devuelve true si chocó.
// Una entrada que no pulsa nada: mientras dura el minijuego de la pecera no te puedes mover (Elora)
const QUIETO = { axis: () => ({ x: 0, y: 0 }), isDown: () => false, wasPressed: () => false };

export function move(level, e, dx, dy, who, jumping = false) {
  let hit = false;
  const r = e.r;
  if (dx !== 0) {
    const nx = e.x + dx;
    if (!collides(level, nx, e.y, r, who, jumping)) e.x = nx;
    else {
      hit = true;
      e.x = dx > 0 ? Math.floor((nx + r) / TILE) * TILE - r - 0.01 : Math.ceil((nx - r) / TILE) * TILE + r + 0.01;
    }
  }
  if (dy !== 0) {
    const ny = e.y + dy;
    if (!collides(level, e.x, ny, r, who, jumping)) e.y = ny;
    else {
      hit = true;
      e.y = dy > 0 ? Math.floor((ny + r) / TILE) * TILE - r - 0.01 : Math.ceil((ny - r) / TILE) * TILE + r + 0.01;
    }
  }
  return hit;
}

// ¿Hay línea de visión entre dos puntos? Paredes, puertas y trastos rojos (altos) la cortan.
function canSee(level, ax, ay, bx, by) {
  const d = dist(ax, ay, bx, by);
  const steps = Math.ceil(d / 8);
  for (let i = 1; i < steps; i++) {
    const x = ax + (bx - ax) * i / steps, y = ay + (by - ay) * i / steps;
    if (blocksSight(tileAt(level, Math.floor(x / TILE), Math.floor(y / TILE)))) return false;
  }
  return true;
}

export function facingOf(dx, dy, prev) {
  if (Math.abs(dx) > Math.abs(dy)) return dx > 0 ? 'right' : 'left';
  if (dy !== 0) return dy > 0 ? 'down' : 'up';
  return prev;
}

// Reparte los montones de nieve por el suelo del pasillo (Navidad, Elora). No pone nieve encima de la
// puerta de entrada ni cerca de donde empiezas, ni en las zonas especiales del pasillo de Drake.
function hacerNieve(L, rand) {
  const nieve = new Uint8Array(L.w * L.h);
  const suelo = [];
  const stx = Math.floor(L.spawn.x / TILE), sty = Math.floor(L.spawn.y / TILE);
  for (let ty = 0; ty < L.h; ty++) for (let tx = 0; tx < L.w; tx++) {
    if (tileAt(L, tx, ty) !== T.FLOOR) continue;
    if ((L.seguro && L.seguro[ty * L.w + tx]) || (L.refugio && L.refugio[ty * L.w + tx])) continue;
    if (Math.abs(tx - stx) + Math.abs(ty - sty) <= 3) continue;
    suelo.push([tx, ty]);
  }
  const montones = Math.max(1, Math.round(suelo.length / NIEVE.cadaCasillas));
  for (let m = 0; m < montones && suelo.length; m++) {
    const [cx, cy] = suelo[Math.floor(rand() * suelo.length)];
    const rad = NIEVE.radio[0] + rand() * (NIEVE.radio[1] - NIEVE.radio[0]);
    const R = Math.ceil(rad);
    for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) {
      const tx = cx + dx, ty = cy + dy;
      if (tx < 0 || ty < 0 || tx >= L.w || ty >= L.h) continue;
      if (Math.hypot(dx * 1.1, dy) > rad + (rand() - 0.5) * 0.6) continue;
      if (tileAt(L, tx, ty) !== T.FLOOR) continue;
      if ((L.seguro && L.seguro[ty * L.w + tx]) || (L.refugio && L.refugio[ty * L.w + tx])) continue;
      if (Math.abs(tx - stx) + Math.abs(ty - sty) <= 3) continue;
      nieve[ty * L.w + tx] = 1;
    }
  }
  return nieve;
}

// Los colores de lo raro (idea del padre de Elora; colores [PROVISIONAL]): normal blanco, raro azul, súper raro dorado
const RAREZA = [
  { colores: ['#ffffff', '#fff6d0', '#e8e8f0'], texto: '#ffffff', brillo: '#ffffff' },
  { colores: ['#5ab0ff', '#bfe3ff', '#8fd0ff', '#ffffff'], texto: '#9fd4ff', brillo: '#5ab0ff' },
  { colores: ['#ffd23f', '#fff3a0', '#ff8ad8', '#7affd8', '#ffffff'], texto: '#ffe36b', brillo: '#ffd23f' },
];

export class Game {
  // levelOrNumber: número de pasillo, o un nivel ya cargado (lo usa el lobby).
  // callbacks: { onDeath(reason), onComplete({tapes, coins}), onPause(), onCoin(n), totalCoins() }
  // un parámetro del personaje, con lo que le cambian los trinkets que lleva (Elora)
  mul(stat) {
    let m = statMul(this.ch, stat);
    for (const tk of this.trinkets || []) if (typeof tk[stat] === 'number') m *= tk[stat];
    return m;
  }
  // corazones como mucho: los del personaje más los del Corazón de repuesto
  maxH() { return maxHearts(this.ch) + (this.trinkets || []).reduce((n, tk) => n + (tk.corazones || 0), 0); }
  // lo que te da un trinket (luz, imán...), o 0 si no lo llevas
  extra(cosa) { return (this.trinkets || []).reduce((n, tk) => Math.max(n, tk[cosa] || 0), 0); }

  constructor(character, levelOrNumber, callbacks) {
    this.ch = character;
    this.cb = callbacks;
    this.level = typeof levelOrNumber === 'number' ? generateLevel(levelOrNumber, null, !!(callbacks && callbacks.navidad)) : levelOrNumber;
    this.n = typeof levelOrNumber === 'number' ? levelOrNumber : 0;
    this.time = 0;
    this.paused = false;
    this.finished = false;
    this.rand = rng(this.n * 31 + 7);

    const L = this.level;
    // los trinkets que llevas puestos (Elora): cada uno cambia un poco un parámetro, la luz, los corazones o atrae monedas
    // (con su nivel: callbacks.nivelTrinket(id) dice el nivel de cada uno)
    this.trinkets = ((callbacks && callbacks.trinkets) || []).map((id) => trinketNivel(id, callbacks.nivelTrinket ? callbacks.nivelTrinket(id) : 1)).filter(Boolean);
    this.jumpTime = character.ability === 'carot' ? ABILITIES.carot.jumpTime : PLAYER.jumpTime;
    this.player = {
      x: L.spawn.x, y: L.spawn.y, r: PLAYER.radius, facing: 'up', walk: 0,
      hearts: this.maxH(), anxiety: ANXIETY.start, invuln: 0, jump: 0, jumping: false,
      kx: 0, ky: 0, moving: false, cooldown: 0,
      tongue: null,  // lengua de Gec: {dir, len, max, phase, target}
      tun: 0,        // segundos que le quedan a Tarda hecha una bolita Tun (quieta, invisible e inmortal)
      tunUsos: ABILITIES.tarda.usos,   // las bolitas que le quedan en este pasillo (Elora: 3 por pasillo)
      fly: 0,        // segundos que le quedan a Drake volando (pasa por encima de trastos y nadie le coge)
      supercarrera: 0, // segundos que le quedan a Hoppy corriendo a toda velocidad (sin cansarse)
      nariz: 0,        // segundos que le quedan a Chop con la Nariz brillante (ve más lejos en la oscuridad)
      stamina: STAMINA.start,  // se gasta corriendo y se recupera parando
      agotado: false,          // se quedó a cero: hay que recuperar un poco antes de volver a correr
      sinCorrer: 0,            // segundos desde la última vez que corrió
    };
    // corazones con los que llegas de otro pasillo (si no, todos)
    if (callbacks && callbacks.startHearts != null) this.player.hearts = Math.max(1, Math.min(this.maxH(), callbacks.startHearts));
    this.wave = null;  // onda del mordisco de Draila: {x, y, dir, len, max, golpeados}
    this.freeze = 0; // segundos que quedan de Bloodies parados (habilidad de Oct)
    this.flood = 0;  // segundos que quedan de sala inundada (habilidad de Jely)
    // Nieve en el suelo (Navidad, Elora): una casilla con 1 tiene nieve. No en el Bonus ni en el lobby.
    this.nieve = callbacks && callbacks.nieve && !L.noButton && !L.lobby ? hacerNieve(L, this.rand) : null;
    this.navidad = !!(callbacks && callbacks.navidad);   // en Navidad, los Bloodies con gorrito y el Drake Sangriento de Papá Noel (Elora)
    // en la fiesta del Día del Niño (Elora): los Bloodies con gorro de dormir. (El comentario del pijama ya no sale en
    // un bocadillo al empezar el pasillo: Elora, 9-11-2026, «mejor solo para la tienda». drawBocadillo se queda por si acaso.)
    this.diaNino = !!(callbacks && callbacks.diaNino);
    // y adornos para el árbol del lobby (Elora): de 5 a 10 por pasillo; no en el Bonus ni en el pasillo de Drake
    if (callbacks && callbacks.adornos && !L.noButton && !L.lobby && !L.fuego) this.ponerAdornos(L);
    // una página de diario (Elora; muy rara: main.js decide cuándo toca). No en el Bonus ni en el pasillo de Drake
    if (callbacks && callbacks.diario && !L.noButton && !L.lobby && !L.fuego) this.ponerDiario(L, callbacks.diario);
    this.avisoNieve = false;

    this.enemies = L.enemies.map((e, i) => ({
      x: e.x, y: e.y, r: ENEMY.radius, dir: DIRS[Math.floor(this.rand() * 4)], turn: 1 + this.rand() * 2,
      chasing: false, lostFor: 0, stuck: 0, recoil: 0, phase: this.rand() * 10, facing: 'down', walk: 0,
      pintado: 0,  // segundos que le queda la pintura fosforita de Caty
      lastSeen: null, trail: [], trailDist: 0,
      look: BLOODY_LOOKS[(i + Math.floor(this.rand() * BLOODY_LOOKS.length)) % BLOODY_LOOKS.length],
    }));
    // Los Bloodies especiales de Elora: en 1 de cada 10 pasillos, nunca en los 5 primeros (src/especiales.js)
    this.especial = decidirEspecial(this.n, L);
    if (this.especial) {
      // sale donde salía uno de los Bloodies, el más lejos de ti
      const lejos = [...L.enemies].sort((a, b) => dist(b.x, b.y, this.player.x, this.player.y) - dist(a.x, a.y, this.player.x, this.player.y))[0];
      const tipo = this.especial;
      this.enemies.push({
        x: lejos.x, y: lejos.y, r: ENEMY.radius, dir: DIRS[Math.floor(this.rand() * 4)], turn: 1, chasing: false, lostFor: 0, stuck: 0,
        recoil: 0, phase: 0, facing: 'down', walk: 0, pintado: 0, lastSeen: null, trail: [], trailDist: 0,
        look: characterById(tipo === 'gecdraila' ? 'gek' : tipo === 'caty' ? 'katy' : tipo === 'dogy' ? 'perrita' : tipo), especial: tipo,
        modo: 'gec', cambio: enteroEntre(BE.cambio),
      });
      if (tipo === 'caty') this.bocas = hacerBocas(L, this.player, T, TILE);
      if (tipo === 'oct') this.proximaPecera = entre(BE.minijuego);
      if (tipo === 'hoppy') this.girasoles = hacerGirasoles(L, this.player, T, TILE);
      // en el pasillo de la Bloodie Dogy, su lirio tirado en el suelo y pisado (Elora)
      if (tipo === 'dogy') {
        const suelo = this.sueloLibre(L, 6);
        if (suelo.length) { const [tx, ty] = suelo[Math.floor(this.rand() * suelo.length)]; this.lirioPisado = { x: (tx + 0.5) * TILE, y: (ty + 0.5) * TILE, giro: this.rand() * Math.PI * 2 }; }
      }
      if (soloEspecial()) this.enemies = this.enemies.filter((e) => e.especial);   // ?solo=1: solo el Bloodie especial (Elora)
    }
    // El pasillo de Drake (Elora): el fuego del Drake Sangriento, las T y Tarda explicándolo
    this.fuego = L.fuego ? { fase: 'espera', t: 0 } : null;
    // La sombra del científico (Elora): sale en cualquier pasillo normal con un 60% de probabilidad.
    // Solo con la Súper actualización Cat Games (callbacks.decoraciones)
    this.sombra = !L.noButton && !L.lobby && !L.fuego && callbacks && callbacks.decoraciones
      ? crearSombra(L, this.rand, L.spawn.x, L.spawn.y) : null;
    this.enT = false;   // estás encima de una T (para no rebotar de una hoja a otra)
    const n = (L.markers.N || [])[0];
    this.npc = n ? { x: n.x, y: n.y, look: { ...characterById('tarda'), ...TARDA_GRIS } } : null;
    // botones pulsados (en el pasillo de Drake hay 5 y hay que pulsarlos todos)
    this.botonesPulsados = 0;
    this.tapes = 0;
    this.coins = 0;
    // En el Bonus no hay botón: las puertas ya están abiertas.
    this.buttonPressed = !!this.level.noButton;
    this.doorClosed = false;
    this.messages = []; // {text, ttl}
    this.flash = 0;
    this.decoraciones = !!(callbacks && callbacks.decoraciones);   // la Súper actualización Cat Games (Elora)
    this.chispitas = !!(callbacks && callbacks.chispitas);   // solo con el código de Elora, hasta que se abra
    this.efectos = [];   // las chispitas y los números que salen al coger algo (idea del padre de Elora)
    this.destello = 0;   // destello blanco de la pantalla al coger algo súper raro
    this.nextRush = 0;   // cuándo toca la siguiente tanda de monedas
    this.cam = { x: 0, y: 0 };
    if (this.n > 0) {
      const name = L.name ? (L.name[getLang()] || L.name.es) : null;
      this.say(name ? t('msg.levelStartNamed', { n: this.n, name }) : t('msg.levelStart', { n: this.n }), 3);
      if (L.noButton) this.say(t('msg.bonus'), 6);
      if (L.fuego) this.say(t('msg.drakeLevel'), 8);
      if (this.especial) this.say(t('esp.msg.' + this.especial), 5);   // aviso del Bloodie especial (Clad) [PROVISIONAL]
    }

    // La oscuridad es un degradado suave: se calcula a media resolución (4 veces menos trabajo)
    // y se estira al pintarla, sin que se note.
    // En el Bonus la luz es enorme y suave: basta con un cuarto de resolución, y así no va con lag (Elora).
    const res = L.noButton ? 0.25 : 0.5;
    this.dark = document.createElement('canvas');
    this.dark.width = VIEW_W * res; this.dark.height = VIEW_H * res;
    this.dark.getContext('2d').setTransform(res, 0, 0, res, 0, 0);
    // modo móvil (Ajustes): la cámara se acerca y se ve todo más grande
    this.zoom = zoomJuego();
    this.updateCamera();
  }

  say(text, ttl = 3) { this.messages.push({ text, ttl }); if (this.messages.length > 3) this.messages.shift(); }

  // Movimiento del jugador (también lo usa el lobby).
  updatePlayer(dt, input) {
    const L = this.level, p = this.player;
    const ax = input.axis();
    let vx = ax.x, vy = ax.y;
    const len = Math.hypot(vx, vy);
    if (len > 0) { vx /= len; vy /= len; }
    // correr gasta estamina; si se acaba, se anda hasta recuperar un poco
    const quiereCorrer = input.isDown('run') && len > 0;
    const turbo = p.supercarrera > 0;   // Supercarrera de Hoppy: corre sola, sin gastar estamina
    const corriendo = turbo ? len > 0 : quiereCorrer && (this.sinCansancio || (p.agotado ? p.stamina >= STAMINA.minToRun : p.stamina > 0));
    if (turbo || (this.sinCansancio && corriendo)) {   // (en el lobby se corre sin cansarse: Elora)
      p.agotado = false;
    } else if (corriendo) {
      p.agotado = false;
      p.sinCorrer = 0;
      p.stamina -= STAMINA.runCost * dt * this.mul('resistencia');
      if (p.stamina <= 0) { p.stamina = 0; p.agotado = true; this.say(t('msg.tired'), 1.5); }
    } else {
      p.sinCorrer += dt;
      if (p.sinCorrer >= STAMINA.regenDelay) p.stamina = Math.min(STAMINA.max, p.stamina + STAMINA.regen * dt);
    }
    let speed = (corriendo ? PLAYER.run : PLAYER.walk) * this.mul('velocidad');
    if (p.tun > 0) speed = 0;   // hecha una bolita Tun, Tarda no se mueve (Elora)
    if (turbo) speed = PLAYER.run * ABILITIES.hoppy.speed * this.mul('velocidad');   // Supercarrera de Hoppy
    if (this.flood > 0) speed *= ABILITIES.jely.playerFast;   // Jely nada más rápido en el agua
    // en la nieve se va más despacio (Elora), salvo volando o en el aire
    if (p.fly <= 0 && !p.jumping && this.enNieve(p.x, p.y)) {
      speed *= NIEVE.lento;
      if (!this.avisoNieve) { this.avisoNieve = true; this.say(t('msg.nieve'), 3); }
    }
    p.moving = len > 0 && p.tun <= 0;
    p.corriendo = corriendo && p.tun <= 0;   // (Gec va en monopatín cuando corre)
    if (p.tun <= 0) p.facing = facingOf(ax.x, ax.y, p.facing);
    if (p.moving) { p.walk += dt * (corriendo ? 16 : 11); p.andando = (p.andando || 0) + dt; } else p.andando = 0;

    if (input.wasPressed('jump') && !p.jumping && p.fly <= 0 && p.tun <= 0) { p.jumping = true; p.jump = this.jumpTime; }
    if (p.jumping) {
      p.jump -= dt;
      if (this.ch.ability === 'carot') speed *= ABILITIES.carot.airSpeed;
      // no aterrizar dentro de un trasto
      if (p.jump <= 0 && !collides(L, p.x, p.y, p.r, 'player', false)) p.jumping = false;
    }

    // lengua de Gec (tecla Q)
    if (p.cooldown > 0) p.cooldown -= dt;
    if (this.ch.ability === 'gek' && input.wasPressed('ability') && p.cooldown <= 0 && !p.tongue) this.shootTongue();
    if (this.ch.ability === 'draila' && input.wasPressed('ability') && p.cooldown <= 0) this.bite();
    // Bolita Tun de Tarda (Elora): se hace una bolita; si se vuelve a pulsar, sale antes
    if (this.ch.ability === 'tarda' && input.wasPressed('ability')) {
      if (p.tun > 0) this.salirTun();
      else if (p.tunUsos <= 0) this.say(t('msg.tunNo'), 2);
      else if (p.cooldown <= 0) {
        p.tunUsos--;
        p.tun = ABILITIES.tarda.time;
        p.cooldown = ABILITIES.tarda.cooldown;
        for (const e of this.enemies) { e.chasing = false; e.lastSeen = null; }   // dejan de verla
        this.say(t('msg.tun'), 2);
        sfx.capa();
      }
    }
    if (this.ch.ability === 'katy' && input.wasPressed('ability') && p.cooldown <= 0) this.paint();
    if (this.ch.ability === 'hoppy' && input.wasPressed('ability') && p.cooldown <= 0 && p.supercarrera <= 0) {
      p.supercarrera = ABILITIES.hoppy.time;
      p.cooldown = ABILITIES.hoppy.cooldown;
      this.say(t('msg.supercarrera'), 2);
      sfx.supercarrera();
    }
    if (p.supercarrera > 0) p.supercarrera -= dt;
    if (p.nariz > 0) p.nariz = Math.max(0, p.nariz - dt);
    if (this.ch.ability === 'drake' && input.wasPressed('ability') && p.cooldown <= 0 && p.fly <= 0) {
      p.fly = ABILITIES.drake.time;
      p.cooldown = ABILITIES.drake.cooldown;
      p.jumping = false;
      this.say(t('msg.fly'), 2);
      sfx.fly();
    }
    if (p.fly > 0) {
      p.fly -= dt;
      // no aterrizar encima de un trasto: sigue volando hasta estar sobre el suelo
      // (0,35 s es lo que tarda en bajar; así baja siempre ya fuera del trasto)
      if (p.fly < 0.35 && collides(L, p.x, p.y, p.r, 'player', false)) p.fly = 0.35;
    }
    if (p.tun > 0) { p.tun -= dt; if (p.tun <= 0) this.salirTun(); }
    if (p.tongue) {
      const tg = p.tongue;
      if (tg.phase === 'out') {
        tg.len = Math.min(tg.max, tg.len + dt * 900);
        if (tg.len >= tg.max) {
          if (tg.target) { tg.phase = 'dash'; p.jumping = true; p.jump = 0.05; sfx.dash(); }
          else tg.phase = 'in';
        }
      } else if (tg.phase === 'dash') {
        const dx = tg.target.x - p.x, dy = tg.target.y - p.y, l = Math.hypot(dx, dy);
        const step = ABILITIES.gek.dashSpeed * dt;
        if (l <= step + 1) { p.x = tg.target.x; p.y = tg.target.y; p.tongue = null; p.jump = 0.05; }
        else {
          const hit = move(L, p, dx / l * step, dy / l * step, 'player', true);
          tg.len = Math.max(0, l - step);
          if (hit) { p.tongue = null; p.jump = 0.05; }
        }
        p.walk += dt * 30;
        return; // durante el tirón no se controla al personaje
      } else {
        tg.len -= dt * 1200;
        if (tg.len <= 0) p.tongue = null;
      }
    }

    // empujón tras un golpe
    const kdx = p.kx * dt, kdy = p.ky * dt;
    p.kx *= Math.max(0, 1 - dt * 8); p.ky *= Math.max(0, 1 - dt * 8);

    move(L, p, vx * speed * dt + kdx, vy * speed * dt + kdy, p.fly > 0 ? 'flyer' : 'player', p.jumping);
    if (p.invuln > 0) p.invuln -= dt;
  }

  // Gec lanza la lengua hacia donde mira. Si toca algo sólido antes de 7 casillas, se engancha ahí.
  // Tarda sale de la bolita Tun: se despierta tranquila y se le baja la ansiedad (Elora)
  salirTun() {
    const p = this.player;
    p.tun = 0;
    p.anxiety = Math.max(0, p.anxiety - ABILITIES.tarda.calma);
    this.say(t('msg.tunFin'), 2);
  }

  shootTongue() {
    const L = this.level, p = this.player;
    const [dx, dy] = FACING_VEC[p.facing];
    const maxLen = ABILITIES.gek.rangeTiles * TILE;
    let target = null, len = maxLen;
    for (let d = 8; d <= maxLen; d += 8) {
      const x = p.x + dx * d, y = p.y + dy * d;
      const tile = tileAt(L, Math.floor(x / TILE), Math.floor(y / TILE));
      if (solidFor(tile, 'player', false)) {
        len = d;
        // se queda justo antes del sitio donde se enganchó
        const back = Math.max(p.r + 6, d - TILE * 0.75);
        target = { x: p.x + dx * back, y: p.y + dy * back };
        break;
      }
    }
    if (target && dist(target.x, target.y, p.x, p.y) < TILE * 0.5) target = null; // ya estás pegado a ello
    p.tongue = { dir: [dx, dy], len: 0, max: len, phase: 'out', target };
    p.cooldown = ABILITIES.gek.cooldown;
    sfx.tongue();
  }

  // Draila muerde y lanza una onda que empuja a los Bloodies.
  bite() {
    const p = this.player;
    const [dx, dy] = FACING_VEC[p.facing];
    this.wave = { x: p.x, y: p.y - 6, dir: [dx, dy], len: 0, max: ABILITIES.draila.rangeTiles * TILE, golpeados: new Set() };
    p.cooldown = ABILITIES.draila.cooldown;
    this.say(t('msg.bite'), 1.5);
    sfx.bite();
  }

  updateWave(dt) {
    const w = this.wave, L = this.level;
    w.len += ABILITIES.draila.speed * dt;
    const cx = w.x + w.dir[0] * w.len, cy = w.y + w.dir[1] * w.len;
    // la onda se para si choca con una pared
    if (blocksSight(tileAt(L, Math.floor(cx / TILE), Math.floor(cy / TILE))) || w.len >= w.max) { this.wave = null; return; }
    // empuja a los Bloodies que toca
    for (let i = 0; i < this.enemies.length; i++) {
      const e = this.enemies[i];
      if (w.golpeados.has(i)) continue;
      if (dist(e.x, e.y, cx, cy) > e.r + TILE * 0.6) continue;
      w.golpeados.add(i);
      e.kx = w.dir[0] * ABILITIES.draila.push;
      e.ky = w.dir[1] * ABILITIES.draila.push;
      e.recoil = ABILITIES.draila.stun;   // se aparta y deja de perseguir un rato
      e.chasing = false;
      e.lastSeen = null;
      sfx.hurt();
    }
  }

  // Caty pinta a TODOS los Bloodies del mapa de un color fosforito, cada vez uno distinto (Elora):
  // durante unos segundos se ven en la oscuridad y, si están fuera de la pantalla, sale una flecha
  // señalándolos.
  paint() {
    const p = this.player;
    p.cooldown = ABILITIES.katy.cooldown;
    if (this.enemies.length === 0) { this.say(t('msg.paintNone'), 2); return; }
    const otros = PINTURAS_FOSFORITO.filter((c) => c !== this.pintura);   // nunca el mismo que la vez anterior
    this.pintura = otros[Math.floor(Math.random() * otros.length)];
    for (const e of this.enemies) e.pintado = ABILITIES.katy.time;
    this.say(t('msg.paint', { color: t('paint.color.' + this.pintura.id) }), 2);
    sfx.paint();
  }

  update(dt, input) {
    if (this.paused || this.finished) return;
    this.time += dt;
    const L = this.level, p = this.player;

    if (input.wasPressed('pause')) { this.cb.onPause(); return; }

    // --- puerta de entrada se cierra ---
    if (!this.doorClosed && !L.noButton && this.time > DOOR_CLOSE_DELAY) {
      this.doorClosed = true; this.doorClosedAt = this.time;
      this.say(t('msg.doorClosed'));
      sfx.door();
    }

    // --- el minijuego de la pecera del Bloodie Oct (Elora): mientras dura, no te puedes mover ---
    if (this.especial === 'oct') {
      if (this.pecera) {
        if (updatePecera(this.pecera, dt, input.axis())) { this.pecera = null; this.proximaPecera = entre(BE.minijuego); this.say(t('esp.pecera.bien'), 2); sfx.stamina();
          if (this.cb.onAlguitas) { this.cb.onAlguitas(5); this.say(t('msg.alguitas'), 3); }   // 5 alguitas digitales para Crowel (Elora)
        }
        else if (this.pecera.t > BE.octTarda) this.pillaOct();   // aunque se atasque, al final te encuentra
      } else if (!L.noButton) {
        this.proximaPecera -= dt;
        if (this.proximaPecera <= 0) { this.pecera = nuevaPecera(); sfx.tapeIn(); }
      }
    }
    if (this.pecera || this.cogida) input = QUIETO;   // y mientras media Caty te tiene cogida, tampoco

    // --- habilidades con la tecla Q ---
    if (this.freeze > 0) this.freeze -= dt;
    if (this.wave) this.updateWave(dt);
    if (this.ch.ability === 'oct' && input.wasPressed('ability') && p.cooldown <= 0) {
      this.freeze = ABILITIES.oct.freezeTime;
      p.cooldown = ABILITIES.oct.cooldown;
      this.say(t('msg.freeze'), 2);
      sfx.freeze();
    }
    if (this.flood > 0) this.flood -= dt;
    if (this.ch.ability === 'jely' && input.wasPressed('ability') && p.cooldown <= 0 && this.flood <= 0) {
      this.flood = ABILITIES.jely.time;
      p.cooldown = ABILITIES.jely.cooldown;
      this.say(t('msg.flood'), 2);
      sfx.flood();
    }

    this.updatePlayer(dt, input);

    // --- las bocas de la Bloodie Caty (Elora): la del gato te coge si pasas por delante y te quita 2 corazones ---
    if (this.bocas) for (const b of this.bocas) {
      if (!b.gato) continue;
      if (b.muerde > 0) b.muerde -= dt;
      if (b.coge != null) {   // media Caty ha salido de la boca y te tiene cogida con los brazos (Elora)
        b.coge += dt; b.muerde = 0.2;
        p.x += (b.x - p.x) * Math.min(1, dt * 5); p.y += (b.y + 14 - p.y) * Math.min(1, dt * 5);   // te acerca a ella
        if (!b.hecho && b.coge >= BE.cogeDano) {
          b.hecho = true;
          p.hearts -= BE.bocaDano; p.invuln = PLAYER.invuln; p.anxiety += ANXIETY.hit * 2 * this.mul('cordura');
          this.flash = 0.7; this.say(t('esp.boca'), 2.5); sfx.hurt();
          // se le cae una garra (y con suerte, dos): para Crowel (Elora)
          // las garras (Elora): un 50 % de que se le caiga 1, un 30 % de que se le caigan 3 y un 20 % de ninguna; y siempre
          // se te pegan 3 pelos suyos (alguna vez, 5)
          if (this.cb.onGarras) {
            const r = Math.random(), n = r < 0.5 ? 1 : r < 0.8 ? 3 : 0, pc = Math.random() < 0.2 ? 5 : 3;
            this.cb.onGarras(n, pc);
            if (n) this.say(t(n > 1 ? 'msg.garras2' : 'msg.garra'), 3);
            this.say(t('msg.pelosCaty', { n: pc }), 3);
          }
        }
        if (b.coge >= BE.cogeDura) { b.coge = null; b.baja = 0.5; b.espera = BE.bocaEspera; this.cogida = null; p.invuln = PLAYER.invuln; }
        continue;
      }
      if (b.aparece > 0) b.aparece -= dt;
      if (b.baja > 0) { b.baja -= dt; if (b.baja <= 0) moverBoca(b, p.x, p.y); }   // y aparece en otro sitio (Elora)
      if (b.espera > 0) { b.espera -= dt; continue; }
      if (dist(b.x, b.y, p.x, p.y) < BE.bocaRadio + p.r * 0.5 && p.tun <= 0 && p.fly <= 0 && !p.seguro && !this.cogida) {
        b.coge = 0; b.hecho = false; b.baja = 0; this.cogida = b; p.invuln = PLAYER.invuln;
        sfx.bite();
      }
    }

    // --- los girasoles con ojo de Hoppy Bloody (Elora): si pisas uno, sale del suelo un girasol con forma de garra que
    // te coge y te quita 1 corazón (saltando por encima no pasa nada) ---
    if (this.girasoles) for (const g of this.girasoles) {
      if (g.grita > 0) g.grita -= dt;
      if (g.garra != null) { g.garra += dt; if (g.garra > 1) g.garra = null; }
      if (g.espera > 0) { g.espera -= dt; continue; }
      if (dist(g.x, g.y, p.x, p.y) < BE.girasolPisa && !p.jumping && p.tun <= 0 && p.fly <= 0 && !p.seguro) {
        g.grita = 1; g.espera = BE.girasolEspera; g.garra = 0; g.gx = p.x; g.gy = p.y;
        if (p.invuln <= 0) { p.hearts -= BE.girasolDano; p.invuln = PLAYER.invuln; p.anxiety += ANXIETY.hit * this.mul('cordura'); this.flash = 0.6; }
        this.say(t('esp.girasol'), 2.5); sfx.girasol(); sfx.bite();
      }
    }

    // --- lluvia de monedas del Bonus: salen varias a la vez, duran unos segundos y se van ---
    if (L.coinRush) this.updateCoinRush(dt);

    // --- el Imán (trinket): las monedas cercanas vienen hacia ti ---
    const iman = this.extra('iman') * TILE;
    if (iman > 0) for (const it of L.items) {
      if (it.taken || it.type !== 'coin') continue;
      const d = dist(it.x, it.y, p.x, p.y);
      if (d > iman || d < 1) continue;
      const paso = Math.min(d, 280 * dt);
      it.x += (p.x - it.x) / d * paso; it.y += (p.y - it.y) / d * paso;
    }

    // --- objetos ---
    for (const it of L.items) {
      if (it.taken || dist(it.x, it.y, p.x, p.y) > p.r + 10) continue;
      it.taken = true;
      this.celebrar(it);
      if (it.type === 'tape') { this.tapes++; p.anxiety += ANXIETY.tape; this.say(t('msg.tape'), 1.5); sfx.tape(); this.cb.onTape(); }
      else if (it.type === 'food') { p.anxiety += ANXIETY.food; this.say(t('msg.food'), 1.5); sfx.food(); }
      else if (it.type === 'heart') { p.hearts = Math.min(this.maxH(), p.hearts + 1); this.say(t('msg.heart'), 1.5); sfx.heart(); }
      else if (it.type === 'coin') { const v = coinValue(it.kind); this.coins += v; this.cb.onCoin(v); sfx.coin(); }
      else if (it.type === 'stamina') {
        p.stamina = Math.min(STAMINA.max, p.stamina + STAMINA.ball);
        p.agotado = false;
        this.say(t('msg.stamina'), 1.5); sfx.stamina();
      }
      else if (it.type === 'adorno') {
        this.say(t('msg.adorno', { name: t('adorno.' + it.adorno) }), 2); sfx.coin();
        if (this.cb.onAdorno) this.cb.onAdorno(it.adorno);
      }
      else if (it.type === 'diario') {
        this.say(t('msg.diario'), 3); sfx.tape();
        if (this.cb.onDiario) this.cb.onDiario(it.diario);
      }
      // Nariz brillante de Chop (Elora): cada objeto que coges (menos las monedas) le da 5 s más de luz
      if (this.ch.ability === 'chop' && it.type !== 'coin') {
        if (p.nariz <= 0) this.say(t('msg.nariz'), 1.5);
        p.nariz += ABILITIES.chop.segundos;
      }
    }

    // --- botón ---
    if (L.buttons && L.buttons.length) {
      // el botón sin pulsar que tienes al lado
      const cerca = this.buttonPressed ? null : L.buttons.find((b) => tileAt(L, b.tx, b.ty) === T.BUTTON
        && dist((b.tx + 0.5) * TILE, (b.ty + 0.5) * TILE, p.x, p.y) < TILE * 1.4);
      this.nearButton = !!cerca;
      if (cerca && input.wasPressed('interact')) {
        setTile(L, cerca.tx, cerca.ty, T.BUTTON_PRESSED);
        this.botonesPulsados++;
        p.anxiety += ANXIETY.button;
        sfx.button();
        if (this.botonesPulsados >= L.buttons.length) {
          this.buttonPressed = true;
          for (const e of L.exits) setTile(L, e.tx, e.ty, T.EXIT_OPEN);
          this.say(t('msg.buttonPressed'), 3.5);
          this.say(t('msg.exitHint'), 3.5);
        } else {
          this.say(t('msg.buttonsLeft', { n: this.botonesPulsados, total: L.buttons.length }), 3.5);
        }
      }
    }

    // --- pasillo de Drake: zona segura, huecos, las T, Tarda y el fuego (Elora) ---
    if (L.seguro) {
      const i = Math.floor(p.y / TILE) * L.w + Math.floor(p.x / TILE);
      p.seguro = !!L.seguro[i];     // zona verde: no te quitan vida pase lo que pase, ni la ansiedad
      p.enHueco = !!L.refugio[i];   // hueco con naranja: el fuego no te hace nada
      if (p.seguro) p.anxiety -= ANXIETY.calm * dt;
    }
    this.updateTeleport(p);
    if (this.npc) {
      this.nearNpc = !this.nearButton && dist(this.npc.x, this.npc.y, p.x, p.y) < TILE * 1.8;
      if (this.nearNpc && input.wasPressed('interact') && this.cb.onDialogue) {
        this.cb.onDialogue([1, 2, 3, 4, 5].map((k) => t('drake.tarda.' + k)));
      }
    }
    if (this.fuego) this.updateFuego(dt, p);
    if (this.sombra) updateSombra(this.sombra, p, L, dt, this.cam.x, this.cam.y);

    // --- salida ---
    if (this.buttonPressed && tileAt(L, Math.floor(p.x / TILE), Math.floor(p.y / TILE)) === T.EXIT_OPEN) {
      this.finished = true;
      sfx.levelUp();
      this.cb.onComplete({ tapes: this.tapes, coins: this.coins });
      return;
    }

    // --- Bloodies ---
    let nearest = Infinity;
    const frozen = this.freeze > 0;
    for (const e of this.enemies) {
      const d = dist(e.x, e.y, p.x, p.y);
      nearest = Math.min(nearest, d);
      for (const tr of e.trail) tr.age += dt;
      if (e.pintado > 0) e.pintado -= dt;
      // empujón de la onda de Draila
      if (e.kx || e.ky) {
        move(L, e, e.kx * dt, e.ky * dt, 'enemy');
        e.kx *= Math.max(0, 1 - dt * 6); e.ky *= Math.max(0, 1 - dt * 6);
        if (Math.hypot(e.kx, e.ky) < 5) { e.kx = 0; e.ky = 0; }
      }
      if (frozen) continue; // parados por Oct: no se mueven ni hacen daño
      let edt = this.flood > 0 ? dt * ABILITIES.jely.enemySlow : dt;   // en el agua de Jely van más lentos
      if (this.enNieve(e.x, e.y)) edt *= NIEVE.lento;   // y en la nieve también (Elora)
      // Gec y Draila se turnan cada 5 a 10 s (Elora): con Gec, más rápido; con Draila, más lento pero ve más lejos
      let ve = 1;
      if (e.especial === 'gecdraila') {
        e.cambio -= dt;
        if (e.cambio <= 0) { e.modo = e.modo === 'gec' ? 'draila' : 'gec'; e.cambio = enteroEntre(BE.cambio); }
        edt *= e.modo === 'gec' ? BE.gecRapido : BE.drailaLento;
        if (e.modo === 'draila') ve = BE.drailaVe;
      }
      const quien = e.especial === 'tarda' ? 'trepa' : 'enemy';   // la Bloodie Tarda escala los trastos (Elora)
      // con el minijuego de la pecera, Oct sabe dónde estás (estás quieta) y va a por ti
      if (e.especial === 'oct' && this.pecera) { e.chasing = true; e.lostFor = 0; e.lastSeen = { x: p.x, y: p.y }; e.stuck = 0; }

      // Solo te ven si no hay pared ni trasto alto en medio.
      let sees = p.tun <= 0 && e.recoil <= 0 && d < ENEMY.sightTiles * ve * TILE * this.mul('sigilo') && canSee(L, e.x, e.y, p.x, p.y);
      // Amuleto de la suerte (trinket de Elora): cuando un Bloodie te va a ver, un 30 % de las veces no te ve
      if (e.suerte > 0) { e.suerte -= dt; sees = false; }
      else if (sees && !e.chasing && this.extra('suerte') > 0 && Math.random() < this.extra('suerte')) {
        e.suerte = this.extra('suerteDura'); sees = false; this.say(t('msg.suerte'), 1.5);
        if (this.cb.onUsoTrinket) this.cb.onUsoTrinket('amuleto');   // la barrita del Amuleto sube cuando hace su efecto (Elora)
      }
      if (sees) { e.chasing = true; e.lostFor = 0; e.lastSeen = { x: p.x, y: p.y }; }
      else if (e.chasing) {
        e.lostFor += dt;
        if (d > ENEMY.loseTiles * TILE || e.lostFor > ENEMY.giveUpTime) { e.chasing = false; e.lastSeen = null; }
      }
      // las Bloodies Carot y Dogy (Elora): si huyes, se paran y te aplastan con la cola
      const parado = (e.especial === 'carot' || e.especial === 'dogy') && this.colaBloodie(e, p, d, sees, edt);

      const ox = e.x, oy = e.y;
      if (parado) {
        // quieta, con la cola levantada
      } else if (e.recoil > 0) {
        // acaba de tocarte: se aparta un momento
        e.recoil -= dt;
        const dx = e.x - p.x, dy = e.y - p.y, l = Math.hypot(dx, dy) || 1;
        move(L, e, dx / l * ENEMY.walk * edt, dy / l * ENEMY.walk * edt, quien);
      } else if (e.chasing && e.stuck < 0.6) {
        // va hacia donde te vio por última vez (si te escondes, va allí y luego se rinde)
        const tgt = e.lastSeen || p;
        const dx = tgt.x - e.x, dy = tgt.y - e.y, l = Math.hypot(dx, dy) || 1;
        if (l > 4) move(L, e, dx / l * ENEMY.chase * edt, dy / l * ENEMY.chase * edt, quien);
      } else {
        // paseo por los pasillos
        e.turn -= dt;
        const hit = move(L, e, e.dir[0] * ENEMY.walk * edt, e.dir[1] * ENEMY.walk * edt, quien);
        if (hit || e.turn <= 0) this.pickDirection(e);
        if (e.stuck >= 0.6) { e.stuck = e.stuck > 1.4 ? 0 : e.stuck + dt; }
      }
      const mdx = e.x - ox, mdy = e.y - oy;
      const moved = Math.hypot(mdx, mdy);
      if (moved > 0.2) { e.facing = facingOf(mdx, mdy, e.facing); e.walk += dt * (e.chasing ? 20 : 8); }
      if (e.chasing) e.stuck = moved < 0.5 ? e.stuck + dt : 0;
      // la Bloodie Tarda sube encima de los trastos naranjas (Elora: que se note que trepa y no es un fallo)
      if (e.especial === 'tarda') {
        const ttx = Math.floor(e.x / TILE), tty = Math.floor((e.y + 4) / TILE);
        const encima = tileAt(L, ttx, tty) === T.OBSTACLE;
        if (encima && e.trasto !== ttx + ',' + tty) {
          // al subirse a un trasto nuevo: le deja arañazos rojos y suenan las garras si estás cerca (Elora)
          e.trasto = ttx + ',' + tty;
          if (!this.zarpazos) this.zarpazos = [];
          if (!this.zarpazos.some((z) => z.x === ttx * TILE && z.y === tty * TILE)) {
            this.zarpazos.push({ x: ttx * TILE, y: tty * TILE, s: this.rand() });
            if (this.zarpazos.length > 80) this.zarpazos.shift();
          }
          if (d < TILE * 9) sfx.garras();
        } else if (!encima) e.trasto = null;
        const s0 = e.sube || 0;
        e.sube = encima ? Math.min(1, s0 + dt * 4) : Math.max(0, s0 - dt * 4);
      }

      // rastro de sangre: una gota por casilla recorrida, se guardan las últimas 7
      e.trailDist += moved;
      if (e.trailDist >= TILE) {
        e.trailDist = 0;
        e.trail.push({ x: e.x + (this.rand() - 0.5) * 3, y: e.y + 6 + (this.rand() - 0.5) * 3, r: 3 + this.rand() * 4, age: 0, seed: this.rand() });
        if (e.trail.length > ENEMY.trail) e.trail.shift();
      }

      // te toca (Carot pasa por encima si está saltando)
      const overJump = this.ch.ability === 'carot' && p.jumping;
      const inmortal = p.tun > 0 || p.fly > 0;   // Tarda hecha una bolita Tun o Drake volando
      if (e.especial === 'oct' && this.pecera && d < e.r + p.r) { this.pillaOct(); continue; }
      if (d < e.r + p.r && p.invuln <= 0 && e.recoil <= 0 && !overJump && !inmortal && !p.seguro) {
        p.hearts -= 1;
        p.invuln = PLAYER.invuln;
        p.anxiety += ANXIETY.hit * this.mul('cordura');
        e.recoil = ENEMY.recoil;
        e.chasing = false;
        this.flash = 0.5;
        sfx.hurt();
        const dx = p.x - e.x, dy = p.y - e.y, l = Math.hypot(dx, dy) || 1;
        p.kx = dx / l * PLAYER.knockback; p.ky = dy / l * PLAYER.knockback;
      }
    }

    // --- ansiedad (sube con Bloodies cerca, baja cuando estás tranquilo) ---
    const nr = ANXIETY.nearRadiusTiles * TILE;
    if (nearest < nr && !frozen && !p.seguro && p.tun <= 0) p.anxiety += (ANXIETY.nearGain * (1 - nearest / nr) + 2) * dt * this.mul('cordura');
    else p.anxiety -= ANXIETY.calm * dt;
    p.anxiety = Math.max(0, Math.min(ANXIETY.max, p.anxiety));

    // --- mensajes y efectos ---
    for (const m of this.messages) m.ttl -= dt;
    this.messages = this.messages.filter((m) => m.ttl > 0);
    if (this.flash > 0) this.flash -= dt;
    if (this.destello > 0) this.destello -= dt;
    for (const ef of this.efectos) ef.t += dt;
    this.efectos = this.efectos.filter((ef) => ef.t < ef.dura);

    // --- muerte ---
    if (p.hearts <= 0) { this.finished = true; sfx.death(); this.cb.onDeath('hearts'); return; }
    if (p.anxiety >= ANXIETY.max && !p.seguro) { this.finished = true; sfx.death(); this.cb.onDeath('anxiety'); return; }

    this.updateCamera();
  }

  // lo que se ve del mapa (con el modo móvil, menos: la cámara está más cerca)
  get vw() { return VIEW_W / (this.zoom || 1); }
  get vh() { return VIEW_H / (this.zoom || 1); }

  updateCamera() {
    const L = this.level, p = this.player;
    const mw = L.w * TILE, mh = L.h * TILE, VW = this.vw, VH = this.vh;
    this.cam.x = mw <= VW ? (mw - VW) / 2 : Math.max(0, Math.min(mw - VW, p.x - VW / 2));
    this.cam.y = mh <= VH ? (mh - VH) / 2 : Math.max(0, Math.min(mh - VH, p.y - VH / 2));
  }

  // Monedas que aparecen y desaparecen durante los primeros segundos del Bonus.
  // Los adornos del árbol de Navidad (Elora): de 5 a 10 por pasillo, en sitios al azar del suelo, lejos de donde
  // empiezas y sin pisar otros objetos. Cuantos más puntos vale, más raro es (ARBOL.rareza).
  ponerAdornos(L) {
    const [a, b] = ARBOL.porPasillo, n = a + Math.floor(Math.random() * (b - a + 1));
    const suelo = this.sueloLibre(L, 4);
    for (let i = 0; i < n && suelo.length; i++) {
      const [tx, ty] = suelo.splice(Math.floor(Math.random() * suelo.length), 1)[0];
      L.items.push({ type: 'adorno', adorno: sortearAdorno(ARBOL), x: (tx + 0.5) * TILE, y: (ty + 0.5) * TILE, taken: false });
    }
  }
  // La página de diario (Elora): en un sitio al azar del suelo, bastante lejos de donde empiezas
  ponerDiario(L, id) {
    let suelo = this.sueloLibre(L, 12);
    if (!suelo.length) suelo = this.sueloLibre(L, 4);
    if (!suelo.length) return;
    const [tx, ty] = suelo[Math.floor(Math.random() * suelo.length)];
    L.items.push({ type: 'diario', diario: id, x: (tx + 0.5) * TILE, y: (ty + 0.5) * TILE, taken: false });
  }
  // las casillas de suelo libres (sin objetos, fuera de los sitios seguros) a más de `lejos` casillas de donde empiezas
  sueloLibre(L, lejos) {
    const stx = Math.floor(L.spawn.x / TILE), sty = Math.floor(L.spawn.y / TILE);
    const ocupadas = new Set(L.items.map((it) => Math.floor(it.x / TILE) + ',' + Math.floor(it.y / TILE)));
    const suelo = [];
    for (let ty = 0; ty < L.h; ty++) for (let tx = 0; tx < L.w; tx++) {
      if (tileAt(L, tx, ty) !== T.FLOOR || ocupadas.has(tx + ',' + ty)) continue;
      if ((L.seguro && L.seguro[ty * L.w + tx]) || (L.refugio && L.refugio[ty * L.w + tx])) continue;
      if (Math.abs(tx - stx) + Math.abs(ty - sty) <= lejos) continue;
      suelo.push([tx, ty]);
    }
    return suelo;
  }

  // La cola de las Bloodies Carot y Dogy (Elora). Si te ve, estás a su alcance y te alejas (huyes), se para, levanta la
  // cola (en el suelo sale un círculo rojo donde va a caer) y a los colaCarga s aplasta ese sitio. Devuelve true mientras
  // está parada.
  colaBloodie(e, p, d, sees, dt) {
    const huye = e.dAntes != null && d > e.dAntes + 0.05;
    e.dAntes = d;
    e.colaEspera = Math.max(0, (e.colaEspera || 0) - dt);
    if (!e.cola) {
      if (!sees || e.colaEspera > 0 || !huye || d < TILE * 1.2 || d > BE.colaAlcance[e.especial] * TILE) return false;
      e.cola = { t: 0, x: p.x, y: p.y, golpe: false };
      e.facing = facingOf(p.x - e.x, p.y - e.y, e.facing);
    }
    const c = e.cola;
    c.t += dt;
    if (!c.golpe && c.t >= BE.colaCarga) {
      c.golpe = true;
      sfx.bite();
      const libre = p.tun > 0 || p.fly > 0 || p.seguro || (this.ch.ability === 'carot' && p.jumping);
      if (dist(c.x, c.y, p.x, p.y) < BE.colaRadio + p.r && p.invuln <= 0 && !libre) {
        p.hearts -= BE.colaDano;
        p.invuln = PLAYER.invuln;
        p.anxiety += ANXIETY.hit * this.mul('cordura');
        this.flash = 0.6;
        sfx.hurt();
        const dx = p.x - c.x, dy = p.y - c.y, l = Math.hypot(dx, dy) || 1;
        p.kx = dx / l * PLAYER.knockback; p.ky = dy / l * PLAYER.knockback;
        // se te pegan 3 o 4 pelos (Elora: Crowel los quiere)
        if (this.cb.onPelos) { const n = 3 + (Math.random() < 0.5 ? 1 : 0); this.cb.onPelos(n); this.say(t('msg.pelos', { n }), 3); }
      }
    }
    if (c.t >= BE.colaCarga + 0.4) { e.cola = null; e.colaEspera = BE.colaEspera; return false; }
    return true;
  }
  // el círculo rojo donde va a caer la cola, y el golpe en el suelo
  drawGolpesCola(ctx) {
    for (const e of this.enemies) {
      const c = e.cola; if (!c) continue;
      ctx.save();
      if (!c.golpe) {
        const k = c.t / BE.colaCarga;
        ctx.fillStyle = `rgba(212,42,54,${0.12 + 0.25 * k})`;
        ctx.beginPath(); ctx.ellipse(c.x, c.y + 6, BE.colaRadio * k, BE.colaRadio * k * 0.6, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(212,42,54,0.85)'; ctx.lineWidth = 2; ctx.setLineDash([5, 4]);
        ctx.beginPath(); ctx.ellipse(c.x, c.y + 6, BE.colaRadio, BE.colaRadio * 0.6, 0, 0, Math.PI * 2); ctx.stroke();
      } else {
        const k = (c.t - BE.colaCarga) / 0.4;
        ctx.strokeStyle = `rgba(122,11,18,${1 - k})`; ctx.lineWidth = 4 * (1 - k) + 1;
        ctx.beginPath(); ctx.ellipse(c.x, c.y + 6, BE.colaRadio * (1 + k * 0.6), BE.colaRadio * 0.6 * (1 + k * 0.6), 0, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = `rgba(122,11,18,${0.5 * (1 - k)})`;
        ctx.beginPath(); ctx.ellipse(c.x, c.y + 6, BE.colaRadio * 0.8, BE.colaRadio * 0.45, 0, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }
  }

  updateCoinRush(dt) {
    const L = this.level, r = L.coinRush, p = this.player;
    // las que ya estaban: se les acaba el tiempo
    for (const it of L.items) {
      if (it.ttl == null || it.taken) continue;
      it.ttl -= dt;
      if (it.ttl <= 0) it.taken = true;
    }
    if (this.time > r.duration || this.time < this.nextRush) return;
    this.nextRush = this.time + r.every;
    // sitios lejos del jugador y repartidos, para que haya que correr
    const libres = (L.free || []).filter((c) => {
      const d = Math.hypot((c.tx + 0.5) * TILE - p.x, (c.ty + 0.5) * TILE - p.y);
      return d > TILE * 2.5 && tileAt(L, c.tx, c.ty) === T.FLOOR;
    });
    if (!libres.length) return;
    const puestas = [];
    for (let i = 0; i < r.count && libres.length; i++) {
      // se elige una al azar que no esté pegada a las otras de esta tanda
      let mejor = null, mejorD = -1;
      for (let intento = 0; intento < 12; intento++) {
        const c = libres[Math.floor(this.rand() * libres.length)];
        const d = puestas.length ? Math.min(...puestas.map((q) => Math.hypot(q.tx - c.tx, q.ty - c.ty))) : 99;
        if (d > mejorD) { mejorD = d; mejor = c; }
        if (d >= 6) break;
      }
      if (!mejor) break;
      puestas.push(mejor);
      L.items.push({ type: 'coin', kind: pickCoinKind(this.rand), x: (mejor.tx + 0.5) * TILE, y: (mejor.ty + 0.5) * TILE, taken: false, ttl: r.life, born: this.time });
    }
    this.say(t('msg.coinRush'), 2);
  }

  // Oct te encuentra mientras estás con el minijuego de la pecera: te quita 2 corazones (Elora)
  pillaOct() {
    const p = this.player;
    this.pecera = null; this.proximaPecera = entre(BE.minijuego);
    p.hearts -= BE.octDano; p.invuln = PLAYER.invuln; p.anxiety += ANXIETY.hit * 2 * this.mul('cordura');
    this.flash = 0.7; this.say(t('esp.pecera.mal'), 2.5); sfx.hurt();
    const oct = this.enemies.find((e) => e.especial === 'oct');
    if (oct) { oct.recoil = ENEMY.recoil; oct.chasing = false; }
    // se le cae un engranaje (con mucha suerte, dos): para Crowel (Elora)
    if (this.cb.onEngranajes) { const n = Math.random() < 0.15 ? 2 : 1; this.cb.onEngranajes(n); this.say(t(n > 1 ? 'msg.engranajes2' : 'msg.engranaje'), 3); }
  }

  pickDirection(e) {
    const L = this.level;
    const open = DIRS.filter(([dx, dy]) => {
      const tx = Math.floor((e.x + dx * TILE * 1.2) / TILE), ty = Math.floor((e.y + dy * TILE * 1.2) / TILE);
      return !solidFor(tileAt(L, tx, ty), e.especial === 'tarda' ? 'trepa' : 'enemy');
    });
    const notBack = open.filter(([dx, dy]) => !(dx === -e.dir[0] && dy === -e.dir[1]));
    const pool = notBack.length ? notBack : (open.length ? open : DIRS);
    e.dir = pool[Math.floor(this.rand() * pool.length)];
    e.turn = 1.2 + this.rand() * 2.5;
  }

  // ------------------------------------------------------------ dibujo
  render(ctx) {
    const p = this.player;
    ctx.fillStyle = '#0b0a0e';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    // con mucho estrés la pantalla tiembla (Elora); el marcador no tiembla
    const estres = Math.max(0, (p.anxiety / ANXIETY.max - STRESS.from) / (1 - STRESS.from));
    const temblor = Math.max(0, (p.anxiety / ANXIETY.max - STRESS.shakeFrom) / (1 - STRESS.shakeFrom)) * STRESS.shakePx;
    const sx = Math.round(Math.sin(this.time * 47) * temblor), sy = Math.round(Math.cos(this.time * 53) * temblor);
    ctx.save();
    ctx.translate(sx, sy);
    ctx.scale(this.zoom, this.zoom);   // modo móvil: todo más grande
    ctx.save();
    ctx.translate(-Math.round(this.cam.x), -Math.round(this.cam.y));
    this.renderWorld(ctx);

    // las bocas que se ríen de la Bloodie Caty (Elora)
    if (this.bocas) for (const b of this.bocas) { drawBoca(ctx, b, this.time); if (b.gato) drawMediaCaty(ctx, b, this.time); }
    // los arañazos de la Bloodie Tarda en los trastos que ha trepado (Elora)
    if (this.zarpazos) drawZarpazos(ctx, this.zarpazos);
    // los girasoles con ojo de Hoppy Bloody
    if (this.girasoles) for (const g of this.girasoles) drawGirasol(ctx, g, this.time, p.x, p.y);
    // el lirio de Dogy, tirado y pisado
    if (this.lirioPisado) drawLirioPisado(ctx, this.lirioPisado);

    // la cola de las Bloodies Carot y Dogy: dónde va a caer
    this.drawGolpesCola(ctx);
    // rastros de sangre de los Bloodies (Elora: una línea ancha, para ver por dónde han pasado y no darte de boca
    // contra ellos). Une las últimas gotas con su sitio de ahora, de un solo trazo
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const e of this.enemies) {
      const pts = [...e.trail, { x: e.x, y: e.y + 6 }];
      if (pts.length < 2) continue;
      ctx.strokeStyle = 'rgba(143,17,25,0.7)'; ctx.lineWidth = 9;
      ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1], b = pts[i];
        if (Math.hypot(b.x - a.x, b.y - a.y) > TILE * 2.5) ctx.moveTo(b.x, b.y);   // un salto (teletransporte, empujón): no se une
        else ctx.lineTo(b.x, b.y);
      }
      ctx.stroke();
    }
    ctx.restore();

    // Bloodies y jugador (ordenados por altura para que se tapen bien)
    const frozen = this.freeze > 0;
    const actors = this.enemies.map((e) => ({ y: e.y, draw: () => (e.especial
      ? drawBloodieEspecial(ctx, e.especial, e.x, e.y, e.facing, frozen ? 0 : e.walk, { chasing: e.chasing && !frozen, frozen, modo: e.modo, sube: e.sube || 0, cola: e.cola ? Math.min(1, e.cola.t / BE.colaCarga) * (e.cola.golpe ? 0 : 1) : 0, mira: e.mira })
      : drawCharacter(ctx, e.look, e.x, e.y, e.facing, frozen ? 0 : e.walk, 0, false, { bloody: true, chasing: e.chasing && !frozen, frozen, pintado: e.pintado > 0 ? this.pintura : null, navidad: this.navidad, dormir: this.diaNino && !this.navidad })) }));
    // Tarda, en el pasillo de Drake (Elora: está ahí para explicarte cómo funciona)
    if (this.npc) actors.push({ y: this.npc.y, draw: () => drawCharacter(ctx, this.npc.look, this.npc.x, this.npc.y - 6, 'down', this.time * 2, 0, false, { alta: true }) });
    if (this.sombra && this.sombra.visible && this.sombra.efecto <= 0) actors.push({ y: this.sombra.y, draw: () => drawSombra(ctx, this.sombra, this.cam.x, this.cam.y, this.time) });
    actors.push({ y: p.y, draw: () => this.drawPlayer(ctx) });
    actors.sort((a, b) => a.y - b.y);
    for (const a of actors) a.draw();
    // el girasol garra de Hoppy Bloody, que sale del suelo y te coge (por encima de ti)
    if (this.girasoles) for (const g of this.girasoles) if (g.garra != null) drawGirasolGarra(ctx, g);
    // los brazos de media Caty, por encima de ti, que te tiene cogida (Elora)
    if (this.bocas) for (const b of this.bocas) if (b.gato) drawBrazosCaty(ctx, b, p.x, p.y);

    ctx.restore();

    // oscuridad (no se dibuja durante el efecto de la sombra: ella pone la suya)
    if (!this.sombra || this.sombra.efecto <= 0) this.renderDarkness(ctx);
    // las chispitas y los números de lo que coges, por encima de la oscuridad
    if (this.efectos.length) {
      ctx.save(); ctx.translate(-Math.round(this.cam.x), -Math.round(this.cam.y));
      this.drawEfectos(ctx);
      ctx.restore();
    }
    // el bocadillo con el comentario del pijama (fiesta del Día del Niño, Elora), por encima de la oscuridad
    if (this.bocadillo && this.time < this.bocadillo.hasta) this.drawBocadillo(ctx, p.x - Math.round(this.cam.x), p.y - Math.round(this.cam.y) - 52, this.bocadillo.texto);
    ctx.restore();

    // estrés: la pantalla se oscurece con los bordes en rojo, latiendo (Elora)
    if (estres > 0) this.renderStress(ctx, estres);

    // flechas de la pintura de Caty hacia los Bloodies que están fuera de la pantalla
    this.renderPaintMarkers(ctx);

    // golpe
    if (this.flash > 0) { ctx.fillStyle = `rgba(190,10,20,${this.flash * 0.7})`; ctx.fillRect(0, 0, VIEW_W, VIEW_H); }
    // destello dorado al coger algo súper raro
    if (this.destello > 0) { ctx.fillStyle = `rgba(255,236,160,${this.destello * 0.9})`; ctx.fillRect(0, 0, VIEW_W, VIEW_H); }
    // hielo de Oct
    if (frozen) { ctx.fillStyle = `rgba(120,200,255,${Math.min(0.18, this.freeze * 0.1)})`; ctx.fillRect(0, 0, VIEW_W, VIEW_H); }
    // agua de Jely
    if (this.flood > 0) this.renderFlood(ctx);
    // el fuego del Drake Sangriento
    if (this.fuego) this.renderFuego(ctx);
    // la sombra del científico: pantalla oscura con dos ojos brillantes
    if (this.sombra) drawEfectoSombra(ctx, this.sombra, this.time);

    this.renderHUD(ctx);
    // el minijuego de la pecera del Bloodie Oct, encima de todo
    if (this.pecera) drawPecera(ctx, this.pecera, VIEW_W, VIEW_H, this.time, { titulo: t('esp.pecera.titulo'), mar: t('esp.pecera.mar'), oct: t('esp.pecera.oct') }, 1 - this.pecera.t / BE.octTarda);
  }

  // Las T del pasillo de Drake: al entrar en el cuadrado de una T pasas a la T de la otra hoja (y se
  // puede volver, Elora). Las T de la mitad izquierda del mapa van con las de la derecha.
  updateTeleport(p) {
    const ts = this.level.markers.T;
    if (!ts || !ts.length) return;
    const tx = Math.floor(p.x / TILE), ty = Math.floor(p.y / TILE);
    const aqui = ts.find((m) => m.tx === tx && m.ty === ty);
    if (!aqui) { this.enT = false; return; }
    if (this.enT) return;
    const mitad = this.level.w / 2;
    const otras = ts.filter((m) => (m.tx < mitad) !== (aqui.tx < mitad));
    if (!otras.length) return;
    const cx = otras.reduce((s, m) => s + m.x, 0) / otras.length, cy = otras.reduce((s, m) => s + m.y, 0) / otras.length;
    p.x = cx; p.y = cy; p.kx = 0; p.ky = 0;
    this.enT = true;
    this.updateCamera(true);
    sfx.button();
    this.say(t('msg.teleport'), 2.5);
  }

  // El fuego del Drake Sangriento (Elora): cada DRAKE.fireEvery segundos sale el aviso "¡EL FUEGO SE
  // ACERCA!" y tienes DRAKE.warn segundos para meterte en un hueco con naranja. Drake sube volando desde
  // abajo, se para arriba del todo (fuera del mapa), escupe fuego y se vuelve a ir.
  updateFuego(dt, p) {
    const f = this.fuego;
    f.t += dt;
    if (f.fase === 'espera' && f.t >= DRAKE.fireEvery) {
      f.fase = 'aviso'; f.t = 0;   // el aviso grande lo pinta renderFuego
      sfx.hurt();
      music.play('fuego');         // música rápida y nerviosa mientras viene Drake (Elora)
    } else if (f.fase === 'aviso' && f.t >= DRAKE.warn) {
      f.fase = 'fuego'; f.t = 0;
      const libre = p.seguro || p.enHueco || p.tun > 0 || p.fly > 0;
      if (libre) this.say(t('msg.fuegoSalvado'), 3);
      else {
        p.hearts = Math.max(0, p.hearts - DRAKE.damage);
        p.anxiety += ANXIETY.hit * this.mul('cordura');
        this.flash = 0.8;
        sfx.hurt();
        this.say(t('msg.fuegoQuema', { n: DRAKE.damage }), 3);
      }
    } else if (f.fase === 'fuego' && f.t >= DRAKE.fireTime) {
      f.fase = 'vuelta'; f.t = 0;
    } else if (f.fase === 'vuelta' && f.t >= DRAKE.flyTime) {
      f.fase = 'espera'; f.t = 0;
      music.play(this.musica || 'pasillo');   // la del pasillo (en Navidad, la de Navidad)
    }
    // Drake está viniendo y aún no te has escondido: te sube un poco la ansiedad (Elora)
    if (f.fase === 'aviso' && !p.seguro && !p.enHueco) p.anxiety += DRAKE.anxiety * dt * this.mul('cordura');
  }

  // Drake (gigante, DRAKE.size veces un Bloody) volando por la pantalla, el aviso y las llamas.
  renderFuego(ctx) {
    const f = this.fuego;
    if (f.fase === 'espera') return;
    const arriba = -40, abajo = VIEW_H + 420;
    let y;
    if (f.fase === 'aviso') y = abajo + (arriba - abajo) * Math.min(1, f.t / DRAKE.flyTime);
    else if (f.fase === 'fuego') y = arriba;
    else y = arriba - (f.t / DRAKE.flyTime) * 500;
    // las llamas, que bajan desde la boca de Drake hasta abajo del todo
    if (f.fase === 'fuego') {
      const k = Math.min(1, f.t / 0.35) * (1 - Math.max(0, (f.t - DRAKE.fireTime + 0.4) / 0.4));
      const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
      g.addColorStop(0, `rgba(255,240,120,${0.85 * k})`); g.addColorStop(0.4, `rgba(255,120,20,${0.7 * k})`); g.addColorStop(1, `rgba(200,20,10,${0.55 * k})`);
      ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
      ctx.fillStyle = `rgba(255,200,60,${0.6 * k})`;
      for (let i = 0; i < 26; i++) {
        const x = (i / 25) * VIEW_W + Math.sin(this.time * 9 + i) * 18;
        const h = VIEW_H * (0.55 + 0.45 * Math.abs(Math.sin(this.time * 6 + i * 1.7)));
        ctx.beginPath(); ctx.moveTo(x - 22, 0); ctx.quadraticCurveTo(x + Math.sin(this.time * 12 + i) * 30, h * 0.6, x, h); ctx.quadraticCurveTo(x + 10, h * 0.5, x + 22, 0); ctx.fill();
      }
    }
    // Drake gigante
    ctx.save(); ctx.translate(VIEW_W / 2, y); ctx.scale(DRAKE.size, DRAKE.size);
    drawCharacter(ctx, DRAKE_SANGRIENTO, 0, 0, f.fase === 'vuelta' ? 'up' : 'down', this.time * 6, 0, false, { navidad: this.navidad });
    ctx.restore();
    // el aviso, grande y parpadeando, con la cuenta atrás
    if (f.fase === 'aviso') {
      const queda = Math.ceil(DRAKE.warn - f.t);
      ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      if (Math.floor(this.time * 3) % 2 === 0) {
        ctx.font = 'bold 44px system-ui, sans-serif'; ctx.lineWidth = 7; ctx.strokeStyle = '#000';
        ctx.strokeText(t('msg.fuegoAviso'), VIEW_W / 2, VIEW_H * 0.3); ctx.fillStyle = '#ff5a1f'; ctx.fillText(t('msg.fuegoAviso'), VIEW_W / 2, VIEW_H * 0.3);
      }
      ctx.font = 'bold 30px system-ui, sans-serif'; ctx.lineWidth = 6; ctx.strokeStyle = '#000';
      const linea = this.player.seguro || this.player.enHueco ? t('msg.fuegoBien') : t('msg.fuegoEscondete', { s: queda });
      ctx.strokeText(linea, VIEW_W / 2, VIEW_H * 0.3 + 48); ctx.fillStyle = this.player.seguro || this.player.enHueco ? '#7dff9a' : '#ffe36b';
      ctx.fillText(linea, VIEW_W / 2, VIEW_H * 0.3 + 48);
      ctx.restore();
    }
  }

  // La sala inundada de Jely: agua azul por encima de todo, con ondas que se mueven y burbujas que suben.
  // Entra y se va poco a poco (medio segundo).
  renderFlood(ctx) {
    const a = Math.min(1, this.flood / 0.5, (ABILITIES.jely.time - this.flood) / 0.5);
    const tt = this.time;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = 'rgba(40,120,200,0.28)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    // ondas claras
    ctx.strokeStyle = 'rgba(170,225,255,0.35)';
    ctx.lineWidth = 2;
    for (let y = 20; y < VIEW_H; y += 46) {
      ctx.beginPath();
      for (let x = 0; x <= VIEW_W; x += 12) {
        const yy = y + Math.sin(x * 0.03 + tt * 2 + y) * 4;
        if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
      }
      ctx.stroke();
    }
    // burbujas (cada una en su propio trazo)
    ctx.strokeStyle = 'rgba(220,245,255,0.6)';
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 24; i++) {
      const sx = ((i * 97.3) % VIEW_W) + Math.sin(tt * 2 + i) * 6;
      const sy = VIEW_H - (((tt * (25 + (i % 5) * 8)) + i * 53) % (VIEW_H + 20));
      const r = 2 + (i % 3);
      ctx.beginPath(); ctx.arc(sx, sy, r, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
  }

  // Viñeta de estrés: oscura hacia fuera y roja en los bordes; late más fuerte cuanto más estrés.
  renderStress(ctx, estres) {
    if (!this.stressGrad) {
      const g = ctx.createRadialGradient(VIEW_W / 2, VIEW_H / 2, VIEW_H * 0.25, VIEW_W / 2, VIEW_H / 2, VIEW_W * 0.62);
      g.addColorStop(0, 'rgba(0,0,0,0)');
      g.addColorStop(0.55, 'rgba(30,0,4,0.35)');
      g.addColorStop(1, 'rgba(170,0,12,0.85)');
      this.stressGrad = g;
    }
    const latido = 0.8 + 0.2 * Math.sin(this.time * (5 + estres * 5));
    ctx.save();
    ctx.globalAlpha = Math.min(1, estres * latido);
    ctx.fillStyle = this.stressGrad;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.restore();
  }

  // Los Bloodies pintados que se salen de la pantalla se marcan con una flecha en el borde:
  // así la pintura funciona como un localizador de todo el mapa, no solo de lo que ves.
  renderPaintMarkers(ctx) {
    const cam = this.cam, m = 22;
    for (const e of this.enemies) {
      if (e.pintado <= 0) continue;
      const sx = (e.x - cam.x) * this.zoom, sy = (e.y - cam.y) * this.zoom;   // en la pantalla (con el modo móvil, más cerca)
      if (sx > m && sx < VIEW_W - m && sy > m && sy < VIEW_H - m) continue;  // ya se ve
      const cx = VIEW_W / 2, cy = VIEW_H / 2;
      const dx = sx - cx, dy = sy - cy;
      const ang = Math.atan2(dy, dx);
      // dónde corta la línea centro→Bloodie con el borde de la pantalla (dejando margen)
      const k = Math.min((VIEW_W / 2 - m) / Math.max(Math.abs(dx), 1e-6), (VIEW_H / 2 - m) / Math.max(Math.abs(dy), 1e-6));
      const px = cx + dx * k, py = cy + dy * k;
      ctx.save();
      ctx.translate(px, py); ctx.rotate(ang);
      ctx.globalAlpha = e.pintado < 0.6 ? e.pintado / 0.6 : 1;   // se apaga al acabarse
      const pin = this.pintura || PINTURAS_FOSFORITO[0];
      ctx.shadowColor = pin.c; ctx.shadowBlur = 12;
      ctx.fillStyle = pin.c;
      ctx.beginPath(); ctx.moveTo(10, 0); ctx.lineTo(-7, -7); ctx.lineTo(-3, 0); ctx.lineTo(-7, 7); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
  }

  drawPlayer(ctx) {
    const p = this.player;
    // lengua de Gec
    if (p.tongue && p.tongue.len > 0) {
      const [dx, dy] = p.tongue.dir;
      ctx.strokeStyle = '#ff6f9c'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(p.x, p.y - 12); ctx.lineTo(p.x + dx * p.tongue.len, p.y - 12 + dy * p.tongue.len); ctx.stroke();
      ctx.fillStyle = '#ff4d85';
      ctx.beginPath(); ctx.arc(p.x + dx * p.tongue.len, p.y - 12 + dy * p.tongue.len, 4, 0, Math.PI * 2); ctx.fill();
    }
    let jumpH = p.jumping && p.jump > 0.06 ? Math.sin((1 - p.jump / this.jumpTime) * Math.PI) * (this.ch.ability === 'carot' ? 34 : 22) : 0;
    // Drake volando: sube, se balancea un poco y baja despacio al final
    if (p.fly > 0) jumpH = (26 + Math.sin(this.time * 5) * 3) * Math.min(1, p.fly / 0.35, (ABILITIES.drake.time - p.fly) / 0.25 + 0.2);
    // los andares que inventó Elora en su Taller de Andares (solo andando por el suelo, sin saltar ni volar)
    const pose = p.moving && !p.jumping && p.fly <= 0 && !p.tongue ? poseAndando(this.ch.id, !!p.corriendo, p.andando || 0) : null;
    drawCharacter(ctx, this.ch, p.x, p.y, p.facing, p.moving || (p.tongue && p.tongue.phase === 'dash') ? p.walk : 0, jumpH,
      p.invuln > 0 && Math.floor(this.time * 12) % 2 === 0, { tun: p.tun > 0, flap: p.fly > 0 ? this.time * 14 : null, skate: !!p.corriendo, lengua: !!p.tongue, pose, nariz: p.nariz > 0 });
    // sin estamina: gotas de sudor de cansancio (Elora)
    if (p.agotado) this.drawSweat(ctx, p.x, p.y - jumpH);
    // Supercarrera de Hoppy: rayas de velocidad detrás
    if (p.supercarrera > 0 && p.moving) this.drawSpeedLines(ctx, p, jumpH);
    // la onda del mordisco de Draila
    if (this.wave) {
      const w = this.wave;
      const cx = w.x + w.dir[0] * w.len, cy = w.y + w.dir[1] * w.len;
      const fuerza = 1 - w.len / w.max;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(Math.atan2(w.dir[1], w.dir[0]));
      ctx.globalAlpha = Math.max(0.2, fuerza);
      for (let i = 0; i < 3; i++) {
        ctx.strokeStyle = i === 0 ? '#ffffff' : '#9fe0ff';
        ctx.lineWidth = 4 - i;
        ctx.beginPath();
        ctx.arc(-i * 7, 0, 16 + i * 3, -1.1, 1.1);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  // Rayas de velocidad detrás del jugador (Supercarrera de Hoppy): salen hacia atrás y se borran.
  drawSpeedLines(ctx, p, jumpH) {
    const d = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[p.facing] || [0, 1];
    const px = -d[1], py = d[0];   // de lado
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineCap = 'round'; ctx.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
      const off = (i - 1.5) * 6, fase = (this.time * 6 + i * 0.37) % 1;
      const x0 = p.x - d[0] * (14 + fase * 10) + px * off, y0 = p.y - 8 - jumpH - d[1] * (14 + fase * 10) + py * off;
      ctx.globalAlpha = 1 - fase;
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 - d[0] * 12, y0 - d[1] * 12); ctx.stroke();
    }
    ctx.restore();
  }

  // Tres gotas de sudor que salen de la cabeza y caen, una detrás de otra.
  drawSweat(ctx, x, y) {
    for (let i = 0; i < 3; i++) {
      const ph = (this.time * 1.6 + i / 3) % 1;
      const side = i === 1 ? 1 : -1;
      const dx = x + side * (11 + ph * 5), dy = y - 24 + ph * 14;
      ctx.globalAlpha = ph < 0.8 ? 1 : (1 - ph) * 5;
      ctx.fillStyle = '#8fd8ff';
      ctx.beginPath();
      ctx.moveTo(dx, dy - 7);
      ctx.quadraticCurveTo(dx + 5, dy, dx, dy + 4.5);
      ctx.quadraticCurveTo(dx - 5, dy, dx, dy - 7);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(dx - 1.2, dy, 1.3, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  // Suelo, paredes, decoración, trastos, puertas, botón y objetos. (También lo usa el lobby.)
  renderWorld(ctx) {
    const L = this.level, cam = this.cam;
    const tx0 = Math.floor(cam.x / TILE), ty0 = Math.floor(cam.y / TILE);
    const tx1 = Math.ceil((cam.x + this.vw) / TILE), ty1 = Math.ceil((cam.y + this.vh) / TILE);

    // Lo que no cambia nunca (suelo, paredes, manchas y trastos) se pinta una sola vez
    // en una imagen guardada y aquí solo se copia el trozo que se ve.
    if (!this.staticLayer) this.staticLayer = this.buildStaticLayer();
    const layer = this.staticLayer;
    const sx = Math.max(0, Math.floor(cam.x)), sy = Math.max(0, Math.floor(cam.y));
    const sw = Math.min(layer.width - sx, Math.ceil(this.vw) + 1), sh = Math.min(layer.height - sy, Math.ceil(this.vh) + 1);
    if (sw > 0 && sh > 0) ctx.drawImage(layer, sx, sy, sw, sh, sx, sy, sw, sh);

    // puertas y botón: cambian durante la partida, se pintan en cada fotograma
    for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) {
      const tile = tileAt(L, tx, ty);
      const x = tx * TILE, y = ty * TILE;
      if (tile === T.DOOR_START) {
        if (L.theme && L.theme.puertasCristal) this.drawPuertaCristal(ctx, x, y);
        else this.drawDoor(ctx, x, y, !this.doorClosed, '#6b4a2b', '#c9a45c');
      } else if (tile === T.EXIT_CLOSED) {
        this.drawDoor(ctx, x, y, false, '#3d4650', '#e0343d');
      } else if (tile === T.EXIT_OPEN) {
        this.drawDoor(ctx, x, y, true, '#3d4650', '#6be07a');
      } else if (tile === T.BUTTON || tile === T.BUTTON_PRESSED) {
        ctx.fillStyle = '#5c6270'; ctx.fillRect(x + 6, y + 6, TILE - 12, TILE - 12);
        ctx.fillStyle = '#3c414c'; ctx.fillRect(x + 6, y + TILE - 12, TILE - 12, 6);
        const on = tile === T.BUTTON_PRESSED;
        ctx.fillStyle = on ? '#4ad35c' : (Math.sin(this.time * 5) > 0 ? '#ff3b47' : '#b7202a');
        ctx.beginPath(); ctx.arc(x + TILE / 2, y + TILE / 2 - 2, on ? 6 : 8, 0, Math.PI * 2); ctx.fill();
      }
    }

    this.renderItems(ctx);
  }

  // La imagen fija del nivel: se hace una vez al empezar a dibujarlo.
  buildStaticLayer() {
    const L = this.level;
    const theme = L.theme || { floor: [72, 78, 92], wall: [34, 30, 42], grout: 'rgba(0,0,0,0.18)' };
    const layer = document.createElement('canvas');
    layer.width = L.w * TILE; layer.height = L.h * TILE;
    const ctx = layer.getContext('2d');

    // suelo y paredes
    for (let ty = 0; ty < L.h; ty++) for (let tx = 0; tx < L.w; tx++) {
      const tile = tileAt(L, tx, ty);
      const x = tx * TILE, y = ty * TILE;
      if (tile === T.WALL) {
        const h = ((tx * 7 + ty * 13) % 5) * 2;
        ctx.fillStyle = `rgb(${theme.wall[0] + h},${theme.wall[1] + h},${theme.wall[2] + h})`;
        ctx.fillRect(x, y, TILE, TILE);
        ctx.fillStyle = 'rgba(255,255,255,0.05)';
        ctx.fillRect(x, y, TILE, 3);
        ctx.fillStyle = 'rgba(0,0,0,0.25)';
        ctx.fillRect(x, y + TILE - 3, TILE, 3);
        if (tileAt(L, tx, ty + 1) !== T.WALL) { ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(x, y + TILE - 6, TILE, 6); }
      } else {
        if (theme.floorColors) {
          // suelo de varios colores, como el del Bonus
          const c = theme.floorColors[(tx * 5 + ty * 3 + ((tx + ty) % 2) * 2) % theme.floorColors.length];
          ctx.fillStyle = `rgb(${c[0]},${c[1]},${c[2]})`;
        } else {
          const v = ((tx * 31 + ty * 17) % 7);
          ctx.fillStyle = `rgb(${theme.floor[0] + v},${theme.floor[1] + v},${theme.floor[2] + v})`;
        }
        ctx.fillRect(x, y, TILE, TILE);
        // pasillo de Drake: la zona segura, verde; los huecos con naranja, un poco naranjas
        if (L.seguro && L.seguro[ty * L.w + tx]) { ctx.fillStyle = 'rgba(60,200,110,0.45)'; ctx.fillRect(x, y, TILE, TILE); }
        else if (L.refugio && L.refugio[ty * L.w + tx]) { ctx.fillStyle = 'rgba(255,150,60,0.18)'; ctx.fillRect(x, y, TILE, TILE); }
        ctx.strokeStyle = theme.grout;
        ctx.lineWidth = 1;
        ctx.strokeRect(x + 0.5, y + 0.5, TILE - 1, TILE - 1);
      }
    }

    // manchas de sangre
    ctx.fillStyle = '#8f1119';
    for (const d of L.decals) {
      ctx.beginPath(); ctx.ellipse(d.x, d.y, d.r, d.r * 0.7, d.seed * 3, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(d.x + d.r * 0.9, d.y + d.r * 0.4, d.r * 0.35, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(d.x - d.r * 0.8, d.y - d.r * 0.5, d.r * 0.25, 0, Math.PI * 2); ctx.fill();
    }

    if (this.nieve) this.drawNieve(ctx);

    // El Colegio (Elora): libros tirados por el suelo (se pisan sin problema), y los trastos dibujados como lo que son
    // la decoración del Colegio sale en la Súper actualización Cat Games (Elora); hasta entonces, solo con su código
    const colegio = theme.trastos === 'colegio' && this.decoraciones;
    if (colegio) { if (L.gimnasio) this.drawCancha(ctx); this.drawLibrosSuelo(ctx); this.drawTrastosColegio(ctx); }

    // trastos
    for (let ty = 0; ty < L.h; ty++) for (let tx = 0; tx < L.w; tx++) {
      const tile = tileAt(L, tx, ty);
      const x = tx * TILE, y = ty * TILE;
      if (colegio && (tile === T.OBSTACLE || tile === T.BLOCK)) continue;   // ya dibujados
      if (tile === T.OBSTACLE) {
        // naranja: se puede saltar
        ctx.fillStyle = '#b8651f'; ctx.fillRect(x + 2, y + 6, TILE - 4, TILE - 8);
        ctx.fillStyle = '#e08a3c'; ctx.fillRect(x + 2, y + 2, TILE - 4, 8);
        ctx.strokeStyle = '#6e3a10'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(x + 6, y + 14); ctx.lineTo(x + TILE - 6, y + 14); ctx.moveTo(x + 6, y + 22); ctx.lineTo(x + TILE - 6, y + 22); ctx.stroke();
      } else if (tile === T.BLOCK && L.arbolG && L.arbolG[ty * L.w + tx]) {
        continue;   // el gran árbol de Navidad se dibuja entero después
      } else if (tile === T.BLOCK) {
        // rojo: alto, no se puede saltar y tapa la vista
        ctx.fillStyle = '#8e1c24'; ctx.fillRect(x + 1, y + 4, TILE - 2, TILE - 5);
        ctx.fillStyle = '#c4303a'; ctx.fillRect(x + 1, y + 1, TILE - 2, 7);
        ctx.strokeStyle = '#4a0b10'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(x + 5, y + 10); ctx.lineTo(x + TILE - 5, y + TILE - 6); ctx.moveTo(x + TILE - 5, y + 10); ctx.lineTo(x + 5, y + TILE - 6); ctx.stroke();
      }
    }
    // los grandes árboles de Navidad (G, Elora): cada grupo de G juntas es un árbol, decorado y con su estrella
    if (L.arbolG) this.drawArbolesG(ctx);
    // las T del pasillo de Drake: un cuadrado morado con la T
    const ts = L.markers.T || [];
    if (ts.length) {
      ctx.fillStyle = 'rgba(150,60,220,0.55)';
      for (const m of ts) ctx.fillRect(m.tx * TILE + 1, m.ty * TILE + 1, TILE - 2, TILE - 2);
      for (const lado of [ts.filter((m) => m.tx < L.w / 2), ts.filter((m) => m.tx >= L.w / 2)]) {
        if (!lado.length) continue;
        const cx = lado.reduce((a, m) => a + m.x, 0) / lado.length, cy = lado.reduce((a, m) => a + m.y, 0) / lado.length;
        ctx.fillStyle = '#fff'; ctx.font = 'bold 40px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('T', cx, cy + 2);
      }
    }
    return layer;
  }

  // Grupos de casillas juntas del mismo tipo (cada grupo es un mueble entero).
  gruposDe(tipo) {
    const L = this.level, visto = new Uint8Array(L.w * L.h), grupos = [];
    for (let ty = 0; ty < L.h; ty++) for (let tx = 0; tx < L.w; tx++) {
      if (visto[ty * L.w + tx] || tileAt(L, tx, ty) !== tipo) continue;
      const cas = [], pila = [[tx, ty]]; visto[ty * L.w + tx] = 1;
      while (pila.length) {
        const [cx, cy] = pila.pop(); cas.push([cx, cy]);
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nx = cx + dx, ny = cy + dy;
          if (nx < 0 || ny < 0 || nx >= L.w || ny >= L.h || visto[ny * L.w + nx] || tileAt(L, nx, ny) !== tipo) continue;
          visto[ny * L.w + nx] = 1; pila.push([nx, ny]);
        }
      }
      const xs = cas.map((c) => c[0]), ys = cas.map((c) => c[1]);
      grupos.push({ cas, x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) });
    }
    return grupos;
  }

  // El Colegio (Elora):
  //  · rojo (no se salta) = estanterías de libros vistas desde arriba (Elora): se ve el techo del mueble,
  //    una tabla de madera con vetas, y algún montón de libros tumbados encima
  //  · naranja (se salta) = pupitres y sillas rotos, con grietas
  drawTrastosColegio(ctx) {
    const colLibros = ['#c0392b', '#2e6fb5', '#2f9e5b', '#e0a526', '#8e44ad', '#d35400', '#16a085', '#7f5539'];
    for (const g of this.gruposDe(T.BLOCK)) {
      if (g.cas.every(([cx, cy]) => this.enGimnasio(cx, cy))) { for (const [cx, cy] of g.cas) this.drawCajaPelotas(ctx, cx, cy); continue; }
      const r = rng(g.x0 * 131 + g.y0 * 71 + 7);
      const x = g.x0 * TILE, y = g.y0 * TILE, w = (g.x1 - g.x0 + 1) * TILE, h = (g.y1 - g.y0 + 1) * TILE;
      const vertical = h >= w;
      ctx.save();
      ctx.beginPath(); for (const [cx, cy] of g.cas) ctx.rect(cx * TILE, cy * TILE, TILE, TILE); ctx.clip();
      // vista desde arriba: la sombra en el suelo y el techo del mueble, una tabla de madera con vetas
      ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(x + 5, y + 6, w - 5, h - 5);
      ctx.fillStyle = '#4a2e1a'; ctx.fillRect(x + 1, y + 1, w - 4, h - 4);              // el canto
      ctx.fillStyle = '#8a5a36'; ctx.fillRect(x + 3, y + 3, w - 8, h - 8);              // la tabla de encima
      ctx.strokeStyle = 'rgba(60,35,18,0.45)'; ctx.lineWidth = 0.8; ctx.beginPath();    // las vetas, a lo largo
      const largo = vertical ? h - 8 : w - 8, ancho = (vertical ? w : h) - 8;
      for (let k = 3; k < ancho; k += 3 + r() * 3) {
        const ondula = (r() - 0.5) * 3;
        if (vertical) { ctx.moveTo(x + 3 + k, y + 4); ctx.quadraticCurveTo(x + 3 + k + ondula, y + h / 2, x + 3 + k, y + h - 6); }
        else { ctx.moveTo(x + 4, y + 3 + k); ctx.quadraticCurveTo(x + w / 2, y + 3 + k + ondula, x + w - 6, y + 3 + k); }
      }
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.12)';                                          // el brillo del borde
      if (vertical) ctx.fillRect(x + 3, y + 3, 2, h - 8); else ctx.fillRect(x + 3, y + 3, w - 8, 2);
      // encima, algún montón de libros tumbados (uno cada dos casillas, más o menos)
      const montones = Math.max(1, Math.round(g.cas.length / 2));
      for (let i = 0; i < montones; i++) {
        if (r() < 0.25) continue;
        const pos = (i + 0.3 + r() * 0.4) / montones * largo;
        const mx = vertical ? x + w / 2 : x + 4 + pos, my = vertical ? y + 4 + pos : y + h / 2;
        const n = 1 + Math.floor(r() * 3);
        for (let j = 0; j < n; j++) {
          ctx.save(); ctx.translate(mx + (r() - 0.5) * 3, my + (r() - 0.5) * 3); ctx.rotate((r() - 0.5) * 0.7 + (vertical ? 0 : Math.PI / 2));
          ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(-5, -6.5, 11, 14);
          ctx.fillStyle = colLibros[Math.floor(r() * colLibros.length)]; ctx.fillRect(-6, -7, 11, 14);
          ctx.fillStyle = '#f4efe2'; ctx.fillRect(4, -6, 1.2, 12);
          ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.fillRect(-4, -4, 6, 1.6);
          ctx.restore();
        }
      }
      ctx.restore();
    }
    for (const g of this.gruposDe(T.OBSTACLE)) {
      // en el gimnasio: el naranja que toca la pared de abajo es el palo de la canasta caída (Elora); los otros, bancos
      if (g.cas.every(([cx, cy]) => this.enGimnasio(cx, cy)) && g.y1 === this.level.gimnasio.y1) { this.drawCanastaCaida(ctx, g); continue; }
      for (const [tx, ty] of g.cas) {
        if (this.enGimnasio(tx, ty)) { this.drawBanco(ctx, tx, ty, g); continue; }
        const r = rng(tx * 977 + ty * 389 + 11), x = tx * TILE, y = ty * TILE;
        ctx.save(); ctx.translate(x + TILE / 2, y + TILE / 2); ctx.rotate((r() - 0.5) * 0.5);
        // la mesa: tablero de madera clara, partido
        ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(-12, -9, 26, 20);
        ctx.fillStyle = '#c98f4f'; ctx.fillRect(-13, -11, 26, 19);
        ctx.fillStyle = '#e0aa66'; ctx.fillRect(-13, -11, 26, 3);
        ctx.strokeStyle = '#7a4a1e'; ctx.lineWidth = 1; ctx.strokeRect(-12.5, -10.5, 25, 18);
        // la grieta (en zigzag) y una astilla que salta
        ctx.strokeStyle = '#3a210c'; ctx.lineWidth = 1.4; ctx.beginPath();
        const gx = -6 + r() * 12;
        ctx.moveTo(gx, -11); ctx.lineTo(gx + 3, -5); ctx.lineTo(gx - 2, 0); ctx.lineTo(gx + 2, 4); ctx.lineTo(gx - 1, 8); ctx.stroke();
        ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(gx + 3, -5); ctx.lineTo(gx + 8, -3); ctx.moveTo(gx - 2, 0); ctx.lineTo(gx - 7, 2); ctx.stroke();
        ctx.fillStyle = '#e0aa66'; ctx.beginPath(); ctx.moveTo(10, 8); ctx.lineTo(14, 12); ctx.lineTo(9, 11); ctx.fill();
        // la silla, volcada al lado
        const sl = r() < 0.5 ? -1 : 1;
        ctx.translate(sl * 9, 10); ctx.rotate(sl * (0.6 + r() * 0.6));
        ctx.fillStyle = '#5b6b7a'; ctx.fillRect(-5, -4, 10, 8);
        ctx.fillStyle = '#3d4a56'; ctx.fillRect(-5, -6, 10, 2.5);
        ctx.strokeStyle = '#2a333c'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-1, -4); ctx.lineTo(1, 0); ctx.lineTo(-1, 4); ctx.stroke();
        ctx.restore();
      }
    }
  }

  // El gimnasio de baloncesto del Colegio (Elora): una habitación del mapa (L.gimnasio = {x0, y0, x1, y1})
  enGimnasio(tx, ty) {
    const g = this.level.gimnasio;
    return !!g && tx >= g.x0 && tx <= g.x1 && ty >= g.y0 && ty <= g.y1;
  }

  // El suelo de madera con las líneas blancas de la cancha, las dos canastas (una caída) y pelotas sueltas
  drawCancha(ctx) {
    const L = this.level, g = L.gimnasio;
    const x0 = g.x0 * TILE, y0 = g.y0 * TILE, w = (g.x1 - g.x0 + 1) * TILE, h = (g.y1 - g.y0 + 1) * TILE;
    ctx.save();
    ctx.beginPath();
    for (let ty = g.y0; ty <= g.y1; ty++) for (let tx = g.x0; tx <= g.x1; tx++) if (tileAt(L, tx, ty) !== T.WALL) ctx.rect(tx * TILE, ty * TILE, TILE, TILE);
    ctx.clip();
    // tarima de madera, en tablas
    ctx.fillStyle = '#c8894a'; ctx.fillRect(x0, y0, w, h);
    for (let yy = 0; yy < h; yy += 8) {
      ctx.fillStyle = (yy / 8) % 2 ? '#c08143' : '#cf9252'; ctx.fillRect(x0, y0 + yy, w, 8);
      ctx.fillStyle = 'rgba(90,50,20,0.35)'; ctx.fillRect(x0, y0 + yy + 7.5, w, 0.8);
      for (let xx = ((yy / 8) % 3) * 22; xx < w; xx += 64) ctx.fillRect(x0 + xx, y0 + yy, 0.8, 8);
    }
    // líneas de la cancha (de arriba abajo)
    const m = 10, cx = x0 + w / 2, cy = y0 + h / 2;
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 2.5;
    ctx.strokeRect(x0 + m, y0 + m, w - 2 * m, h - 2 * m);
    ctx.beginPath(); ctx.moveTo(x0 + m, cy); ctx.lineTo(x0 + w - m, cy); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, TILE * 1.1, 0, Math.PI * 2); ctx.stroke();
    for (const lado of [-1, 1]) {
      const by = lado < 0 ? y0 + m : y0 + h - m;
      ctx.strokeRect(cx - TILE * 1.1, lado < 0 ? by : by - TILE * 1.8, TILE * 2.2, TILE * 1.8);   // la zona
      ctx.beginPath(); ctx.arc(cx, by, TILE * 3.2, lado < 0 ? 0 : Math.PI, lado < 0 ? Math.PI : Math.PI * 2); ctx.stroke();   // la de tres
    }
    // las canastas: arriba en su sitio; abajo, caída y torcida
    const canasta = (x, y, ang, rota) => {
      ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
      ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(-15, -2, 32, 9);
      ctx.fillStyle = '#f4f4f4'; ctx.fillRect(-16, -4, 32, 7);              // el tablero
      ctx.strokeStyle = '#c0392b'; ctx.lineWidth = 1.2; ctx.strokeRect(-6, -3, 12, 5);
      ctx.strokeStyle = '#e8641e'; ctx.lineWidth = 2.2;                    // el aro
      ctx.beginPath(); ctx.ellipse(0, 9, 7, 5.5, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 0.7;     // la red
      ctx.beginPath(); for (const k of [-5, -2, 2, 5]) { ctx.moveTo(k, 11); ctx.lineTo(k * 0.6, 17); } ctx.stroke();
      if (rota) { ctx.strokeStyle = '#3a2a1e'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-10, -4); ctx.lineTo(-4, 0); ctx.lineTo(-8, 3); ctx.stroke(); }
      ctx.restore();
    };
    canasta(cx, y0 + 6, 0, false);   // la de abajo está caída: es el palo naranja del mapa (drawCanastaCaida)
    // pelotas sueltas
    const r = rng(g.x0 * 13 + g.y0 * 7);
    for (let i = 0; i < 5; i++) {
      const tx = g.x0 + Math.floor(r() * (g.x1 - g.x0 + 1)), ty = g.y0 + Math.floor(r() * (g.y1 - g.y0 + 1));
      if (tileAt(L, tx, ty) !== T.FLOOR) continue;
      this.pelota(ctx, tx * TILE + 8 + r() * 16, ty * TILE + 8 + r() * 16, 5);
    }
    ctx.restore();
  }

  pelota(ctx, x, y, rad) {
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(x + 1.5, y + 2, rad, rad * 0.8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e8641e'; ctx.beginPath(); ctx.arc(x, y, rad, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#3a1a08'; ctx.lineWidth = 0.8; ctx.beginPath();
    ctx.moveTo(x - rad, y); ctx.lineTo(x + rad, y); ctx.moveTo(x, y - rad); ctx.lineTo(x, y + rad);
    ctx.moveTo(x - rad * 0.7, y - rad * 0.7); ctx.quadraticCurveTo(x - rad * 0.2, y, x - rad * 0.7, y + rad * 0.7);
    ctx.moveTo(x + rad * 0.7, y - rad * 0.7); ctx.quadraticCurveTo(x + rad * 0.2, y, x + rad * 0.7, y + rad * 0.7); ctx.stroke();
  }

  // la caja de pelotas (rojo del gimnasio: no se salta): un carro de metal lleno de pelotas
  drawCajaPelotas(ctx, tx, ty) {
    const x = tx * TILE, y = ty * TILE;
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(x + 4, y + 5, TILE - 5, TILE - 5);
    ctx.fillStyle = '#5d6d7e'; ctx.fillRect(x + 2, y + 2, TILE - 4, TILE - 4);
    ctx.fillStyle = '#34404c'; ctx.fillRect(x + 4, y + 4, TILE - 8, TILE - 8);
    for (const [px, py] of [[10, 10], [21, 10], [15.5, 16], [10, 22], [21, 22]]) this.pelota(ctx, x + px, y + py, 5);
    ctx.strokeStyle = '#aab7c4'; ctx.lineWidth = 1; ctx.strokeRect(x + 2.5, y + 2.5, TILE - 5, TILE - 5);
  }

  // la canasta caída (Elora): el palo tumbado en el suelo, desde la pared de abajo hacia arriba,
  // con el tablero y el aro en la punta, un poco torcidos (es naranja: se salta)
  drawCanastaCaida(ctx, g) {
    const x = (g.x0 + g.x1 + 1) / 2 * TILE, yb = (g.y1 + 1) * TILE - 2, yt = g.y0 * TILE + 12;
    ctx.save();
    // la base, contra la pared
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(x - 9, yb - 9, 20, 10);
    ctx.fillStyle = '#2f353c'; ctx.fillRect(x - 10, yb - 10, 20, 9);
    // el palo
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(x - 2, yt, 7, yb - yt - 6);
    ctx.fillStyle = '#7d8790'; ctx.fillRect(x - 3.5, yt, 7, yb - yt - 8);
    ctx.fillStyle = '#aab4bd'; ctx.fillRect(x - 3.5, yt, 2, yb - yt - 8);
    // el tablero y el aro, en la punta, torcidos
    ctx.translate(x, yt); ctx.rotate(-0.25);
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(-14, -4, 30, 9);
    ctx.fillStyle = '#f4f4f4'; ctx.fillRect(-15, -6, 30, 8);
    ctx.strokeStyle = '#c0392b'; ctx.lineWidth = 1.2; ctx.strokeRect(-6, -5, 12, 5.5);
    ctx.strokeStyle = '#3a2a1e'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-12, -6); ctx.lineTo(-7, -2); ctx.lineTo(-10, 2); ctx.stroke();   // grieta
    ctx.strokeStyle = '#e8641e'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.ellipse(0, -12, 7, 5.5, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 0.7; ctx.beginPath();
    for (const k of [-5, -2, 2, 5]) { ctx.moveTo(k, -14); ctx.lineTo(k * 0.6, -20); }
    ctx.stroke();
    ctx.restore();
  }

  // los bancos del gimnasio (naranja: se saltan): tabla de madera alargada con patas
  drawBanco(ctx, tx, ty, g) {
    const x = tx * TILE, y = ty * TILE, vertical = g.y1 - g.y0 >= g.x1 - g.x0;
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    if (vertical) ctx.fillRect(x + 11, y + 2, 12, TILE - 2); else ctx.fillRect(x + 2, y + 11, TILE - 2, 12);
    ctx.fillStyle = '#d9a35e';
    if (vertical) ctx.fillRect(x + 9, y, 12, TILE); else ctx.fillRect(x, y + 9, TILE, 12);
    ctx.fillStyle = '#a8743a';
    if (vertical) { ctx.fillRect(x + 9, y, 1.5, TILE); ctx.fillRect(x + 19.5, y, 1.5, TILE); } else { ctx.fillRect(x, y + 9, TILE, 1.5); ctx.fillRect(x, y + 19.5, TILE, 1.5); }
    ctx.fillStyle = '#4a4f57';
    if (vertical) { ctx.fillRect(x + 7, y + 6, 2, 4); ctx.fillRect(x + 21, y + 6, 2, 4); ctx.fillRect(x + 7, y + 22, 2, 4); ctx.fillRect(x + 21, y + 22, 2, 4); }
    else { ctx.fillRect(x + 6, y + 7, 4, 2); ctx.fillRect(x + 6, y + 21, 4, 2); ctx.fillRect(x + 22, y + 7, 4, 2); ctx.fillRect(x + 22, y + 21, 4, 2); }
  }

  // Libros tirados por el suelo del Colegio (Elora): de adorno, se pisan sin problema
  drawLibrosSuelo(ctx) {
    const L = this.level, colLibros = ['#c0392b', '#2e6fb5', '#2f9e5b', '#e0a526', '#8e44ad', '#16a085'];
    for (let ty = 0; ty < L.h; ty++) for (let tx = 0; tx < L.w; tx++) {
      if (tileAt(L, tx, ty) !== T.FLOOR || this.enGimnasio(tx, ty)) continue;
      const r = rng(tx * 7919 + ty * 104729 + 3);
      if (r() > 0.07) continue;
      const n = 1 + Math.floor(r() * 3);
      for (let i = 0; i < n; i++) {
        ctx.save(); ctx.translate(tx * TILE + 8 + r() * 16, ty * TILE + 8 + r() * 16); ctx.rotate(r() * Math.PI * 2);
        const c = colLibros[Math.floor(r() * colLibros.length)];
        if (r() < 0.4) {
          // abierto: dos páginas blancas con rayitas
          ctx.fillStyle = c; ctx.fillRect(-8, -5.5, 16, 11);
          ctx.fillStyle = '#f4efe2'; ctx.fillRect(-7.5, -5, 7, 10); ctx.fillRect(0.5, -5, 7, 10);
          ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 0.6; ctx.beginPath();
          for (const yy of [-3, -1, 1, 3]) { ctx.moveTo(-6.5, yy); ctx.lineTo(-1.5, yy); ctx.moveTo(1.5, yy); ctx.lineTo(6.5, yy); }
          ctx.stroke();
        } else {
          // cerrado
          ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(-5, -6, 11, 14);
          ctx.fillStyle = c; ctx.fillRect(-6, -7, 11, 14);
          ctx.fillStyle = '#f4efe2'; ctx.fillRect(4, -6, 1.5, 12);
          ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.fillRect(-4, -4, 6, 2);
        }
        ctx.restore();
      }
    }
  }

  // ¿Hay nieve en este punto?
  enNieve(x, y) {
    if (!this.nieve) return false;
    const L = this.level, tx = Math.floor(x / TILE), ty = Math.floor(y / TILE);
    return tx >= 0 && ty >= 0 && tx < L.w && ty < L.h && this.nieve[ty * L.w + tx] === 1;
  }

  // Los montones de nieve (Navidad): una capa blanca plana que tapa el suelo, con el borde redondeado y
  // ondulado, una rayita de sombra azul por abajo y brillitos. Cada círculo, su propio trazo.
  drawNieve(ctx) {
    const L = this.level, r = rng(this.n * 97 + 3);
    const hay = (tx, ty) => tx >= 0 && ty >= 0 && tx < L.w && ty < L.h && this.nieve[ty * L.w + tx] === 1;
    const casillas = [];
    for (let ty = 0; ty < L.h; ty++) for (let tx = 0; tx < L.w; tx++) if (hay(tx, ty)) casillas.push([tx, ty]);
    const borde = (color, dy) => {
      ctx.fillStyle = color;
      for (const [tx, ty] of casillas) {
        const x = tx * TILE, y = ty * TILE + dy, m = TILE * 0.18;
        // el cuadrado, encogido por los lados que no tienen nieve al lado...
        const x0 = hay(tx - 1, ty) ? x : x + m, x1 = hay(tx + 1, ty) ? x + TILE : x + TILE - m;
        const y0 = hay(tx, ty - 1) ? y : y + m, y1 = hay(tx, ty + 1) ? y + TILE : y + TILE - m;
        ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
        // ...y bultitos redondos en esos lados, para que el borde quede ondulado
        const bul = (bx, by, br) => { ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2); ctx.fill(); };
        const k = TILE * 0.2;
        if (!hay(tx - 1, ty)) { bul(x + m, y + TILE * 0.3, k); bul(x + m, y + TILE * 0.7, k); }
        if (!hay(tx + 1, ty)) { bul(x + TILE - m, y + TILE * 0.3, k); bul(x + TILE - m, y + TILE * 0.7, k); }
        if (!hay(tx, ty - 1)) { bul(x + TILE * 0.3, y + m, k); bul(x + TILE * 0.7, y + m, k); }
        if (!hay(tx, ty + 1)) { bul(x + TILE * 0.3, y + TILE - m, k); bul(x + TILE * 0.7, y + TILE - m, k); }
      }
    };
    borde('#9db1c9', 3);    // sombra
    borde('#e2eaf3', 0);    // la nieve
    ctx.fillStyle = '#f7fafd';   // manchitas más blancas, planas
    for (const [tx, ty] of casillas) {
      ctx.beginPath(); ctx.ellipse((tx + 0.25 + r() * 0.5) * TILE, (ty + 0.25 + r() * 0.5) * TILE, TILE * 0.22, TILE * 0.12, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#ffffff';   // brillitos
    for (const [tx, ty] of casillas) for (let k = 0; k < 2; k++) {
      ctx.beginPath(); ctx.arc((tx + 0.15 + r() * 0.7) * TILE, (ty + 0.15 + r() * 0.7) * TILE, 1.1, 0, Math.PI * 2); ctx.fill();
    }
  }

  // Un bocadillo de cómic con un texto, con el pico abajo apuntando a (x, y + 10)
  drawBocadillo(ctx, x, y, texto) {
    ctx.save();
    ctx.font = 'bold 15px "Segoe UI", Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const w = Math.min(320, ctx.measureText(texto).width + 24), h = 30;
    const bx = Math.max(6, Math.min(VIEW_W - w - 6, x - w / 2)), by = Math.max(6, y - h);
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; rrect(ctx, bx + 2, by + 3, w, h, 12); ctx.fill();
    ctx.fillStyle = '#fffdf6'; rrect(ctx, bx, by, w, h, 12); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x - 7, by + h - 1); ctx.lineTo(x + 7, by + h - 1); ctx.lineTo(x, by + h + 10); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#2a2124'; ctx.fillText(texto, bx + w / 2, by + h / 2 + 1, w - 16);
    ctx.restore();
  }

  // Los grandes árboles de Navidad del taller de Papá Noel (G, Elora): se busca cada grupo de G juntas y se
  // dibuja un árbol que lo llena (un poco más alto, con la estrella por encima)
  drawArbolesG(ctx) {
    const L = this.level, visto = new Uint8Array(L.w * L.h);
    for (let i = 0; i < L.w * L.h; i++) {
      if (!L.arbolG[i] || visto[i]) continue;
      let x0 = L.w, y0 = L.h, x1 = 0, y1 = 0;
      const pila = [i]; visto[i] = 1;
      while (pila.length) {
        const j = pila.pop(), tx = j % L.w, ty = (j / L.w) | 0;
        x0 = Math.min(x0, tx); x1 = Math.max(x1, tx); y0 = Math.min(y0, ty); y1 = Math.max(y1, ty);
        for (const k of [j + 1, j - 1, j + L.w, j - L.w]) if (k >= 0 && k < L.w * L.h && L.arbolG[k] && !visto[k] && Math.abs((k % L.w) - tx) <= 1) { visto[k] = 1; pila.push(k); }
      }
      const w = (x1 - x0 + 1) * TILE, h = (y1 - y0 + 1) * TILE;
      const s = Math.min(w / 46, (h + TILE * 1.5) / 68);   // grande: sube un poco por encima de las G
      const grande = (x1 - x0 + 1) * (y1 - y0 + 1) > 6;
      const adornos = [[-12, -20, 'bola-roja'], [10, -24, 'bola-dorada'], [0, -36, 'bola-azul'], [-8, -42, 'bola-dorada'],
        [8, -46, 'bola-roja'], [14, -18, 'regalo-rojo'], [-15, -28, 'baston'], [2, -52, 'bola-verde']]
        .map(([x, y, id]) => ({ id, x, y }));
      drawArbolCompleto(ctx, (x0 * TILE + w / 2), y1 * TILE + TILE - 2, s,
        { adornos: grande ? adornos : adornos.slice(0, 4), luces: { id: grande ? 'luces-arcoiris' : 'luces-amarillas' }, punta: 'estrella', maceta: 'roja' }, 0.4);
    }
  }

  // Cintas, comida, corazones, estamina y monedas (se mueven un poco, se pintan en cada fotograma).
  renderItems(ctx) {
    const L = this.level, cam = this.cam;
    for (const it of L.items) {
      if (it.x < cam.x - 20 || it.x > cam.x + this.vw + 20 || it.y < cam.y - 20 || it.y > cam.y + this.vh + 20) continue;
      if (it.taken) continue;
      const bob = Math.sin(this.time * 3 + it.x) * 2;
      const x = it.x, y = it.y + bob;
      // Todo lo que se coge va repasado en blanco por el borde, siguiendo su forma (Elora): así no se
      // confunde con los adornos del suelo. Los brillos van aparte, sin repasar.
      if (it.type === 'tape') {
        if (this.chispitas) this.brillo(ctx, x, y, 18, RAREZA[2].brillo, 0.45 + Math.sin(this.time * 4 + it.x) * 0.2);
        this.conBorde(ctx, x, y, 14, (c) => this.drawTape(c, x, y));
      } else if (it.type === 'diario') {
        this.brillo(ctx, x, y, 18, '#fff3d0', 0.5);
        this.conBorde(ctx, x, y, 13, (c) => this.drawPaginaDiario(c, x, y));
      } else if (it.type === 'adorno') {
        this.brillo(ctx, x, y, 16, '#fff0b0', 0.55);
        const tam = adorno(it.adorno).sec === 'grandes' ? 26 : adorno(it.adorno).pj ? 22 : 16;
        this.conBorde(ctx, x, y, tam, (c) => drawAdorno(c, it.adorno, x, y, tam, this.time));
      } else if (it.type === 'food') {
        this.conBorde(ctx, x, y, 10, (c) => {
          c.fillStyle = '#d9a04b'; c.beginPath(); c.arc(x, y, 7, 0, Math.PI * 2); c.fill();
          c.fillStyle = '#f3c477'; c.beginPath(); c.arc(x - 2, y - 2, 3, 0, Math.PI * 2); c.fill();
        });
      } else if (it.type === 'heart') {
        this.brillo(ctx, x, y, 14, '#ff3b47', 0.55);
        this.conBorde(ctx, x, y, 11, (c) => { c.fillStyle = '#ff3b47'; this.heart(c, x, y, 7); });
      } else if (it.type === 'stamina') {
        // bolita de estamina: una bola verde-turquesa con un rayito dentro
        const pulso = 1 + Math.sin(this.time * 5 + it.x) * 0.08;
        this.brillo(ctx, x, y, 16, ESTAMINA, 0.6);
        this.conBorde(ctx, x, y, 10, (c) => {
          c.fillStyle = ESTAMINA;
          c.beginPath(); c.arc(x, y, 7 * pulso, 0, Math.PI * 2); c.fill();
          c.fillStyle = '#eafff6';
          c.beginPath();
          c.moveTo(x + 1.5, y - 5); c.lineTo(x - 2.5, y + 0.5);
          c.lineTo(x - 0.2, y + 0.5); c.lineTo(x - 1.5, y + 5);
          c.lineTo(x + 2.5, y - 0.5); c.lineTo(x + 0.2, y - 0.5);
          c.closePath(); c.fill();
        });
      } else if (it.type === 'coin') {
        let escala = 1, alfa = 1;
        if (it.ttl != null) {
          const edad = this.time - it.born;
          if (edad < 0.25) escala = edad / 0.25;                      // aparece creciendo
          if (it.ttl < 1.2) alfa = Math.sin(it.ttl * 14) > 0 ? 1 : 0.25; // parpadea antes de irse
        }
        if (escala <= 0) continue;
        ctx.save();
        ctx.globalAlpha = alfa;
        const w = (Math.abs(Math.cos(this.time * 4 + it.x)) * 7 + 1) * escala;
        const h = 7 * escala;
        if (it.ttl != null) this.brillo(ctx, x, y, 16 * escala, '#ffe36b', 0.7);
        // las monedas raras brillan en el suelo: la de metal, azul; la de oro, dorada (y más) [PROVISIONAL]
        else if (this.chispitas && it.kind !== 'bronce') { const r = RAREZA[it.kind === 'oro' ? 2 : 1]; this.brillo(ctx, x, y, it.kind === 'oro' ? 17 : 14, r.brillo, 0.35 + Math.sin(this.time * 4 + it.x) * 0.15); }
        this.conBorde(ctx, x, y, 10, (c) => drawCoinFast(c, x, y, it.kind, w, h));
        ctx.restore();
      }
    }
  }

  // El borde blanco de lo que se coge (Elora): se dibuja la cosa aparte, se saca su silueta en blanco
  // y se pone un poquito movida hacia todos los lados, por debajo. Así el borde sigue la forma exacta.
  //   tam: medio ancho que puede ocupar la cosa (en casillas del mundo); dibuja(c): la pinta en c, en (x, y)
  conBorde(ctx, x, y, tam, dibuja) {
    const K = 3, S = Math.ceil(tam * 2 + 8), P = S * K;   // K: más resolución, para que no se vea borroso de cerca
    if (!this._bordeA) { this._bordeA = document.createElement('canvas'); this._bordeB = document.createElement('canvas'); }
    const A = this._bordeA, B = this._bordeB;
    if (A.width < P) { A.width = A.height = P; B.width = B.height = P; }
    const a = A.getContext('2d'), b = B.getContext('2d');
    a.setTransform(1, 0, 0, 1, 0, 0); a.clearRect(0, 0, P, P);
    a.setTransform(K, 0, 0, K, K * (S / 2 - x), K * (S / 2 - y));
    dibuja(a);
    a.setTransform(1, 0, 0, 1, 0, 0);
    b.globalCompositeOperation = 'source-over'; b.clearRect(0, 0, P, P);
    b.drawImage(A, 0, 0, P, P, 0, 0, P, P);
    b.globalCompositeOperation = 'source-in'; b.fillStyle = '#ffffff'; b.fillRect(0, 0, P, P);
    b.globalCompositeOperation = 'source-over';
    const x0 = x - S / 2, y0 = y - S / 2, d = 1.4;
    for (const [dx, dy] of [[d, 0], [-d, 0], [0, d], [0, -d], [d * 0.7, d * 0.7], [-d * 0.7, d * 0.7], [d * 0.7, -d * 0.7], [-d * 0.7, -d * 0.7]]) {
      ctx.drawImage(B, 0, 0, P, P, x0 + dx, y0 + dy, S, S);
    }
    ctx.drawImage(A, 0, 0, P, P, x0, y0, S, S);
  }

  // ---- lo que se siente al coger algo (idea del padre de Elora): chispitas, un número que sube y un sonido que dependen
  // de lo raro que es. 0 normal (blanco), 1 raro (azul), 2 súper raro (dorado). Qué es raro: [PROVISIONAL] (Clad)
  // una hoja de diario arrancada, un poco torcida, con renglones y la esquina doblada
  drawPaginaDiario(c, x, y) {
    c.save(); c.translate(x, y); c.rotate(-0.18);
    c.fillStyle = '#f4ead2'; c.strokeStyle = '#8a7a5c'; c.lineWidth = 1;
    c.beginPath(); c.moveTo(-8, -10); c.lineTo(5, -10); c.lineTo(8, -7); c.lineTo(8, 10);
    for (let i = 0; i <= 4; i++) c.lineTo(8 - i * 4, 10 + (i % 2 ? -1.5 : 0));   // el borde de abajo, arrancado
    c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#d9caa6'; c.beginPath(); c.moveTo(5, -10); c.lineTo(5, -7); c.lineTo(8, -7); c.closePath(); c.fill();
    c.strokeStyle = '#7f9bc4'; c.lineWidth = 0.8;
    for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(-5.5, -5 + i * 3.2); c.lineTo(i === 4 ? 1 : 5.5, -5 + i * 3.2); c.stroke(); }
    c.strokeStyle = '#d0566a'; c.beginPath(); c.moveTo(-6.5, -10); c.lineTo(-6.5, 10); c.stroke();
    c.restore();
  }
  rareza(it) {
    if (it.type === 'coin') return it.kind === 'oro' ? 2 : it.kind === 'metal' ? 1 : 0;
    if (it.type === 'tape' || it.type === 'diario') return 2;
    if (it.type === 'heart') return 1;
    if (it.type === 'adorno') { const pt = (adorno(it.adorno) || {}).puntos || 1; return pt >= 10 ? 2 : pt >= 3 ? 1 : 0; }
    return 0;
  }
  celebrar(it) {
    if (!this.chispitas) return;
    const r = this.rareza(it);
    const texto = it.type === 'coin' ? '+' + coinValue(it.kind)
      : it.type === 'heart' ? '+1 ❤' : it.type === 'tape' ? '📼' : it.type === 'diario' ? '📔' : it.type === 'food' ? '😌' : it.type === 'stamina' ? '⚡'
      : it.type === 'adorno' ? '+' + ((adorno(it.adorno) || {}).puntos || 1) + ' ⭐' : '';
    const n = [8, 16, 30][r], parts = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + Math.random() * 0.5, v = (40 + Math.random() * 60) * (1 + r * 0.35);
      parts.push({ vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30, c: RAREZA[r].colores[i % RAREZA[r].colores.length], s: 1.5 + Math.random() * (1.5 + r) });
    }
    this.efectos.push({ x: it.x, y: it.y, t: 0, dura: [0.8, 1.1, 1.6][r], r, texto, etiqueta: r ? t(r === 2 ? 'raro.super' : 'raro.raro') : '', parts });
    if (r === 1) sfx.raro();
    if (r === 2) { sfx.superRaro(); this.destello = 0.22; }
  }
  drawEfectos(ctx) {
    for (const ef of this.efectos) {
      const k = ef.t / ef.dura, R = RAREZA[ef.r];
      ctx.save();
      // el anillo que se abre (raros y súper raros)
      if (ef.r) {
        ctx.globalAlpha = Math.max(0, 1 - ef.t / 0.5); ctx.strokeStyle = R.colores[0]; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(ef.x, ef.y, 6 + ef.t * (ef.r === 2 ? 120 : 80), 0, Math.PI * 2); ctx.stroke();
      }
      // las chispitas (cuadraditos que giran un poco y caen)
      for (const pa of ef.parts) {
        const x = ef.x + pa.vx * ef.t, y = ef.y + pa.vy * ef.t + 90 * ef.t * ef.t;
        ctx.globalAlpha = Math.max(0, 1 - k); ctx.fillStyle = pa.c;
        ctx.save(); ctx.translate(x, y); ctx.rotate(ef.t * 6 + pa.vx); ctx.fillRect(-pa.s, -pa.s, pa.s * 2, pa.s * 2); ctx.restore();
      }
      // el número que sube, y la etiqueta «¡Raro!» o «¡SÚPER RARO!»
      const sube = 12 + ef.t * 34, crece = Math.min(1, ef.t / 0.12) * (1 + 0.15 * Math.sin(ef.t * 12) * (ef.r ? 1 : 0));
      ctx.globalAlpha = Math.min(1, (1 - k) * 2.2);
      ctx.translate(ef.x, ef.y - sube); ctx.scale(crece, crece);
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
      ctx.font = `bold ${[13, 16, 19][ef.r]}px "Segoe UI", Arial`;
      ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(0,0,0,0.75)'; ctx.strokeText(ef.texto, 0, 0);
      ctx.fillStyle = R.texto; ctx.fillText(ef.texto, 0, 0);
      if (ef.etiqueta) {
        ctx.font = `bold ${ef.r === 2 ? 12 : 10}px "Segoe UI", Arial`;
        ctx.strokeText(ef.etiqueta, 0, -16); ctx.fillStyle = R.colores[0]; ctx.fillText(ef.etiqueta, 0, -16);
      }
      ctx.restore();
    }
  }

  // un brillo redondo de color (rápido: es un dibujito guardado, no shadowBlur)
  brillo(ctx, x, y, r, color, alfa = 1) {
    const a = ctx.globalAlpha;
    ctx.globalAlpha = a * alfa;
    ctx.drawImage(glowSprite(color), x - r, y - r, r * 2, r * 2);
    ctx.globalAlpha = a;
  }

  drawTape(ctx, x, y) {
    ctx.fillStyle = '#1c1c22'; ctx.fillRect(x - 10, y - 6, 20, 13);
    ctx.fillStyle = '#e8e2c8'; ctx.fillRect(x - 7, y - 3, 14, 5);
    ctx.fillStyle = '#555'; ctx.beginPath(); ctx.arc(x - 4, y + 3, 2, 0, Math.PI * 2); ctx.moveTo(x + 6, y + 3); ctx.arc(x + 4, y + 3, 2, 0, Math.PI * 2); ctx.fill();
  }

  drawDoor(ctx, x, y, open, frame, light) {
    ctx.fillStyle = frame; ctx.fillRect(x, y, TILE, TILE);
    ctx.fillStyle = open ? '#050408' : this.shade(frame, -20);
    ctx.fillRect(x + 4, y + 3, TILE - 8, TILE - 6);
    if (!open) { ctx.fillStyle = this.shade(frame, 25); ctx.fillRect(x + TILE / 2 - 1, y + 3, 2, TILE - 6); }
    ctx.fillStyle = light;
    ctx.shadowColor = light; ctx.shadowBlur = 10;
    ctx.fillRect(x + 12, y + 1, TILE - 24, 3);
    ctx.shadowBlur = 0;
  }

  // Las puertas automáticas de cristal del hospital (Elora: «puertas grandes con detectores»).
  // Dos hojas de cristal que se deslizan a los lados; arriba, el detector con su lucecita:
  // verde mientras están abiertas y roja cuando se cierran detrás de ti.
  drawPuertaCristal(ctx, x, y) {
    const cerrando = this.doorClosed ? Math.min(1, (this.time - (this.doorClosedAt || 0)) / 0.7) : 0;
    const abierta = 1 - cerrando;                 // 1 = del todo abierta, 0 = cerrada
    ctx.fillStyle = '#8f9aa3'; ctx.fillRect(x, y, TILE, TILE);                 // marco de metal
    ctx.fillStyle = '#0b1014'; ctx.fillRect(x + 2, y + 6, TILE - 4, TILE - 8); // lo de fuera (oscuro)
    const hoja = (TILE - 4) / 2, corre = hoja * 0.85 * abierta;
    for (const lado of [-1, 1]) {
      const hx = lado < 0 ? x + 2 - corre : x + 2 + hoja + corre;
      ctx.save(); ctx.beginPath(); ctx.rect(x + 2, y + 6, TILE - 4, TILE - 8); ctx.clip();
      ctx.fillStyle = 'rgba(170, 220, 240, 0.55)'; ctx.fillRect(hx, y + 6, hoja, TILE - 8);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.45)'; ctx.fillRect(hx + 3, y + 9, 2, TILE - 16);   // brillo
      ctx.strokeStyle = '#c9d3da'; ctx.lineWidth = 1; ctx.strokeRect(hx + 0.5, y + 6.5, hoja - 1, TILE - 9);
      ctx.restore();
    }
    // el detector, arriba en el centro
    ctx.fillStyle = '#3a4148'; ctx.fillRect(x + TILE / 2 - 6, y + 1, 12, 4);
    const luz = abierta > 0.5 ? '#6be07a' : '#e0343d';
    ctx.fillStyle = luz; ctx.shadowColor = luz; ctx.shadowBlur = 8;
    ctx.fillRect(x + TILE / 2 - 1.5, y + 2, 3, 2);
    ctx.shadowBlur = 0;
  }

  shade(hex, amt) {
    const n = parseInt(hex.slice(1), 16);
    const r = Math.max(0, Math.min(255, (n >> 16) + amt)), g = Math.max(0, Math.min(255, ((n >> 8) & 255) + amt)), b = Math.max(0, Math.min(255, (n & 255) + amt));
    return `rgb(${r},${g},${b})`;
  }

  renderDarkness(ctx) {
    const d = this.dark.getContext('2d');
    const p = this.player, cam = this.cam, L = this.level;
    d.globalCompositeOperation = 'source-over';
    d.fillStyle = L.noButton ? 'rgba(4,2,8,0.72)' : 'rgba(4,2,8,0.93)';
    d.fillRect(0, 0, VIEW_W, VIEW_H);
    d.globalCompositeOperation = 'destination-out';
    // cada luz es la misma mancha redonda (hecha una sola vez), estirada al tamaño que toque
    const sprite = lightSprite();
    const hole = (x, y, r, strength = 1) => {
      d.globalAlpha = strength;
      d.drawImage(sprite, x - r, y - r, r * 2, r * 2);
    };
    const flicker = 1 + Math.sin(this.time * 9) * 0.02 + Math.sin(this.time * 23) * 0.01;
    // El Bonus está mucho más iluminado: es una sala alegre y se tiene que ver entera.
    // con la Nariz brillante de Chop, la luz llega más lejos
    const radio = (L.noButton ? LIGHT_RADIUS_TILES * 2.6 : LIGHT_RADIUS_TILES) * (p.nariz > 0 ? ABILITIES.chop.luz : 1) * (this.extra('luz') || 1) * TILE * flicker;
    hole(p.x - cam.x, p.y - cam.y, radio);
    // Con la salida abierta, su luz verde se ve desde lejos para guiarte hasta ella.
    if (this.buttonPressed) for (const e of L.exits) hole((e.tx + 0.5) * TILE - cam.x, (e.ty + 0.5) * TILE - cam.y, TILE * 3, 0.8);
    // Los Bloodies pintados por Caty se ven en la oscuridad.
    for (const e of this.enemies) {
      if (e.pintado > 0) hole(e.x - cam.x, e.y - cam.y, TILE * 2.6, 0.9);
    }
    // Las monedas de la lluvia brillan, para poder encontrarlas. Los adornos de Navidad brillan un poquito [PROVISIONAL]
    for (const it of L.items) {
      if (it.taken) continue;
      if (it.ttl != null) hole(it.x - cam.x, it.y - cam.y, TILE * 2.2, 0.75);
      else if (it.type === 'adorno' || it.type === 'diario') hole(it.x - cam.x, it.y - cam.y, TILE * 0.9, 0.55);
    }
    d.globalAlpha = 1;
    ctx.drawImage(this.dark, 0, 0, VIEW_W, VIEW_H);
    // Nariz brillante de Chop (Elora): el borde de la luz se ve verde brillante, para saber que está encendida
    // (Elora: verde mejor que rojo, que parecía peligro)
    if (p.nariz > 0) {
      const x = p.x - cam.x, y = p.y - cam.y;
      const pulso = 0.75 + 0.25 * Math.sin(this.time * 6);
      const fin = Math.min(1, p.nariz / 0.6);   // al apagarse, el rojo se va poco a poco
      const g = ctx.createRadialGradient(x, y, radio * 0.55, x, y, radio * 1.02);
      g.addColorStop(0, 'rgba(60, 235, 110, 0)');
      g.addColorStop(0.62, `rgba(60, 235, 110, ${0.45 * pulso * fin})`);
      g.addColorStop(0.8, `rgba(120, 255, 150, ${0.32 * pulso * fin})`);
      g.addColorStop(1, 'rgba(60, 235, 110, 0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(x, y, radio * 1.02, 0, Math.PI * 2); ctx.fill();
    }
  }

  renderHUD(ctx) {
    const p = this.player;
    const font = '"Segoe UI", system-ui, Arial';
    ctx.save();
    ctx.textBaseline = 'top';
    // corazones
    for (let i = 0; i < this.maxH(); i++) {
      ctx.fillStyle = i < p.hearts ? '#ff3b47' : 'rgba(255,255,255,0.18)';
      this.heart(ctx, 26 + i * 30, 26, 11);
    }
    // ansiedad: fondo verde, se llena de rojo de izquierda a derecha
    const bx = 16, by = 52, bw = 220, bh = 16;
    const frac = p.anxiety / ANXIETY.max;
    ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(bx - 2, by - 2, bw + 4, bh + 4);
    ctx.fillStyle = '#3fae5a'; ctx.fillRect(bx, by, bw, bh);
    const high = frac > 0.7 && Math.sin(this.time * 10) > 0;
    ctx.fillStyle = high ? '#ff5560' : '#c4161f';
    ctx.fillRect(bx, by, bw * frac, bh);
    ctx.fillStyle = '#fff'; ctx.font = `bold 13px ${font}`;
    ctx.fillText(t('hud.anxiety').toUpperCase(), bx + 4, by + 1);
    // estamina: se vacía al correr y se rellena sola al parar
    const sy = by + 22, sh = 12, sfrac = p.stamina / STAMINA.max;
    ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(bx - 2, sy - 2, bw + 4, sh + 4);
    ctx.fillStyle = 'rgba(255,255,255,0.14)'; ctx.fillRect(bx, sy, bw, sh);
    // al quedarse sin estamina la barra parpadea en naranja, para que se note
    ctx.fillStyle = p.agotado && Math.sin(this.time * 10) > 0 ? '#ff9b3d' : ESTAMINA;
    ctx.fillRect(bx, sy, bw * sfrac, sh);
    ctx.fillStyle = '#fff'; ctx.font = `bold 11px ${font}`;
    ctx.shadowColor = '#000'; ctx.shadowBlur = 3;
    ctx.fillText(t('hud.stamina').toUpperCase(), bx + 4, sy);
    ctx.shadowBlur = 0;
    // habilidad
    this.renderAbility(ctx, bx, sy + 20, font);
    // nivel, cintas, monedas
    ctx.textAlign = 'right'; ctx.font = `bold 20px ${font}`;
    ctx.fillStyle = '#fff';
    ctx.shadowColor = '#000'; ctx.shadowBlur = 6;
    ctx.fillText(t('hud.level', { n: this.n }), VIEW_W - 18, 16);
    ctx.font = `16px ${font}`;
    ctx.fillText(`${t('hud.tapes')}: ${this.tapes} / ${this.level.items.filter((i) => i.type === 'tape').length}`, VIEW_W - 18, 44);
    ctx.fillStyle = '#ffd95a';
    ctx.fillText(`${t('hud.coins')}: ${this.cb.totalCoins()}`, VIEW_W - 18, 66);
    // en el pasillo de Drake: cuántos botones llevas (Elora: hay que pulsar los 5)
    const nb = this.level.buttons ? this.level.buttons.length : 0;
    if (nb > 1) {
      ctx.fillStyle = this.buttonPressed ? '#7dff9a' : '#ff8a8a';
      ctx.fillText(t('hud.buttons', { n: this.botonesPulsados, total: nb }), VIEW_W - 18, 88);
    }
    // mensajes
    ctx.textAlign = 'center';
    let yy = VIEW_H - 40;
    if (this.nearButton) { ctx.font = `bold 20px ${font}`; ctx.fillStyle = '#ffe36b'; ctx.fillText(t('hud.pressButton'), VIEW_W / 2, yy); yy -= 30; }
    else if (this.nearNpc) { ctx.font = `bold 20px ${font}`; ctx.fillStyle = '#ffe36b'; ctx.fillText(t('hud.talkTarda'), VIEW_W / 2, yy); yy -= 30; }
    this.renderMessages(ctx, yy, font);
    ctx.restore();
  }

  renderAbility(ctx, x, y, font) {
    const p = this.player;
    ctx.font = `bold 15px ${font}`;
    if (this.ch.ability === 'oct') {
      const name = t('ability.oct.name');
      if (this.freeze > 0) { ctx.fillStyle = '#9fe8ff'; ctx.fillText(`${name}: ${Math.ceil(this.freeze)}s`, x, y); }
      else if (p.cooldown > 0) { ctx.fillStyle = '#a99db3'; ctx.fillText(t('hud.abilityWait', { name, s: Math.ceil(p.cooldown) }), x, y); }
      else { ctx.fillStyle = '#ffe36b'; ctx.fillText(t('hud.abilityReady', { name }), x, y); }
    } else if (this.ch.ability === 'gek') {
      const name = t('ability.gek.name');
      if (p.cooldown > 0) { ctx.fillStyle = '#a99db3'; ctx.fillText(t('hud.abilityWait', { name, s: Math.ceil(p.cooldown) }), x, y); }
      else { ctx.fillStyle = '#ffe36b'; ctx.fillText(t('hud.abilityReady', { name }), x, y); }
    } else if (this.ch.ability === 'drake') {
      const name = t('ability.drake.name');
      if (p.fly > 0) { ctx.fillStyle = '#ffb070'; ctx.fillText(`${name}: ${Math.ceil(p.fly)}s`, x, y); }
      else if (p.cooldown > 0) { ctx.fillStyle = '#a99db3'; ctx.fillText(t('hud.abilityWait', { name, s: Math.ceil(p.cooldown) }), x, y); }
      else { ctx.fillStyle = '#ffe36b'; ctx.fillText(t('hud.abilityReady', { name }), x, y); }
    } else if (this.ch.ability === 'hoppy') {
      const name = t('ability.hoppy.name');
      if (p.supercarrera > 0) { ctx.fillStyle = '#ffd36b'; ctx.fillText(`${name}: ${Math.ceil(p.supercarrera)}s`, x, y); }
      else if (p.cooldown > 0) { ctx.fillStyle = '#a99db3'; ctx.fillText(t('hud.abilityWait', { name, s: Math.ceil(p.cooldown) }), x, y); }
      else { ctx.fillStyle = '#ffe36b'; ctx.fillText(t('hud.abilityReady', { name }), x, y); }
    } else if (this.ch.ability === 'jely') {
      const name = t('ability.jely.name');
      if (this.flood > 0) { ctx.fillStyle = '#8fd4ff'; ctx.fillText(`${name}: ${Math.ceil(this.flood)}s`, x, y); }
      else if (p.cooldown > 0) { ctx.fillStyle = '#a99db3'; ctx.fillText(t('hud.abilityWait', { name, s: Math.ceil(p.cooldown) }), x, y); }
      else { ctx.fillStyle = '#ffe36b'; ctx.fillText(t('hud.abilityReady', { name }), x, y); }
    } else if (this.ch.ability === 'tarda') {
      const name = t('ability.tarda.name');
      const quedan = ` (${p.tunUsos}/${ABILITIES.tarda.usos})`;   // las bolitas que le quedan en este pasillo
      if (p.tun > 0) { ctx.fillStyle = '#c9a3f0'; ctx.fillText(`${name}: ${Math.ceil(p.tun)}s` + quedan, x, y); }
      else if (p.tunUsos <= 0) { ctx.fillStyle = '#a99db3'; ctx.fillText(t('hud.tunNo', { name }), x, y); }
      else if (p.cooldown > 0) { ctx.fillStyle = '#a99db3'; ctx.fillText(t('hud.abilityWait', { name, s: Math.ceil(p.cooldown) }) + quedan, x, y); }
      else { ctx.fillStyle = '#ffe36b'; ctx.fillText(t('hud.abilityReady', { name }) + quedan, x, y); }
    } else if (this.ch.ability === 'draila' || this.ch.ability === 'katy') {
      const name = t('ability.' + this.ch.ability + '.name');
      if (p.cooldown > 0) { ctx.fillStyle = '#a99db3'; ctx.fillText(t('hud.abilityWait', { name, s: Math.ceil(p.cooldown) }), x, y); }
      else { ctx.fillStyle = '#ffe36b'; ctx.fillText(t('hud.abilityReady', { name }), x, y); }
    } else if (this.ch.ability === 'chop') {
      const name = t('ability.chop.name');
      if (p.nariz > 0) { ctx.fillStyle = '#7dff9a'; ctx.fillText(`${name}: ${Math.ceil(p.nariz)}s`, x, y); }
      else { ctx.fillStyle = '#a99db3'; ctx.fillText(t('hud.narizEspera', { name }), x, y); }
    } else if (this.ch.ability === 'carot') {
      ctx.fillStyle = '#ffe36b';
      ctx.fillText(t('ability.carot.name'), x, y);
    }
  }

  renderMessages(ctx, yy, font) {
    ctx.font = `18px ${font}`;
    ctx.textAlign = 'center';
    const maxW = VIEW_W - 80;
    for (let i = this.messages.length - 1; i >= 0; i--) {
      const m = this.messages[i];
      ctx.fillStyle = `rgba(255,255,255,${Math.min(1, m.ttl)})`;
      // partir en líneas si el texto es largo
      const lines = [];
      let cur = '';
      for (const w of m.text.split(' ')) {
        const test = cur ? cur + ' ' + w : w;
        if (ctx.measureText(test).width > maxW && cur) { lines.push(cur); cur = w; } else cur = test;
      }
      if (cur) lines.push(cur);
      for (let k = lines.length - 1; k >= 0; k--) { ctx.fillText(lines[k], VIEW_W / 2, yy); yy -= 26; }
    }
  }

  heart(ctx, x, y, s) {
    ctx.beginPath();
    ctx.moveTo(x, y + s * 0.9);
    ctx.bezierCurveTo(x - s * 1.2, y, x - s * 0.6, y - s * 0.9, x, y - s * 0.3);
    ctx.bezierCurveTo(x + s * 0.6, y - s * 0.9, x + s * 1.2, y, x, y + s * 0.9);
    ctx.fill();
  }
}
