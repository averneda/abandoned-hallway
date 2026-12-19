import { recordPasillos, recordEnCabeza, ponerRecordEnCabeza, apuntarPasillo, RELIQUIAS } from './config.js';
import { maxHearts, horaSkins, ahoraJuego, skinsListas, NAVIDAD, ADVIENTO, fechaNavidad, ARBOL, horaRopa, ropaLista, modoMovil, ponerModoMovil, TRINKETS, huecosTrinkets, precioSubir, nivelMaxDe, barraDe, DIARIOS } from './config.js';
// Pantallas en HTML por encima del juego: menú, personajes, diálogo, pausa, fin, continuar.

import { t, getLang, setLang } from './i18n.js';
import { drawTrinket } from './trinkets.js';
import { CHARACTERS, drawCharacter, SKINS, skinsDe, conSkin, characterById, TARDA_GRIS, FICHA_POSE } from './characters.js';
import { PAD_ACTIONS } from './input.js';
import { TapePlayer, grabacionDeCinta } from './tapes.js';
import { music } from './music.js';
import { casillas, estadoCasilla, textoDia, hoyJuego } from './adviento.js';
import { cancionLobby } from './lobby.js';
import { minSeg } from './almohadas.js';
import { drawCuervo } from './cuervo.js';
import { lienzoReliquia } from './reliquias.js';
import { ADORNOS, SECCIONES, PUNTAS, adorno, drawAdorno, drawPunta, drawArbolCompleto, puedeIr, esGrande, puntosNuevos, TAM_ADORNO, MACETAS_ORDEN, drawMaceta } from './adornos.js';

// ---- nombres de las cintas (Elora): quien juega puede ponerle nombre a cada cinta; se guarda en
// el navegador. Si no le pone ninguno, sale el de siempre ('tape.G.name' en src/i18n.js, o "Cinta").
// Las cintas no van numeradas (Elora).
const TAPE_NAMES_KEY = 'holeway.tapeNames';
function savedTapeNames() { try { return JSON.parse(localStorage.getItem(TAPE_NAMES_KEY) || '{}') || {}; } catch (e) { return {}; } }
function setTapeName(n, name) {
  const all = savedTapeNames();
  const limpio = String(name || '').trim().slice(0, 40);
  if (limpio) all[n] = limpio; else delete all[n];
  try { localStorage.setItem(TAPE_NAMES_KEY, JSON.stringify(all)); } catch (e) { /* sin guardar */ }
}
// (las cintas con la misma grabación se llaman igual: el nombre y el texto van con la grabación, 'tape.G')
function defaultTapeName(n) { const k = 'tape.' + (grabacionDeCinta(n) || n) + '.name'; const v = t(k); return v === k ? t('tapes.item', { n }) : v; }
export function tapeName(n) { return savedTapeNames()[n] || defaultTapeName(n); }

// La huella del código secreto del 3D (Elora; código nuevo de noviembre de 2026, el de antes se olvidó).
// Mira las mayúsculas, como lo escribió Elora (solo la D de 3D en mayúscula).
const CODIGO_3D = 'a2a89abb';
// La huella del código del pasillo 50 (Elora): te lleva directo al pasillo de Drake (index.html?pasillo=50).
// Este sí mira las mayúsculas (Elora): todo en minúscula menos la P de pasillo.
const CODIGO_P50 = '39138241';
// La huella del código del modo Navidad (Elora): el lobby de Navidad (árbol y calendario) y el reno gratis.
// Mira las mayúsculas, como lo escribió Elora.
const CODIGO_NAVIDAD = 'e3b0eab2';
// La huella del código del modo online (Elora): abre la pantalla «JUEGO ONLINE». Mira las mayúsculas.
const CODIGO_ONLINE = '2dcf3ed7';
// La huella del código del modo pijama (Elora; también vale escrito con holeway/hallway y pijama/pijamas).
const CODIGO_PIJAMA = new Set(['a9e7a80e', 'f4ae3cc7', 'a35c150d', 'a7f5d55a', 'a64e4d24', '2443bff5', '2a22be4a', '8db173bb', 'db61d337', '9eff940c']);
// La huella del código de la actualización de los Bloodies (Elora): con él salen ya los Bloodies especiales, que
// llegarán al juego con una actualización. Las mayúsculas dan igual; vale también con holeway/hallway,
// actualozacion y bloodys/bloodies.
const CODIGO_BLOODIES = new Set(["d79e5401", "e03eef76", "484794fd", "f216695c", "cb0d3d07", "19d7bd9c", "bdca8f9f", "27af3136", "b011cf6", "d7bfe55f", "f96cab5e", "c598b999", "55102586", "dd6bc0af", "32409fae", "eb92e629", "60c07718", "b9fbfd71", "9f0a442c", "ac22f6d7", "1739ee51", "b231df86", "59576b4d", "a45a6bec", "36671c47", "d85165dc", "59c80bdf", "e62a6c76", "ae605341", "b3a2f7b6", "d13bc43d", "c57c049c", "bf4a75bc", "f13774dd", "929907a8", "db1042cb"]);
// La huella del código de la perrita (Elora): con él sale la perrita en la tienda, gratis, para jugar con ella.
// Las mayúsculas dan igual; vale también con holeway/hallway/holway, con «abandonned» y con o sin «the».
const CODIGO_PERRITA = new Set(["806e4c8c", "a1af03f9", "ff50ebb", "7cacf996", "468e33aa", "ebdbce3f", "c9dcca40", "19fd005d", "430093fa", "9bc2de2f", "df2a46f1", "30981934", "a7fa9ddc", "1e84c8e9", "c19c3522", "174be807"]);
// La huella del código de los trinkets (Elora): los trinkets serán una actualización futura; hasta entonces, solo con
// este código. Las mayúsculas dan igual; vale también con holeway/hallway/holway, «abandonned», catgames y trinket.
const CODIGO_TRINKETS = new Set(["67b916c4","6a8cd8df","adcb003e","21c19df9","5a452b33","e96eb392","5f634767","f5d7972e","dd5fcaf6","16d13a81","1a658d04","b761711f","7317bc98","6217907b","7a14ceea","fa276fdd","322b77a6","334189f1","36072154","4e5b7daf","76dc481d","6d335dfc","c995910d","dd0246ac","543919b4","17165f8f","7a95b08e","f80f9d89","e558b3ee","57882969","1bc560ac","c2ff3857"]);
// La huella del código de las chispitas (Elora): lo que se siente al coger algo (chispitas y rareza) sale más adelante;
// hasta entonces, solo con este código. Las mayúsculas dan igual; vale con holeway/hallway/holway y «abandonned».
const CODIGO_RARO = new Set(["3df6aa82","567b6ea3","cb7ce28c","1df8b746","3354b3c","af76241d","d9104e72","ea8d3944"]);
// La huella del código de la Súper actualización Cat Games (Elora). Las mayúsculas
// y las tildes dan igual; vale junto o separado, con catgames y con abandoned holeway/hallway delante.
const CODIGO_SUPER = new Set(["a7c1d382","1d15136c","dbc197c5","66bb7217","9cc1c231","5e8dc51a","9c583514","66093ecd","93b1736f","438d9a99","6c68e333","672bdcb3","81ef1b92","aa422c12","87690db4","dc23599b","65cb6f2b","5ea86caa","50e7bb7a","c723388c","877d0f72","f72ae83c","444aa275","fd3a8c27","9c7d3081","a56f8d8a","bc1a1be4","9e3b5afd","627737f","aa6f9569","b9290ee6","61241958","b5f91d31","1136b83b","d6293c8d","af1ff89e","d07de080","bcad7fd9","f9d8edf3","bc200d15","6e1bed7b","f772290b","43f1750a","6eb9c5da","591bcc6c","b64043d3","7b22ae53","6e811cb2","2de19832","d1406e54","942c3110","28075e96","a989f4c3","e2fe1ca1","912c2c57","efd3a9ec","9bacb30a","d61a9197","4d370f7d","4d3cafb","9f7fdc71","8d79a3a5","42d47c18","d9a9e894","aa7fedc2","607503ed","2d7b4f9","f150540c","d968b6b0","4374d646","f46c7040","f800e326","7278f6b3","ae07a071","116c9de7","b868725c","1c16865a","21adadc7","7e2b400d","ad68610b","eff7913c","20b0c8ba","fa08df27","93b2f0ed","e4f77feb","d38d3498","86d48dae","1d17387b","745c0029","e08d490f","9b68d57d","d6fb3a9","ea5a76dc","4656ab20","9e68da36","5a79ecc1","ccc82755","65519ca8","b86e6404","4579cbb2","d9faad7f","63fa0a37","9540c796","8f9ecb3e","ecfacb68","349c1c71","569463a5","bef3c18","b7dc2894","3f9c2dc2","959ea71e","db8b8800","c7bb2759","dd9b5873","a29ebb95","29487110","f1221e96","72a4b4c3","c1305ca1","26486c57","66bfb88f","bef01ee7","353ebae6","b5c11ae","59bfa418","99f82f61","6e7aa275","19f673c8","afb370a4","84f80e52","2683c9b1","54bcf065","e03a2258","e4cc6154","3183db02","67fb4ad3","93beb53","fc9a59b2","175d8732","82fb7554","4070516c","99041d8a","d371fc17","4f6e8afd","5570727b","a6e71a72","db4b913c","286b4b75","c5e4df27","bbe73b81","fa2be95f","b8e41697","37788f6","8f1dc91e","d2c0748","50dab1d1","33765805","ac012df8","44149f74","5bdac322","6419c9fe","621dc960","220cc4b9","e8066d53","7119de75","83091470","604d2df6","642d1fa3","bed82b81","80090fb7","d1fe4e6f","2245d47","7872f946","7f0f558e","c4fe39f8","c9ecdac1","d6964155","6f1fb6a8","3f202204","b4ecb9b2","42236811","af8e83c5","62708638","3b561c34","4d237962","29f22cb3","ead15d33","5949c12","2398f992","44f25734","2804374c","65bc8f6a","c78dab77","5dafd5d","3d04585b","4b1905d2","2c9a51c","23aa4e55","a9026787","601926e1","a3c1d17c","808c9f7a","f58ec667","9fd8f6ad","98c1c02b","763c3290","b21e4716","33a0dd43","c29ee221","733c2dd7","479d08bd","3a3b2869","86927e1c","55895be0","4a9d0d76","818fddf1","17908c25","cceb6498","b94aae14","8c8fef42","adce68c","992d302a","ba4cc6b7","cabf511d","1fdd079b","d67c71c0","8217cba6","fc8fdf33","8da865f1","f37c9f67","ec767d88","760d63e","4bf6212b","94522ff9","d9765f9f","7a0e79bc","518e3a","d9a9a4a7","8880856d","6f0e686b","5b1a2f31","78c264e5","43f96d8","a50bead4","661a4082","257fbdfd","ed107929","c9fb3c5c","3b243fa0","287fc2b6","f09881ca","896adfa4","17e83d3d","d30cf83f","f59889a9","b2cf72","a1b6283c","eed5e275","3c8a4c27","15b2f081","ce711f8b","628ae57b","a93055a","dd019d0a","d97130dc","71719f63","14984503","7d75cc82","975a94a2","6c719784","7181695a","7a9bf1d4","ee2eb10d","e9d7bb2f","56813ed9","20f79382","c7a0536c","864cd7c5","a60b3217","15f78231","5a35386e","6a246d70","ea3e62e9","d16002a3","47351a85","f05d14f6","806dc108","f5d50881","3299ffab","ed5d103d","7418e663","62bc4203","cb99c982","a258c3a2","6f18de84","edc5a2cb","3272963b","b09b7c9a","be3ca1ca","f8c5b41c","b60dfd7f","84eb7a37","b6323796","e38d9b3e","c90e1b68","558d8c71","aa8333a5","5fde0c18","b8b41894","608d9dc2","71b1f71e","fc7cf800","e8ac9759","318a2873","7eb20b95","4a39e110","4510ee96","c69384c3","c2084ca1","4739dc57","42d3088f","dfe18ee7","56302ae6","5f4ae1ae","35d2f418","bae99f61","c2697275","6de543c8","b08b60a4","a5e97e52","477539b1","a8abc065","3428f258","e5a45154","52754b02","bbea1ad3","a13db53","fd7249b2","35dbd732","d6ea4554","6161c16c","ecf2ed8a","2760cc17","50467afd","7661e27b","fad5ea72","dc23813c","29433b75","e4632f27","fd60b81","6c92d95f","94f76697","df8ad8f6","b00f391e","7f92f748","2cee01d1","5467c805","ccf29df8","98036f74","37ee1322","d680b9fe","3e311960","fe2014b9","8f7dd53","e380ce75","5f1c6470","813e9df6","851e8fa3","12c6fb81","5c1c5fb7","44653e6f","de37ad47","54864946","a000c58e","376529f8","a6002ac1","f787b155","901126a8","930ef204","910009b2","1e36b811","d07ff3c5","8361f638","8f44ec34","2936c962","4ae39cb3","3ec02d33","59836c12","2470e992","65e3c734","417874c","86adff6a","e87f1b77","59c9cd5d","1917a85b","6c0a75d2","56b8751c","77991e55","a9da5787","810a96e1"]);
// La huella del código de los diarios (Elora): hasta la Súper actualización, solo con él. Las mayúsculas y las tildes
// dan igual; vale con «diario» y con abandoned holeway/hallway o cat games delante.
const CODIGO_DIARIOS = new Set(["69732b4f","2f6034a6","d7298fd3","ee0dc33a","c3889c6d","26c73e6e","5011533f","d9fe2356","bdc7b7c3","724d3771","e5569518","602fe815","87d2a52c","f339b1d7","b9cfcab8","15273331","8f3102d8","15fdd2d5","4254edc2","c4cb7c05","2a43e0f6","72d71a47","617bc48e","a9f7ad8b","e083bed2","b06c5155","ae882c46","38fa4b5e","5ed89999","d187562a","1c031f83","1d16e022","848812ff","21da23c8","a674ca6b","f07c61fc","452922d9","f665bd10","d734b93d","e5d810c4","59b636df","5eb49b10","3c685849","341cd840","acd765ed","daa4824b","eacf1a","5df69607","56ff030a","554d7f7d","9232e73e","553a6ff7","7da366fe","de19b2fb","c79c48b7","9174a2be","65e6bdbb","bd251072","fd473d75","a47632e6","e733e967","5431ad2e","4a938dab","c030a419","7545ff50","954d977d","aa9efc94","178a3def","3c2a6b20","19e3a299","e64016d0","ef0095fd","f1bcafdc","3204ea47","4f5982a8","cb248201","1f3efae8","b68e5ca5","1e06dbcc","2cd944f7","7c431258","dbf050b0","9b2f9ae3","6313c664","63d74ad9","2c77f510","f5e2e13d","3a294fce","77be09c9","d2b65a9a"]);
// La huella del código de Crowel (Elora): con él, la tienda de Crowel sale todos los días, no solo el fin de semana (sus
// misiones siguen durando hasta que acaba el fin de semana). Las mayúsculas y las tildes dan igual; vale con «finde».
const CODIGO_CROWEL = new Set(["6571c06","7121cdc2","ece97e1d","22dd60ee","807f18ba","7c963025","30f6841f","83127abd","f41417c8","f150804d","1eb9e007","471d4e5a","adecaf","f0cbe30d","a17563b8","12df3ea9","8e6fef9b","b068448e","e477d248","e09fee28","ef44d05b","6afb14bc","3541bd24","e56b2cd7","bf5a8bf2","bd899da6","5787911","17f924ca","7734d0ce","a754ae49","20f17e3b","2729d011","4459532c","5e3fd8a9","37825d9b","d86b6e8e","fd8ceb58","4cd62ff8","cec0a8b","ceb4a8ec","2656d94","d73f8e27","6e39bc05","f9e3ac2f","c6bda712","9e577863","56b205e9","ec81c7b4","15b694ab","96c54c1","cb5f907c","4147295","5130de7f","78fe4b42","db28b854","2519e0ac","99f16aef","3b436dd8","f3259f78","5bf8910b","56c9d42a","f9b949ae","afe44da9","8eac8602","b97a576","40090b01","acbb5ee3","7df5e169","3c545234","a8ed8cc1","9ef47aa3","c2016e26","ef25d169","91882a5b","cf8bf74e","cfb8098f","fdb7bc6d","9640fe98","43ba16ee","3bf19aba","91d8d625","61c92eea","89b45c6e","261d1669","66e62d69","1558fe5b","5149b34e","5388dd8f","7f75786d","d3eff298","eda1caee","b3b1f6ba","15a9aa25","e386eaea","c763506e","40873269","dc740ff8","92b47318","d2fd052b","6ab1368c","f0f98eb4","4a70e1c7","167e94a5","3e444b4f","df2d28b2","7db52803","572ead09","90bc7a54","35b4d5b9","54ac8b6b","6ef6153e","cae9733f","bc80855d","76c439e8","77b54f5e","a06ba56a","e50780b5","9f2c2dda","3c8be29e","1031b339","8e4abe8c","fbaaa6b4","1f39a9c7","1ca6c8c0","ca8ded10","df3aa633","da1339f9","d54392ab","9cb7487e","c5dd4817","e258fa25","37a3da00","4fc1115a","b6ee051e","38ae02b9","68045692","a0d4c5c6","b0612b1","e513a3f3","20ea6739","258e6e64","5abfdd51","fd091af3","c929b556","69dee9de","57e9dcea","40b8df35","864c9d06","e09be0c2","6a15671d","45408ac7","bb9a5e15","da7b3710","43043305","f49d012f","787e7612","ff7f5fc7","ec83ad15","d9c29410","8f48b8e1","207a8c43","dbd14a46","db8040d0","2ae5bbe0","77398863","e75c4774","3a43cb4c","4aed600f","a8c7724a","ebf8d14e","f7e177c9","d48fef22","f095be16","aa060b21","ad450583","b6a85d89","5d4d53d4","b90df361","61f5a3c3","709748c6","a75dd7b0","38baa340","c413e143","95145044","e2fa41dc","ee4ea0bf","fdd038cd","4bc95187","b66cfada","b0e8701b","e8e8f871","e446470c"]);
// La huella del código del récord (Elora, 19-12-2026): pone tu récord de pasillos en 100, porque Elora llegó al pasillo
// 100 de verdad el día antes de que existiera el récord. Solo sube el récord (si ya es más alto, no lo baja).
const CODIGO_RECORD = new Set(["45fbc9db","d799c013","b4a8f207","237d9d18","ce10333e","7d5ee4d7","5f2b6dd7","82e8015b","ccf263c","e138c6b2","7706b154","edb64b6e","1b2dea78","b8ecd4d5","55d4f39f","4d0e1ce","35a3e2e4","c17cf7aa","2015deab","e7ddfd9","a609cde1","ff1b947d","10ae7515","f147dca2","350bb084","820ac6a1","f0a0dcbd","74d34755","799ee8e2","9e372844","dd736d53","385535db","99c0a05f","da9e1140","1e079fe6","38023ebf","b6c65aaf","c2a2b63","28b246f4","f23a9aea","7c849c5f","efff58cf","a93c0683","b430f814","9537030a","805b824b","68e20043","961feaf7","9aa6dc68","7e6e6bee","ee80289","ac14d155","8179fddd","ba4955fa","6ae6adc","88856279","45b6c845","4502a78d","1fad630a","d2fe178c"]);
function huellaCodigo(texto, mayusculas = false) {
  let n = texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  n = (mayusculas ? n : n.toLowerCase()).replace(/[^A-Za-z0-9]+/g, ' ').trim();
  let h = 0x811c9dc5;
  for (const c of n) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; }
  return h.toString(16);
}

export class UI {
  constructor(root, input) {
    this.root = root;
    this.input = input;
    this.keyHandler = null;
    this.navIndex = 0;
    window.addEventListener('keydown', (e) => { if (this.keyHandler) this.keyHandler(e); });
  }

  // ---- manejar las pantallas con el mando: la cruceta mueve la selección, A/Start la activa.
  // Se llama una vez por fotograma desde el bucle principal.
  padNavigate() {
    const input = this.input;
    if (!input) return;
    const items = [...this.root.querySelectorAll('button, .card, .dialog')].filter((el) => !el.closest('[inert]') && !el.disabled);
    if (!items.length) { this.navIndex = 0; return; }
    this.navIndex = Math.min(this.navIndex, items.length - 1);
    const d = input.padDirPressed;
    if (d.x || d.y) {
      const step = (d.y || d.x) > 0 ? 1 : -1;
      this.navIndex = (this.navIndex + step + items.length) % items.length;
    }
    for (let i = 0; i < items.length; i++) items[i].classList.toggle('padfocus', i === this.navIndex);
    // con el mando, lo elegido se enseña aunque esté más abajo (por ejemplo, en la columna de skins)
    if ((d.x || d.y) && items[this.navIndex] && items[this.navIndex].scrollIntoView) items[this.navIndex].scrollIntoView({ block: 'nearest' });
    if (input.padPressed.has('jump') || input.padPressed.has('interact')) {
      const el = items[this.navIndex];
      if (el) {
        el.click();
        // Nos "comemos" la pulsación: si no, la escena que se acaba de abrir
        // (una cinemática, un diálogo) la recibiría también y se saltaría sola.
        input.clear();
      }
    }
  }

  clear() {
    if (this.tapePlayer) { this.tapePlayer.parar(); this.tapePlayer = null; }
    if (this.reloj) { clearInterval(this.reloj); this.reloj = null; }
    this.root.innerHTML = ''; this.keyHandler = null; this.padTick = null; this.navIndex = 0;
  }

  el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  button(label, onClick, primary = false) {
    const b = this.el('button', primary ? 'primary' : '', label);
    b.onclick = () => {
      // Al pulsar con Enter o Espacio, la tecla no debe llegar también a la escena nueva.
      if (this.input) this.input.clear();
      onClick();
    };
    return b;
  }

  langRow(onChange) {
    const row = this.el('div', 'lang');
    row.appendChild(this.el('span', '', t('menu.language') + ':'));
    for (const l of ['es', 'en']) {
      const b = this.el('button', getLang() === l ? 'on' : '', l.toUpperCase());
      b.onclick = () => { setLang(l); onChange(); };
      row.appendChild(b);
    }
    return row;
  }

  // ---------------- menú principal
  // El título lo dibuja la escena Title en el canvas (el cartel de Elora);
  // aquí solo van los botones, abajo del todo.
  // pijama: el modo pijama secreto (Elora) = { activo(), cambiar(on) }
  showMenu({ onPlay, onPad, pijama, navidad, bloodies, perrita, trinkets, raro, superAct, diariosAct, crowelAct }) {
    this.clear();
    const otraVez = () => this.showMenu({ onPlay, onPad, pijama, navidad, bloodies, perrita, trinkets, raro, superAct, diariosAct, crowelAct });
    const s = this.el('div', 'screen titlemenu');
    s.appendChild(this.el('p', 'subtitle', t('menu.subtitle')));
    if (pijama && pijama.activo()) s.appendChild(this.el('p', 'pijama-badge', t('menu.pijama')));
    if (navidad && navidad.activo()) s.appendChild(this.el('p', 'pijama-badge navidad-badge', t('menu.navidad')));
    if (bloodies && bloodies.activo()) s.appendChild(this.el('p', 'pijama-badge bloodies-badge', t('menu.bloodies')));
    const row = this.el('div', 'row');
    const play = this.button(t('menu.play'), onPlay, true);
    row.append(play, this.button('⚙️ ' + t('menu.pad'), onPad), this.button('🔑 ' + t('code.button'), () => this.showCode(otraVez, pijama, navidad, bloodies, perrita, trinkets, raro, superAct, diariosAct, crowelAct)));
    s.appendChild(row);
    s.appendChild(this.langRow(otraVez));
    this.root.appendChild(s);
    const info = this.el('div', 'titleinfo');
    info.appendChild(this.el('div', '', t('menu.controls')));
    info.appendChild(this.el('div', '', t('menu.version')));
    this.root.appendChild(info);
    play.focus();
  }

  // ---------------- código secreto (Elora): con el código bueno se abre Abandoned Holeway en 3D (3d/).
  // Con el del pasillo 50 (Elora), vas directo al pasillo de Drake. Con el del modo pijama (Elora), las skins de pijama salen en la tienda de Tarda, gratis; se queda puesto
  // en este navegador hasta que se quita con el botón de aquí.
  // Los códigos no están escritos aquí (para que sigan siendo secretos): se compara su "huella".
  showCode(onBack, pijama, navidad, bloodies, perrita, trinkets, raro, superAct, diariosAct, crowelAct) {
    this.clear();
    const s = this.el('div', 'screen');
    s.appendChild(this.el('h2', '', '🔑 ' + t('code.title')));
    const campo = document.createElement('input');
    campo.type = 'text'; campo.id = 'codigo-secreto'; campo.autocomplete = 'off'; campo.spellcheck = false;
    // que el teclado de la tablet no ponga mayúsculas solo (el código del pasillo 50 las mira)
    campo.setAttribute('autocapitalize', 'none'); campo.setAttribute('autocorrect', 'off');
    campo.placeholder = t('code.placeholder'); campo.className = 'code-input';
    const nota = this.el('p', 'small note-inline', '');
    const probar = () => {
      const huella = huellaCodigo(campo.value);
      if (huellaCodigo(campo.value, true) === CODIGO_3D) {
        nota.textContent = t('code.ok');
        setTimeout(() => { location.href = '3d/'; }, 900);
      } else if (huellaCodigo(campo.value, true) === CODIGO_P50) {
        nota.textContent = t('code.p50');
        setTimeout(() => { location.href = location.pathname + '?pasillo=50'; }, 1200);
      } else if (huellaCodigo(campo.value, true) === CODIGO_ONLINE) {
        nota.textContent = t('code.onlineOk');
        setTimeout(() => this.showOnline(onBack), 900);
      } else if (navidad && CODIGO_NAVIDAD && huellaCodigo(campo.value, true) === CODIGO_NAVIDAD) {
        navidad.cambiar(true);
        nota.textContent = t('code.navidadOn');
        setTimeout(onBack, 1800);
      } else if (perrita && CODIGO_PERRITA.has(huella)) {
        perrita.cambiar(true);
        nota.textContent = t('code.perritaOn');
        setTimeout(onBack, 1800);
      } else if (CODIGO_RECORD.has(huella)) {
        apuntarPasillo(100);
        nota.textContent = t('code.recordOn');
        setTimeout(onBack, 1800);
      } else if (crowelAct && CODIGO_CROWEL.has(huella)) {
        crowelAct.cambiar(true);
        nota.textContent = t('code.crowelOn');
        setTimeout(onBack, 1800);
      } else if (diariosAct && CODIGO_DIARIOS.has(huella)) {
        diariosAct.cambiar(true);
        nota.textContent = t('code.diariosOn');
        setTimeout(onBack, 1800);
      } else if (superAct && CODIGO_SUPER.has(huella)) {
        superAct.cambiar(true);
        nota.textContent = t('code.superOn');
        setTimeout(onBack, 1800);
      } else if (raro && CODIGO_RARO.has(huella)) {
        raro.cambiar(true);
        nota.textContent = t('code.raroOn');
        setTimeout(onBack, 1800);
      } else if (trinkets && CODIGO_TRINKETS.has(huella)) {
        trinkets.cambiar(true);
        nota.textContent = t('code.trinketsOn');
        setTimeout(onBack, 1800);
      } else if (bloodies && CODIGO_BLOODIES.has(huella)) {
        bloodies.cambiar(true);
        nota.textContent = t('code.bloodiesOn');
        setTimeout(onBack, 1800);
      } else if (pijama && CODIGO_PIJAMA.has(huella)) {
        pijama.cambiar(true);
        nota.textContent = t('code.pijamaOn');
        setTimeout(onBack, 1800);
      } else {
        nota.textContent = t('code.wrong');
        nota.classList.remove('shake'); void nota.offsetWidth; nota.classList.add('shake');
      }
    };
    campo.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); probar(); } e.stopPropagation(); });
    const row = this.el('div', 'row');
    row.append(this.button(t('code.enter'), probar, true), this.button(t('code.back'), onBack));
    s.append(campo, row);
    if (pijama && pijama.activo()) {
      s.appendChild(this.button(t('code.pijamaOff'), () => { pijama.cambiar(false); this.toast(t('code.pijamaOffDone')); onBack(); }));
    }
    if (perrita && perrita.activo()) {
      s.appendChild(this.button(t('code.perritaOff'), () => { perrita.cambiar(false); this.toast(t('code.perritaOffDone')); onBack(); }));
    }
    if (crowelAct && crowelAct.activo()) {
      s.appendChild(this.button(t('code.crowelOff'), () => { crowelAct.cambiar(false); this.toast(t('code.crowelOffDone')); onBack(); }));
    }
    if (diariosAct && diariosAct.activo()) {
      s.appendChild(this.button(t('code.diariosOff'), () => { diariosAct.cambiar(false); this.toast(t('code.diariosOffDone')); onBack(); }));
    }
    if (superAct && superAct.activo()) {
      s.appendChild(this.button(t('code.superOff'), () => { superAct.cambiar(false); this.toast(t('code.superOffDone')); onBack(); }));
    }
    if (raro && raro.activo()) {
      s.appendChild(this.button(t('code.raroOff'), () => { raro.cambiar(false); this.toast(t('code.raroOffDone')); onBack(); }));
    }
    if (trinkets && trinkets.activo()) {
      s.appendChild(this.button(t('code.trinketsOff'), () => { trinkets.cambiar(false); this.toast(t('code.trinketsOffDone')); onBack(); }));
    }
    if (bloodies && bloodies.activo()) {
      s.appendChild(this.button(t('code.bloodiesOff'), () => { bloodies.cambiar(false); this.toast(t('code.bloodiesOffDone')); onBack(); }));
    }
    if (navidad && navidad.activo()) {
      s.appendChild(this.button(t('code.navidadOff'), () => { navidad.cambiar(false); this.toast(t('code.navidadOffDone')); onBack(); }));
    }
    s.appendChild(nota);
    this.root.appendChild(s);
    this.keyHandler = (e) => { if (e.code === 'Escape') onBack(); };
    campo.focus();
  }

  // ---------------- pasar la partida (Elora): de Safari a la app del iPhone, o a otro ordenador.
  // La partida es todo lo guardado con «holeway.»; se convierte en un código de texto para copiar y pegar.
  showPasarPartida({ onBack }) {
    this.clear();
    const s = this.el('div', 'screen opaque pasar');
    s.appendChild(this.el('h2', '', '💾 ' + t('pasar.title')));
    s.appendChild(this.el('p', 'small', t('pasar.help')));

    const nota = this.el('p', 'small', '');
    const caja = document.createElement('textarea');
    caja.className = 'code-input pasar-caja'; caja.rows = 3; caja.spellcheck = false;
    caja.setAttribute('autocapitalize', 'none'); caja.setAttribute('autocorrect', 'off');
    caja.placeholder = t('pasar.placeholder');
    caja.addEventListener('keydown', (e) => e.stopPropagation());

    const copiar = async () => {
      const datos = {};
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.startsWith('holeway.')) datos[k] = localStorage.getItem(k);
      }
      const codigo = 'HOLEWAY1:' + btoa(unescape(encodeURIComponent(JSON.stringify(datos))));
      caja.value = codigo;
      let ok = false;
      try { await navigator.clipboard.writeText(codigo); ok = true; } catch (e) { /* lo copiamos a mano */ }
      if (!ok) { caja.focus(); caja.select(); try { ok = document.execCommand('copy'); } catch (e) { ok = false; } }
      nota.textContent = ok ? '✅ ' + t('pasar.copiado') : t('pasar.copiaAMano');
      nota.style.color = ok ? '#6be07a' : '';
    };

    const cargar = () => {
      const txt = caja.value.trim().replace(/\s+/g, '');
      let datos = null;
      try {
        if (!txt.startsWith('HOLEWAY1:')) throw new Error('no');
        datos = JSON.parse(decodeURIComponent(escape(atob(txt.slice(9)))));
        if (!datos || typeof datos !== 'object') throw new Error('no');
      } catch (e) {
        nota.textContent = '❌ ' + t('pasar.malo'); nota.style.color = '#ffb3b8';
        nota.classList.remove('shake'); void nota.offsetWidth; nota.classList.add('shake');
        return;
      }
      if (!confirm(t('pasar.seguro'))) return;
      const viejas = [];
      for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith('holeway.')) viejas.push(k); }
      for (const k of viejas) localStorage.removeItem(k);
      for (const [k, v] of Object.entries(datos)) if (k.startsWith('holeway.') && typeof v === 'string') localStorage.setItem(k, v);
      nota.textContent = '✅ ' + t('pasar.cargado'); nota.style.color = '#6be07a';
      setTimeout(() => location.reload(), 900);
    };

    const fila = this.el('div', 'row');
    fila.append(this.button('📋 ' + t('pasar.copiar'), copiar, true), this.button('📥 ' + t('pasar.cargar'), cargar));
    s.append(caja, fila, nota, this.button(t('code.back'), onBack));
    this.root.appendChild(s);
    this.keyHandler = (e) => { if (e.code === 'Escape') onBack(); };
  }

  // ---------------- configurar el mando USB
  // input: el objeto Input, para leer los botones que se aprietan y guardar el mapeo.
  showPadSetup({ input, onClose }) {
    this.clear();
    const s = this.el('div', 'screen opaque pad');
    // Ajustes (Elora: antes «Configurar mando»): el modo móvil y, debajo, el mando
    s.appendChild(this.el('h2', '', '⚙️ ' + t('ajustes.title')));
    const movilTxt = () => '📱 ' + t('ajustes.movil') + ': ' + (modoMovil() ? '✅ ' + t('ajustes.si') : '❌ ' + t('ajustes.no'));
    const movil = this.button(movilTxt(), () => { ponerModoMovil(!modoMovil()); movil.textContent = movilTxt(); });
    s.appendChild(movil);
    s.appendChild(this.el('p', 'small', t('ajustes.movilAyuda')));
    // el récord de pasillos encima de la cabeza, en el lobby (Elora); si no, solo sale en la tienda de Tarda
    const recTxt = () => '🏆 ' + t('ajustes.record') + ': ' + (recordEnCabeza() ? '✅ ' + t('ajustes.si') : '❌ ' + t('ajustes.no'));
    const rec = this.button(recTxt(), () => { ponerRecordEnCabeza(!recordEnCabeza()); rec.textContent = recTxt(); });
    s.appendChild(rec);
    s.appendChild(this.el('p', 'small', t('ajustes.recordAyuda')));
    s.appendChild(this.el('h3', '', '🎮 ' + t('pad.title')));
    const status = this.el('p', 'small', '');
    s.appendChild(status);
    s.appendChild(this.el('p', 'small', t('pad.help')));

    const rows = this.el('div', 'padrows');
    let waitingFor = null; // acción que está esperando un botón
    const note = this.el('p', 'small note-inline', '');

    const rowEls = PAD_ACTIONS.map((action) => {
      const row = this.el('div', 'padrow');
      const name = this.el('div', 'padname', t('action.' + action));
      const val = this.el('div', 'padval', '');
      const btn = this.button(t('pad.change'), () => {
        waitingFor = waitingFor === action ? null : action;
        note.textContent = waitingFor ? t('pad.waiting') : '';
        refresh();
      });
      row.append(name, val, btn);
      rows.appendChild(row);
      return { action, row, val, btn };
    });
    s.appendChild(rows);
    s.appendChild(note);

    const bottom = this.el('div', 'row');
    bottom.append(
      this.button(t('pad.close'), onClose, true),
      this.button(t('pad.reset'), () => { input.resetPadMap(); waitingFor = null; note.textContent = ''; refresh(); }),
      this.button('💾 ' + t('pasar.title'), () => this.showPasarPartida({ onBack: () => this.showPadSetup({ input, onClose }) })),
    );
    s.appendChild(bottom);
    this.root.appendChild(s);

    const refresh = () => {
      const pad = input.getPad();
      status.textContent = pad ? t('pad.connected', { name: (pad.id || '').slice(0, 40) }) : t('pad.none');
      status.style.color = pad ? '#6be07a' : '#ffb3b8';
      for (const r of rowEls) {
        const b = input.padMap[r.action];
        r.val.textContent = b == null ? t('pad.unset') : t('pad.button', { n: b });
        r.row.classList.toggle('waiting', waitingFor === r.action);
        // se ilumina cuando aprietas ese botón, para ver que responde
        r.row.classList.toggle('active', b != null && input.rawDown.has(b));
      }
    };
    refresh();

    // Mientras la pantalla está abierta, miramos el mando en cada fotograma.
    this.padTick = () => {
      if (waitingFor) {
        const b = [...input.rawPressed][0];
        if (b != null) {
          // si ese botón ya era de otra acción, se la quitamos
          const prev = PAD_ACTIONS.find((a) => a !== waitingFor && input.padMap[a] === b);
          if (prev) { input.setPadButton(prev, null); note.textContent = t('pad.taken', { name: t('action.' + prev) }); }
          else note.textContent = '';
          input.setPadButton(waitingFor, b);
          waitingFor = null;
        }
      }
      refresh();
    };

    this.keyHandler = (e) => {
      if (e.code === 'Escape') { if (waitingFor) { waitingFor = null; note.textContent = ''; refresh(); } else onClose(); }
    };
  }

  // ---------------- tienda de Tarda: elegir personaje o comprarlo con monedas (se abre encima del lobby)
  // Arriba, todos los personajes en fila; abajo, la ficha del que está señalado: la ficha de Elora
  // (su foto) con los parámetros escritos en el lado derecho, que ella dejó en blanco para eso.
  // secretos: los personajes que aún no salen en la tienda (Drake, hasta escapar del pasillo 50: Elora)
  // skins (modo pijama, Elora): { elegida(id), elegir(ch, skin) } o nada si el modo pijama no está puesto
  showShop({ unlocked, coins, current, focusId, onChoose, onBuy, onClose, secretos, skins }) {
    const LISTA = CHARACTERS.filter((c) => !(c.secreto && !unlocked.has(c.id) && secretos && secretos.has(c.id)));
    this.clear();
    const s = this.el('div', 'screen dim shop');
    const head = this.el('div', 'shop-head');
    head.append(this.el('h2', '', t('shop.title')), this.el('p', 'coins', '🪙 ' + t('select.coins', { n: coins })));
    s.appendChild(head);

    const roster = this.el('div', 'roster');
    const ficha = this.el('div', 'ficha');
    const actions = this.el('div', 'row');
    const note = this.el('p', 'small note-inline', '');
    let focus = Math.max(0, LISTA.findIndex((c) => c.id === (focusId || current.id)));

    const activate = (ch) => {
      if (unlocked.has(ch.id)) { onChoose(ch); return; }
      if (ch.price == null) { note.textContent = t('shop.specialNote'); return; }   // Drake: no se compra con monedas
      if (coins >= ch.price) { onBuy(ch); }
      else { note.textContent = t('select.notEnough', { n: ch.price - coins }); note.classList.add('shake'); setTimeout(() => note.classList.remove('shake'), 400); }
    };

    const cardEls = LISTA.map((ch, i) => {
      const locked = !unlocked.has(ch.id);
      const c = this.el('div', 'card mini' + (locked ? ' locked' : '') + (ch.id === current.id ? ' current' : ''));
      const cv = document.createElement('canvas'); cv.width = 64; cv.height = 64;
      const cx = cv.getContext('2d'); cx.translate(32, 40); cx.scale(1.5, 1.5);
      drawCharacter(cx, skins ? conSkin(ch, skins.elegida(ch.id)) : ch, 0, 0, 'down', 0, 0, false);
      c.appendChild(cv);
      c.appendChild(this.el('div', 'name', (locked ? '🔒 ' : '') + ch.name));
      // ratón: pasar por encima enseña la ficha (solo con ratón de verdad: en el móvil, tocar
      // también "pasa por encima" y elegiría o compraría al primer toque).
      // Tocar/clic: la primera vez enseña la ficha, la segunda elige.
      c.onpointerenter = (e) => { if (e.pointerType === 'mouse') { focus = i; refresh(); } };
      c.onclick = () => { if (focus === i) activate(ch); else { focus = i; refresh(); } };
      roster.appendChild(c);
      return c;
    });

    const refresh = () => {
      const ch = LISTA[focus];
      cardEls.forEach((c, i) => c.classList.toggle('focus', i === focus));
      note.textContent = '';
      this.fillFicha(ficha, ch);
      this.fillSkins(panelSkins, ch, skins, () => {
        // al cambiar de skin, se redibuja su cartita de arriba
        const cv = cardEls[focus].querySelector('canvas'), cx = cv.getContext('2d');
        cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, cv.width, cv.height);
        cx.translate(32, 40); cx.scale(1.5, 1.5);
        drawCharacter(cx, conSkin(ch, skins.elegida(ch.id)), 0, 0, 'down', 0, 0, false);
        refresh();
      });
      actions.innerHTML = '';
      const locked = !unlocked.has(ch.id);
      let label;
      if (ch.id === current.id) label = t('shop.current');
      else if (!locked) label = t('select.choose');
      else if (ch.price == null) label = '🔒 ' + t('shop.special');
      else label = '🔒 ' + t('shop.buy', { n: ch.price });
      const main = this.button(label, () => activate(ch), true);
      if (ch.id === current.id) main.disabled = true;
      actions.append(main, this.button(t('shop.close'), onClose));
    };

    // la ficha y, a su derecha, las skins del personaje (solo en el modo pijama)
    const medio = this.el('div', 'shop-medio');
    const panelSkins = this.el('div', 'skins-panel');
    medio.append(ficha, panelSkins);
    s.append(roster, medio, actions, note);
    this.root.appendChild(s);
    refresh();
    this.keyHandler = (e) => {
      if (e.code === 'ArrowRight') { focus = (focus + 1) % LISTA.length; refresh(); }
      else if (e.code === 'ArrowLeft') { focus = (focus + LISTA.length - 1) % LISTA.length; refresh(); }
      else if (e.code === 'Enter' || e.code === 'Space') { e.preventDefault(); activate(LISTA[focus]); }
      else if (e.code === 'Escape') onClose();
    };
  }

  // Las skins de un personaje en la tienda (modo pijama, Elora): una cartita por skin con el personaje
  // vestido así; la que lleva puesta, marcada. En el modo pijama son gratis, y las de Navidad, con el modo Navidad.
  fillSkins(box, ch, skins, onChange) {
    box.innerHTML = '';
    const lista = skins ? skinsDe(ch.id).filter((k) => skins.disponible(k, ch.id) && skins.puede(ch.id, k)) : [];
    box.classList.toggle('hidden', !lista.length);
    box.classList.toggle('muchas', lista.length >= 2);   // con tres cartitas o más, más pequeñitas para que quepan
    if (!lista.length) return;
    box.appendChild(this.el('div', 'skins-titulo', t('skins.title')));
    const puesta = skins.elegida(ch.id) || null;
    // desde que salen las skins (Elora: domingo 15 de noviembre, 16:00) se compran con monedas; en el modo pijama, gratis.
    // Para no comprar sin querer: el primer toque pregunta «¿Comprar?» y el segundo compra.
    const tiene = (skin) => !skin || skins.tiene(ch.id, skin);
    for (const skin of [null, ...lista]) {
      const c = this.el('div', 'card skin' + (skin === puesta ? ' current' : ''));
      const cv = document.createElement('canvas'); cv.width = 80; cv.height = 80;
      const cx = cv.getContext('2d'); cx.translate(40, 52); cx.scale(2, 2);
      drawCharacter(cx, conSkin(ch, skin), 0, 0, 'down', 0, 0, false);
      c.appendChild(cv);
      const nombre = skin ? SKINS[skin].emoji + ' ' + t('skins.' + skin) : '👕 ' + t('skins.normal');
      c.appendChild(this.el('div', 'name', nombre));
      // el mini comentario de esa skin para este personaje (Elora: los de la fiesta de pijamas)
      const kFrase = skin ? 'skins.frase.' + skin + '.' + ch.id : null, frase = kFrase ? t(kFrase) : '';
      if (frase && frase !== kFrase) c.appendChild(this.el('div', 'skin-frase', '💬 ' + frase));
      const precio = skin ? SKINS[skin].personajes[ch.id].price : 0;
      const etiqueta = skin === puesta ? t('skins.puesta') : !skin ? '' : skins.gratis(skin, ch.id) ? t('skins.free') : tiene(skin) ? '' : t('skins.precio', { n: precio });
      const pie = this.el('div', 'skin-precio', etiqueta);
      c.appendChild(pie);
      if (skin && SKINS[skin].personajes[ch.id].provisional) c.title = t('skins.prueba');
      c.onclick = () => {
        if (skin === puesta) return;
        if (tiene(skin)) { skins.elegir(ch, skin); onChange(); return; }
        if (skins.monedas() < precio) { pie.textContent = t('skins.faltan', { n: precio - skins.monedas() }); return; }
        if (c.dataset.preguntado) { skins.comprar(ch, skin, precio); return; }
        c.dataset.preguntado = '1'; pie.textContent = t('skins.comprar', { n: precio });
      };
      box.appendChild(c);
    }
  }

  // Rellena la ficha de un personaje: la foto de Elora si la hay, o una ficha de papel con su dibujo.
  // En el lado derecho van sus parámetros (Velocidad, Cordura, Sigilo, de 0 a 100) y su habilidad.
  fillFicha(box, ch) {
    box.innerHTML = '';
    if (ch.ficha) {
      // Elora (11-11-2026): en vez de su dibujo, sale el personaje del juego con la pose de su foto (FICHA_POSE).
      // De la foto se queda la parte de la derecha: su nombre escrito a mano y el cuadro donde van los números.
      const cv = this.el('canvas', 'ficha-foto');
      cv.setAttribute('aria-label', ch.name);
      const img = new Image();
      img.onload = () => {
        cv.width = img.naturalWidth; cv.height = img.naturalHeight;
        const x = cv.getContext('2d'), W = cv.width, H = cv.height;
        x.drawImage(img, 0, 0);
        const corte = W * Math.max(0.3, ((ch.fichaCuadro ? ch.fichaCuadro.left : 60) - 4) / 100);
        x.fillStyle = '#ffffff'; x.fillRect(0, 0, corte, H);
        // el suelo, como la raya que pinta Elora en sus fichas
        x.strokeStyle = '#8a8580'; x.lineWidth = Math.max(2, H / 320);
        x.beginPath(); x.moveTo(0, H * 0.9); x.quadraticCurveTo(corte / 2, H * 0.87, corte, H * 0.9); x.stroke();
        const fp = FICHA_POSE[ch.id] || {};
        const k = Math.min(H * 0.8 / 46, corte / 64);
        x.save(); x.translate(corte / 2, H * 0.9 - 12 * k); x.scale(k, k);
        drawCharacter(x, characterById(ch.id), 0, 0, 'down', 0, 0, false, { ...(fp.pose ? { pose: fp.pose } : {}), skate: !!fp.skate });
        x.restore();
      };
      img.src = ch.ficha;
      box.appendChild(cv);
    } else {
      box.appendChild(this.paperFicha(ch));
    }
    const side = this.el('div', 'ficha-datos');
    // el cuadro que dejó Elora en su ficha (en % de la ficha); si no hay, el de style.css
    if (ch.fichaCuadro) for (const k of ['left', 'top', 'right', 'bottom']) side.style[k] = ch.fichaCuadro[k] + '%';
    // la especie y los corazones que tiene (Elora)
    const esp = this.el('div', 'ficha-especie', ch.species[getLang()] || ch.species.es);
    esp.appendChild(this.el('span', 'ficha-corazones', ' ' + '❤'.repeat(maxHearts(ch))));
    esp.title = t('stat.hearts', { n: maxHearts(ch) });
    side.appendChild(esp);
    for (const [stat, key] of [['velocidad', 'stat.speed'], ['cordura', 'stat.sanity'], ['sigilo', 'stat.stealth'], ['resistencia', 'stat.endurance']]) {
      const v = ch.stats ? ch.stats[stat] : 50;
      const row = this.el('div', 'ficha-stat');
      const bar = this.el('div', 'ficha-barra ' + stat);
      const fill = this.el('div', 'ficha-relleno'); fill.style.width = v + '%';
      bar.appendChild(fill);
      row.append(this.el('span', 'ficha-nombre', t(key)), bar, this.el('span', 'ficha-num', String(v)));
      side.appendChild(row);
    }
    const hab = this.el('div', 'ficha-habilidad');
    hab.append(this.el('b', '', t('stat.ability') + ': '),
      document.createTextNode(ch.ability ? t('select.ability.' + ch.ability) : t('stat.abilityPending')));
    side.appendChild(hab);
    box.appendChild(side);
  }

  // Ficha de papel para los personajes que aún no tienen la suya dibujada por Elora:
  // el mismo formato que las suyas (dibujo a la izquierda, raya, nombre arriba a la derecha).
  paperFicha(ch) {
    const cv = document.createElement('canvas');
    cv.className = 'ficha-foto';
    cv.width = 700; cv.height = 500;
    const x = cv.getContext('2d');
    x.fillStyle = '#f1eee7'; x.fillRect(0, 0, 700, 500);
    x.strokeStyle = '#5a5a5a'; x.lineWidth = 2;
    x.beginPath(); x.moveTo(405, 0); x.lineTo(395, 500); x.stroke();
    x.beginPath(); x.moveTo(0, 445); x.quadraticCurveTo(200, 420, 395, 440); x.stroke();
    x.save(); x.translate(200, 330); x.scale(7, 7);
    drawCharacter(x, ch, 0, 0, 'down', 0, 0, false);
    x.restore();
    x.fillStyle = '#3a3a3a'; x.font = 'bold 56px "Comic Sans MS", "Chalkboard SE", "Segoe Print", "Segoe UI", sans-serif';
    x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText(ch.name.toUpperCase(), 550, 70);
    return cv;
  }

  // ---------------- ver una grabación directamente (index.html?cinta=N, ver-cinta.bat): un botón grande para
  // empezar (los navegadores no dejan sonar nada hasta que se pulsa algo) y, al volver, onExit().
  showTapeDirect(n, onExit) {
    this.clear();
    const s = this.el('div', 'screen opaque');
    s.appendChild(this.el('h2', '', '📼 ' + t('tapes.title')));
    s.appendChild(this.button(t('tapes.play'), () => this.playTape(n, null, onExit), true));
    this.root.appendChild(s);
    this.keyHandler = (e) => { if (e.code === 'Enter' || e.code === 'Space') { e.preventDefault(); this.playTape(n, null, onExit); } };
  }

  // ---------------- la tele: ver la grabación de una cinta (src/tapes.js). Al volver, otra vez la estantería
  // (o onExit(), si se vino directamente).
  playTape(n, back, onExit) {
    this.clear();
    music.stop();
    const s = this.el('div', 'screen tv');
    const cv = document.createElement('canvas'); cv.width = 960; cv.height = 600; cv.className = 'tv-canvas';
    const row = this.el('div', 'row');
    const player = new TapePlayer(cv, n, () => { again.classList.remove('hidden'); });
    const salir = () => { player.parar(); this.tapePlayer = null; if (onExit) { onExit(); return; } music.play(cancionLobby()); this.showTapes(back); };
    const again = this.button(t('tapes.again'), () => { player.parar(); this.playTape(n, back, onExit); });
    again.classList.add('hidden');
    row.append(again, this.button(t('tapes.back'), salir, true));
    s.append(cv, row);
    this.root.appendChild(s);
    this.tapePlayer = player;
    this.keyHandler = (e) => { if (e.code === 'Escape' || e.code === 'KeyE') salir(); };
  }

  // ---------------- la caja de cintas del lobby: las cintas que has depositado en la tienda de Tarda
  // (Elora). Aquí se ven, se les pone nombre y se pueden recuperar (vuelven al inventario).
  // opts: { caja: [números de cinta], onRecover(n), onClose }
  showTapes(opts) {
    const { caja, onRecover, onClose } = opts;
    this.clear();
    const s = this.el('div', 'screen dim');
    s.appendChild(this.el('h2', '', t('tapes.boxTitle')));
    s.appendChild(this.el('p', '', caja.length ? t('tapes.boxCount', { n: caja.length }) : t('tapes.boxEmpty')));
    if (caja.length) {
      const list = this.el('div', 'tapes');
      for (const i of caja) {
        const row = this.el('div', 'tape');
        // el nombre de la cinta: el que le ponga quien juega (Elora) o, si no, el de siempre
        const nombre = this.el('div', 'tape-name', '📼 ' + tapeName(i));
        row.appendChild(nombre);
        const grab = grabacionDeCinta(i);
        const key = 'tape.' + (grab || i);
        const text = t(key);
        row.appendChild(this.el('div', 'tape-text', text === key ? t('tapes.placeholder') : text));
        // si la cinta ya tiene grabación, se puede ver en la tele (src/tapes.js)
        const botones = this.el('div', 'tape-buttons');
        if (grab) botones.appendChild(this.button(t('tapes.play'), () => this.playTape(grab, opts)));
        botones.appendChild(this.button(t('tapes.rename'), () => {
          // se cambia el nombre ahí mismo: Enter guarda, Esc deja el que tenía; vacío = el de siempre
          const campo = document.createElement('input');
          campo.className = 'tape-input'; campo.maxLength = 40;
          campo.value = savedTapeNames()[i] || ''; campo.placeholder = defaultTapeName(i);
          const guardar = () => { setTapeName(i, campo.value); this.showTapes(opts); };
          campo.addEventListener('keydown', (e) => {
            e.stopPropagation();
            if (e.key === 'Enter') guardar();
            else if (e.key === 'Escape') this.showTapes(opts);
          });
          campo.addEventListener('blur', guardar);
          nombre.replaceChildren('📼 ', campo);
          campo.focus();
        }));
        // recuperarla: vuelve al inventario (Elora)
        botones.appendChild(this.button(t('tapes.recover'), () => { onRecover(i); }));
        row.appendChild(botones);
        list.appendChild(row);
      }
      s.appendChild(list);
    }
    s.appendChild(this.button(t('shop.close'), onClose, true));
    this.root.appendChild(s);
    // (si se está escribiendo el nombre de una cinta, las teclas son para escribir, no para cerrar)
    this.keyHandler = (e) => { if (e.target && e.target.tagName === 'INPUT') return; if (e.code === 'Escape' || e.code === 'KeyE') onClose(); };
  }

  // ---------------- la tienda de Tarda (Elora, 18-12-2026: «que se parezca al menú ONLINE»): a la izquierda, Tarda
  // saludando detrás de su mostrador con el papel y el boli; a la derecha, los botones. (Antes era su dibujo de la
  // tienda con las franjas: assets/sprites/tienda/tienda.webp, que se queda guardado.)
  // «📔 Diarios» solo sale con la Súper actualización Cat Games (onDiarios).
  showTarda({ onDeposit, onCharacters, onTrinkets, onPuntas, onDiarios, onVender, onClose }) {
    this.clear();
    const s = this.el('div', 'screen opaque online tienda-menu');
    s.appendChild(this.el('h2', 'online-titulo', t('shop.tiendaTitulo')));
    if (recordPasillos() > 0) s.appendChild(this.el('p', 'tienda-record', '🏆 ' + t('shop.record', { n: recordPasillos() })));   // tu récord (Elora)
    const cuerpo = this.el('div', 'online-cuerpo');
    const cv = document.createElement('canvas'); cv.width = 360; cv.height = 300; cv.className = 'online-dibujo';
    this.dibujarTienda(cv.getContext('2d'));
    const botones = this.el('div', 'online-botones');
    const ops = [this.button('📼 ' + t('shop.deposit'), onDeposit, true), this.button('🧍 ' + t('shop.characters'), onCharacters, true)];
    if (onTrinkets) ops.push(this.button(t('shop.trinkets'), onTrinkets, true));
    if (onPuntas) ops.push(this.button(t('shop.puntas'), onPuntas, true));
    if (onDiarios) ops.push(this.button('📔 ' + t('shop.diarios'), onDiarios, true));
    if (onVender) ops.push(this.button('💰 ' + t('shop.vender'), onVender, true));   // las reliquias de Crowel (Elora)
    botones.append(...ops);
    cuerpo.append(cv, botones);
    const cerrar = this.button(t('shop.close'), onClose);
    ops.push(cerrar);
    s.append(cuerpo, cerrar);
    this.root.appendChild(s);
    ops[0].focus();
    const paso = (k) => { const i = ops.indexOf(document.activeElement); ops[(i + k + ops.length) % ops.length].focus(); };
    this.keyHandler = (e) => {
      if (e.code === 'ArrowDown' || e.code === 'ArrowRight') { e.preventDefault(); paso(1); }
      else if (e.code === 'ArrowUp' || e.code === 'ArrowLeft') { e.preventDefault(); paso(-1); }
      else if (e.code === 'Escape' || e.code === 'KeyE') onClose();
    };
  }

  // Tarda saludando detrás del mostrador de madera, con su papel y su boli (como en el dibujo de la tienda de Elora)
  dibujarTienda(x) {
    x.clearRect(0, 0, 360, 300);
    x.save(); x.translate(180, 150); x.scale(3.2, 3.2);
    drawCharacter(x, { ...characterById('tarda'), ...TARDA_GRIS }, 0, 0, 'down', 0, 0, false, { alta: true, saluda: true });
    x.restore();
    // el mostrador
    x.fillStyle = '#b67a45'; x.fillRect(20, 168, 320, 132);
    x.fillStyle = '#9a6538'; x.fillRect(20, 168, 320, 10);
    x.strokeStyle = '#4a3a2e'; x.lineWidth = 3; x.strokeRect(20, 168, 320, 132);
    x.strokeStyle = 'rgba(74,58,46,0.35)'; x.lineWidth = 2;
    for (const yy of [206, 240, 274]) { x.beginPath(); x.moveTo(24, yy); x.lineTo(336, yy); x.stroke(); }
    // el papel y el boli encima
    x.save(); x.translate(110, 172); x.rotate(-0.08);
    x.fillStyle = '#f6eed8'; x.fillRect(-34, -18, 68, 30);
    x.strokeStyle = '#7a7068'; x.lineWidth = 1.5; x.strokeRect(-34, -18, 68, 30);
    x.strokeStyle = '#9a9088';
    for (let i = 0; i < 3; i++) { x.beginPath(); x.moveTo(-26, -10 + i * 8); x.quadraticCurveTo(0, -12 + i * 8, 26, -9 + i * 8); x.stroke(); }
    x.restore();
    x.save(); x.translate(160, 170); x.rotate(-0.5);
    x.fillStyle = '#3b3b40'; x.fillRect(-20, -3, 36, 6);
    x.fillStyle = '#c9c9cf'; x.beginPath(); x.moveTo(16, -3); x.lineTo(23, 0); x.lineTo(16, 3); x.closePath(); x.fill();
    x.restore();
    // una caja de cintas y un cuaderno (los diarios) en el otro lado
    x.fillStyle = '#5a4a3c'; x.fillRect(238, 146, 64, 26);
    x.fillStyle = '#2b2b31'; for (let k = 0; k < 3; k++) x.fillRect(244 + k * 19, 140, 15, 10);
    x.fillStyle = '#8c2f3a'; x.fillRect(206, 156, 26, 16); x.fillStyle = '#f4ead2'; x.fillRect(208, 158, 22, 3);
  }

  // ---------------- los diarios (Elora; Súper actualización): las páginas que te has encontrado en los pasillos.
  // Las que te faltan salen como «???». tienes: los ids de las páginas que tienes.
  // Primero, un botón por cada diario (Elora): «Diario de Oct», «Diario de Carot»…, con cuántas páginas tienes; si
  // aún no tienes ninguna de ese diario, sale como «???». Al pulsarlo, sus páginas (verticales). quien: el diario abierto.
  showDiarios({ tienes, onBack, quien = null, pagina = 0 }) {
    this.clear();
    const s = this.el('div', 'screen opaque diarios');
    const quienes = [...new Set(DIARIOS.paginas.map((p) => p.quien))];
    if (!quien) {
      s.appendChild(this.el('h2', 'online-titulo', '📔 ' + t('diarios.titulo')));
      s.appendChild(this.el('p', 'small', t('diarios.cuantas', { n: tienes.length, total: DIARIOS.paginas.length })));
      const botones = this.el('div', 'online-botones');
      for (const q of quienes) {
        const suyas = DIARIOS.paginas.filter((p) => p.quien === q), mias = suyas.filter((p) => tienes.includes(p.id)).length;
        const b = mias
          ? this.button('📔 ' + t('diarios.de', { quien: q }) + '  ·  ' + mias + ' / ' + suyas.length, () => this.showDiarios({ tienes, onBack, quien: q }), true)
          : this.button('❓ ???', () => this.toast(t('diarios.ninguna')), true);
        botones.appendChild(b);
      }
      s.append(botones, this.button(t('code.back'), onBack));
      this.root.appendChild(s);
      const primero = botones.querySelector('button'); if (primero) primero.focus();
      this.keyHandler = (e) => { if (e.code === 'Escape' || e.code === 'KeyE') onBack(); };
      return;
    }
    // dentro de un diario, las páginas de una en una, como un diario de verdad (Elora): se pasan con ◀ ▶; la que aún no
    // tienes sale en blanco con «???» y «Aún no tienes esta página. ¡Sigue buscando!»
    const volver = () => this.showDiarios({ tienes, onBack });
    const suyas = DIARIOS.paginas.filter((p) => p.quien === quien).sort((x, y) => x.pagina - y.pagina);
    if (pagina >= suyas.length) pagina = 0;
    const pg = suyas[pagina];
    s.appendChild(this.el('h2', 'online-titulo', '📔 ' + t('diarios.de', { quien })));
    const fila = this.el('div', 'diario-fila');
    const ir = (k) => this.showDiarios({ tienes, onBack, quien, pagina: (pagina + k + suyas.length) % suyas.length });
    const atras = this.button('◀', () => ir(-1)); atras.className = 'diario-flecha';
    const alante = this.button('▶', () => ir(1)); alante.className = 'diario-flecha';
    if (suyas.length < 2) { atras.disabled = true; alante.disabled = true; }
    const hoja = this.el('div', 'diario-hoja grande');
    if (tienes.includes(pg.id)) {
      hoja.appendChild(this.el('p', 'diario-quien', t('diarios.pagina', { quien: pg.quien, n: pg.pagina })));
      hoja.appendChild(this.el('p', 'diario-texto', pg.texto[getLang()] || pg.texto.es));
    } else {
      hoja.classList.add('falta');
      hoja.appendChild(this.el('p', 'diario-interrogantes', '???'));
      hoja.appendChild(this.el('p', 'diario-sigue', t('diarios.sigue')));
    }
    fila.append(atras, hoja, alante);
    s.append(fila, this.el('p', 'small', t('diarios.numero', { n: pagina + 1, total: suyas.length })), this.button(t('code.back'), volver, true));
    this.root.appendChild(s);
    this.keyHandler = (e) => {
      if (e.code === 'ArrowLeft') { e.preventDefault(); ir(-1); }
      else if (e.code === 'ArrowRight') { e.preventDefault(); ir(1); }
      else if (e.code === 'Escape' || e.code === 'KeyE') volver();
    };
  }

  // ---------------- depositar cintas (Elora): salen todas las del inventario en orden; se marcan las
  // que quieras y el botón "Depositar" pregunta antes de dejarlas en la caja.
  showDeposit({ inventario, onDeposit, onBack }) {
    this.clear();
    const s = this.el('div', 'screen dim');
    s.appendChild(this.el('h2', '', t('deposit.title')));
    const marcadas = new Set();
    const boton = this.button('', () => preguntar(), true);
    const pintarBoton = () => { boton.textContent = t('deposit.button', { n: marcadas.size }); boton.disabled = marcadas.size === 0; };
    if (!inventario.length) {
      s.appendChild(this.el('p', '', t('deposit.empty')));
    } else {
      s.appendChild(this.el('p', '', t('deposit.help')));
      const list = this.el('div', 'tapes');
      for (const i of inventario) {
        const fila = this.el('button', 'tape tape-pick');
        fila.setAttribute('aria-pressed', 'false');
        const marca = this.el('span', 'tape-check', '');
        fila.append(marca, this.el('span', 'tape-name', '📼 ' + tapeName(i)));
        fila.onclick = () => {
          if (marcadas.has(i)) marcadas.delete(i); else marcadas.add(i);
          const on = marcadas.has(i);
          fila.classList.toggle('on', on); fila.setAttribute('aria-pressed', String(on));
          marca.textContent = on ? '✓' : '';
          pintarBoton();
        };
        list.appendChild(fila);
      }
      s.appendChild(list);
    }
    const fila = this.el('div', 'row');
    if (inventario.length) fila.appendChild(boton);
    fila.appendChild(this.button(t('tapes.back'), onBack));
    s.appendChild(fila);
    pintarBoton();
    // el aviso: ¿seguro/segura? (en la caja se pueden recuperar)
    const preguntar = () => {
      if (!marcadas.size) return;
      const capa = this.el('div', 'aviso-fondo');
      const caja = this.el('div', 'aviso');
      caja.appendChild(this.el('p', 'aviso-texto', t('deposit.confirm')));
      caja.appendChild(this.el('p', 'aviso-nota', t('deposit.confirmNote')));
      const si = this.button(t('deposit.yes'), () => onDeposit([...marcadas].sort((a, b) => a - b)), true);
      const no = this.button(t('deposit.no'), () => { capa.remove(); this.keyHandler = teclas; boton.focus(); });
      const r = this.el('div', 'row'); r.append(si, no);
      caja.appendChild(r); capa.appendChild(caja); this.root.appendChild(capa);
      // mientras está el aviso, el mando solo ve sus dos botones
      s.inert = true;
      const quitarInert = () => { s.inert = false; };
      no.addEventListener('click', quitarInert);
      si.focus();
      this.navIndex = 0;
      this.keyHandler = (e) => { if (e.code === 'Escape') no.click(); };
    };
    this.root.appendChild(s);
    const teclas = (e) => { if (e.code === 'Escape') onBack(); };
    this.keyHandler = teclas;
  }

  // ---------------- cinemática (solo botón de saltar y nota)
  showIntro({ onSkip }) {
    this.clear();
    const corner = this.el('div', 'corner');
    corner.appendChild(this.button(t('intro.skip'), onSkip));
    this.root.appendChild(corner);
    this.root.appendChild(this.el('div', 'note', t('intro.note')));
  }

  // ---------------- diálogo (Tarda explicando)
  showDialogue(lines, onDone) {
    this.clear();
    let i = 0;
    const box = this.el('div', 'dialog');
    const who = this.el('div', 'who', t('dialog.guide'));
    const text = this.el('div', 'text', lines[0]);
    const next = this.el('div', 'next', t('dialog.next'));
    box.append(who, text, next);
    const advance = () => {
      i++;
      if (i >= lines.length) { this.clear(); onDone(); }
      else text.textContent = lines[i];
    };
    box.onclick = advance;
    this.root.appendChild(box);
    this.keyHandler = (e) => { if (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyE') { e.preventDefault(); advance(); } };
  }

  // ---------------- pausa
  // confirmar: un texto que se pregunta antes de salir (Elora: en un pasillo, «¿Seguro…?», para no perderlo sin querer)
  // trinkets: { puestos, nivel(id) } para el botón TRINKETS de la pausa (Elora), o null si no hay trinkets
  showPause({ onResume, onMenu, menuLabel, confirmar, trinkets }) {
    this.clear();
    const otraVez = () => this.showPause({ onResume, onMenu, menuLabel, confirmar, trinkets });
    const s = this.el('div', 'screen dim');
    s.appendChild(this.el('h2', '', t('pause.title')));
    const r = this.button(t('pause.resume'), onResume, true);
    s.appendChild(r);
    if (trinkets) s.appendChild(this.button(t('pause.trinkets'), () => this.showTrinketsPausa({ ...trinkets, onBack: otraVez })));
    s.appendChild(this.button(t(menuLabel || 'pause.menu'), confirmar ? () => this.showSeguro({ texto: confirmar, onSi: onMenu, onNo: otraVez }) : onMenu));
    this.root.appendChild(s);
    r.focus();
    this.keyHandler = (e) => { if (e.code === 'Escape' || e.code === 'KeyP') onResume(); };
  }

  // Los trinkets que llevas, con su nivel y su barrita, desde la pausa del pasillo (Elora). Solo para mirar.
  showTrinketsPausa({ puestos, nivel, onBack }) {
    this.clear();
    const s = this.el('div', 'screen dim trinkets');
    s.appendChild(this.el('h2', '', t('pause.trinketsTitulo')));
    if (!puestos.length) s.appendChild(this.el('p', '', t('pause.trinketsNinguno')));
    const fila = this.el('div', 'cards trinkets-fila');
    for (const id of puestos) {
      const c = this.el('div', 'trinket-tarjeta current');
      const cv = document.createElement('canvas'); cv.width = 128; cv.height = 128; cv.className = 'trinket-dibujo';
      const cx = cv.getContext('2d'); cx.translate(64, 64); cx.scale(1.15, 1.15); drawTrinket(cx, id);
      c.appendChild(cv);
      c.appendChild(this.el('div', 'name', t('trinket.' + id)));
      const nv = nivel(id), tope = nv.nivel >= nivelMaxDe(id), lleno = nv.barra >= barraDe(id);
      c.appendChild(this.el('div', 'trinket-nivel', t('trinkets.nivel', { n: nv.nivel })));
      const barra = this.el('div', 'trinket-barra' + (lleno || tope ? ' llena' : ''));
      const dentro = this.el('div', 'trinket-barra-dentro'); dentro.style.width = (tope ? 100 : 100 * nv.barra / barraDe(id)) + '%';
      barra.append(dentro, this.el('span', 'trinket-barra-txt', tope ? t('trinkets.tope') : nv.barra + ' / ' + barraDe(id)));
      c.appendChild(barra);
      if (lleno && !tope) c.appendChild(this.el('div', 'ability', t('pause.trinketsLleno')));
      fila.appendChild(c);
    }
    s.appendChild(fila);
    const v = this.button(t('puntas.back'), onBack, true);
    s.appendChild(v);
    this.root.appendChild(s);
    v.focus();
    this.keyHandler = (e) => { if (e.code === 'Escape' || e.code === 'KeyP') onBack(); };
  }

  // ¿Seguro? Sí / No. Lo elegido primero es «No», para que no se salga sin querer (Elora)
  showSeguro({ texto, onSi, onNo }) {
    this.clear();
    const s = this.el('div', 'screen dim');
    s.appendChild(this.el('h2', '', '⚠️ ' + t('seguro.titulo')));
    s.appendChild(this.el('p', '', texto));
    const fila = this.el('div', 'row');
    const no = this.button('❌ ' + t('seguro.no'), onNo, true);
    fila.append(no, this.button('✅ ' + t('seguro.si'), onSi));
    s.appendChild(fila);
    this.root.appendChild(s);
    no.focus();
    this.keyHandler = (e) => { if (e.code === 'Escape' || e.code === 'KeyP') onNo(); };
  }

  // ---------------- fin de partida
  showGameOver({ reason, level, tapes, coins, onRetry, onMenu }) {
    this.clear();
    const s = this.el('div', 'screen opaque');
    s.appendChild(this.el('h1', '', t('over.title')));
    s.appendChild(this.el('p', '', t(reason === 'anxiety' ? 'over.anxiety' : 'over.hearts')));
    s.appendChild(this.el('p', 'small', t('over.stats', { n: level, tapes, coins })));
    const row = this.el('div', 'row');
    const r = this.button(t('over.retry'), onRetry, true);
    row.append(r, this.button(t('over.menu'), onMenu));
    s.appendChild(row);
    this.root.appendChild(s);
    r.focus();
  }

  // ---------------- ¿continuar o salir?
  showContinue({ level, tapes, coins, onContinue, onExit }) {
    this.clear();
    const s = this.el('div', 'screen opaque');
    s.appendChild(this.el('h2', '', t('cont.title', { n: level })));
    s.appendChild(this.el('p', '', t('cont.text', { tapes, coins })));
    const row = this.el('div', 'row');
    const c = this.button(t('cont.yes'), onContinue, true);
    row.append(c, this.button(t('cont.no'), onExit));
    s.appendChild(row);
    this.root.appendChild(s);
    c.focus();
  }

  // Aviso breve entre niveles (nuevo personaje) sin pantalla completa.
  // ---------------- la pantalla «JUEGO ONLINE» (dibujo de Elora, assets/referencias/online/juego-online.webp):
  // a la izquierda, Tarda contenta detrás de una mesa con manchas de sangre y walkie-talkies y una radio encima;
  // a la derecha, Crear sala, Unirse a una sala y Amigos (que abre Ver amigos e Invitar amigos). Se abre con el
  // código del modo online. Todavía no conecta con nada: el modo online está por hacer [PENDIENTE].
  // ---------------- la guerra de almohadas (Elora): al tocar el montón sale esta pantalla en vez del juego
  // directamente. Arriba, tus récords (tiempo, Bloodies eliminados y jugadores eliminados, para el online);
  // y los botones JUGAR y ONLINE (más adelante).
  showAlmohadas({ record, onJugar, onClose }) {
    this.clear();
    const s = this.el('div', 'screen dim almohadas-menu');
    s.appendChild(this.el('h2', 'alm-titulo', '🛏️ ' + t('alm.titulo')));
    const rec = this.el('div', 'alm-records');
    rec.appendChild(this.el('p', 'alm-rec-titulo', '🏆 ' + t('alm.menu.records')));
    rec.appendChild(this.el('p', 'alm-rec', t('alm.menu.tiempo', { t: minSeg(record.tiempo || 0) })));
    rec.appendChild(this.el('p', 'alm-rec', t('alm.menu.bloodies', { n: record.bloodies || 0 })));
    rec.appendChild(this.el('p', 'alm-rec', t('alm.menu.jugadores', { n: record.jugadores || 0 })));
    s.appendChild(rec);
    const jugar = this.button('▶ ' + t('alm.menu.jugar'), onJugar, true);
    jugar.classList.add('alm-boton');
    const nota = this.el('p', 'small note-inline online-nota', '');
    const online = this.button('🌐 ' + t('alm.menu.online'), () => { nota.textContent = '📻 ' + t('alm.menu.pronto'); nota.classList.remove('shake'); void nota.offsetWidth; nota.classList.add('shake'); });
    online.classList.add('alm-boton', 'alm-online');
    const botones = this.el('div', 'alm-botones');
    botones.append(jugar, online);
    s.append(botones, nota, this.button(t('code.back'), onClose));
    this.root.appendChild(s);
    jugar.focus();
    this.keyHandler = (e) => { if (e.code === 'Escape') onClose(); };
  }

  // Crowel, el cuervo de las misiones (Elora): sale los fines de semana y habla abriendo el pico. Las misiones, muy pronto.
  showCuervo({ misiones, onDar, onClose }) {
    this.clear();
    const s = this.el('div', 'screen opaque online cuervo-menu');
    s.appendChild(this.el('h2', 'online-titulo', '🐦‍⬛ CROWEL'));
    const cuerpo = this.el('div', 'online-cuerpo');
    const cv = document.createElement('canvas'); cv.width = 300; cv.height = 300; cv.className = 'online-dibujo cuervo-dibujo';
    const x = cv.getContext('2d');
    const lado = this.el('div', 'online-botones');
    const texto = this.el('p', 'cuervo-texto', '');
    const frase = t('cuervo.hola');
    let i = 0, t0 = performance.now();
    const pinta = () => {
      if (!cv.isConnected) return;
      const ahora = (performance.now() - t0) / 1000;
      if (i < frase.length) { i = Math.min(frase.length, Math.floor(ahora * 32)); texto.textContent = frase.slice(0, i); }
      const habla = i < frase.length ? (Math.sin(ahora * 16) + 1) / 2 : 0;
      x.clearRect(0, 0, 300, 300); x.save(); x.translate(150, 210); x.scale(8, 8);
      drawCuervo(x, 0, 0, 'down', ahora * 1.2, { habla, sinSuelo: true }); x.restore();
      requestAnimationFrame(pinta);
    };
    requestAnimationFrame(pinta);
    const nota = this.el('p', 'small note-inline online-nota', '');
    const botonMisiones = this.button('📜 ' + t('cuervo.misiones'), () => this.showMisionesCrowel({ misiones, onDar, onBack: () => this.showCuervo({ misiones, onDar, onClose }) }), true);
    lado.append(texto, botonMisiones, nota);
    cuerpo.append(cv, lado);
    s.append(cuerpo, this.button(t('shop.close'), onClose));
    this.root.appendChild(s);
    botonMisiones.focus();
    this.keyHandler = (e) => { if (e.code === 'Escape' || e.code === 'KeyE') onClose(); };
  }

  // Las misiones de Crowel (Elora): cada una con lo que pide, cuánto llevas, el premio (una reliquia) y el botón para
  // dárselo. Duran hasta que acaba el fin de semana; las cintas de la caja de Tarda hay que recuperarlas antes.
  showMisionesCrowel({ misiones, onDar, onBack }) {
    this.clear();
    const s = this.el('div', 'screen opaque online cuervo-menu');
    s.appendChild(this.el('h2', 'online-titulo', '📜 ' + t('cuervo.misionesDe')));
    s.appendChild(this.el('p', 'small', '⏳ ' + t('cuervo.duran')));
    const lista = this.el('div', 'misiones-lista');
    for (const mi of misiones()) {
      const r = RELIQUIAS.find((x) => x.id === mi.premio);
      const card = this.el('div', 'mision' + (mi.hecha ? ' hecha' : ''));
      card.appendChild(this.el('p', 'mision-pide', t('mision.' + mi.id, { n: mi.cantidad })));
      const barra = this.el('div', 'mision-barra'), dentro = this.el('div', 'mision-dentro');
      dentro.style.width = Math.min(100, (mi.tienes / mi.cantidad) * 100) + '%';
      barra.appendChild(dentro);
      card.append(barra, this.el('p', 'mision-cuenta', (mi.tipo === 'adorno' ? '🎄 ' : mi.tipo === 'pelos' ? '🩸 ' : mi.tipo === 'garras' ? '🐾 ' : mi.tipo === 'pelosCaty' ? '🐱 ' : mi.tipo === 'engranajes' ? '⚙️ ' : mi.tipo === 'alguitas' ? '🌿 ' : mi.id.startsWith('draila') ? '🐉 ' : mi.grabacion === 1 ? '🦎 ' : '🐰 ') + Math.min(mi.tienes, mi.cantidad) + ' / ' + mi.cantidad + (mi.enCaja ? '  ·  ' + t('cuervo.enCaja', { n: mi.enCaja }) : '')));
      const premio = this.el('p', 'mision-premio', '🎁 ');
      if (mi.tipo === 'adorno') premio.append(t('cuervo.segunAdorno'));
      if (r) { const cv = lienzoReliquia(r.id, 34); cv.className = 'reliquia-mini'; premio.append(cv, ' ' + t('reliquia.' + r.id) + ((mi.premioN || 1) > 1 ? ' × ' + mi.premioN : '')); }
      card.appendChild(premio);
      if (mi.hecha) card.appendChild(this.el('p', 'mision-hecha', '✅ ' + t('cuervo.hecha')));
      else {
        const nota = this.el('p', 'small note-inline', '');
        const dar = this.button(t('cuervo.dar'), () => {
          if (mi.tipo === 'adorno' && mi.enInventario >= 1) { this.showElegirAdorno({ mision: mi, onDar, onBack: () => this.showMisionesCrowel({ misiones, onDar, onBack }) }); return; }
          if (mi.enInventario >= mi.cantidad) {
            const premio = onDar(mi.id);
            if (premio) { this.toast('🐦‍⬛ ' + t('cuervo.gracias', { premio: t('reliquia.' + premio) + ((mi.premioN || 1) > 1 ? ' × ' + mi.premioN : '') })); this.showMisionesCrowel({ misiones, onDar, onBack }); }
          } else {
            nota.textContent = mi.tienes >= mi.cantidad ? t('cuervo.recupera', { n: mi.enCaja }) : t(mi.tipo === 'pelos' ? 'cuervo.faltanPelos' : mi.tipo === 'garras' ? 'cuervo.faltanGarras' : mi.tipo === 'pelosCaty' ? 'cuervo.faltanPelosCaty' : mi.tipo === 'adorno' ? 'cuervo.faltanAdorno' : mi.tipo === 'engranajes' ? 'cuervo.faltanEngranajes' : mi.tipo === 'alguitas' ? 'cuervo.faltanAlguitas' : 'cuervo.faltan', { n: mi.cantidad - mi.tienes });
            nota.classList.remove('shake'); void nota.offsetWidth; nota.classList.add('shake');
          }
        }, true);
        card.append(dar, nota);
      }
      lista.appendChild(card);
    }
    s.append(lista, this.button(t('code.back'), onBack));
    this.root.appendChild(s);
    const b = lista.querySelector('button'); if (b) b.focus();
    this.keyHandler = (e) => { if (e.code === 'Escape' || e.code === 'KeyE') onBack(); };
  }

  // La misión de Navidad de Crowel (Elora): eliges cuál de tus adornos le das; el regalo depende de sus puntos
  showElegirAdorno({ mision, onDar, onBack }) {
    this.clear();
    const s = this.el('div', 'screen opaque online cuervo-menu');
    s.appendChild(this.el('h2', 'online-titulo', '🎄 ' + t('cuervo.elegirAdorno')));
    s.appendChild(this.el('p', 'small', t('cuervo.elegirAyuda')));
    const fila = this.el('div', 'cards adornos-crowel');
    for (const a of mision.adornos) {
      const c = this.el('div', 'card reliquia-card');
      const cv = document.createElement('canvas'); cv.width = 120; cv.height = 120; cv.style.width = '60px'; cv.style.height = '60px';
      const x = cv.getContext('2d'); x.scale(2, 2); drawAdorno(x, a.id, 30, 30, 22, 0);
      c.append(cv, this.el('div', 'name', t('adorno.' + a.id)), this.el('div', 'small', '⭐ ' + a.puntos + '  ·  ' + t('vender.tienes', { n: a.k })));
      c.appendChild(this.button(t('cuervo.darEste'), () => {
        const regalo = onDar(mision.id, a.id);
        if (regalo) { this.toast('🐦‍⬛ ' + t('cuervo.gracias', { premio: t('reliquia.' + regalo) })); onBack(); }
      }, true));
      fila.appendChild(c);
    }
    s.append(fila, this.button(t('code.back'), onBack));
    this.root.appendChild(s);
    this.keyHandler = (e) => { if (e.code === 'Escape' || e.code === 'KeyE') onBack(); };
  }

  // Vender las reliquias de Crowel en la tienda de Tarda (Elora): cada una con lo que vale; se venden de una en una.
  showVender({ reliquias, monedas, onVender, onBack }) {
    this.clear();
    const s = this.el('div', 'screen opaque online');
    s.appendChild(this.el('h2', 'online-titulo', '💰 ' + t('vender.titulo')));
    s.appendChild(this.el('p', 'coins', '🪙 ' + t('select.coins', { n: monedas() })));
    const ids = RELIQUIAS.filter((r) => reliquias[r.id] > 0);
    if (!ids.length) s.appendChild(this.el('p', '', t('vender.nada')));
    const fila = this.el('div', 'cards');
    for (const r of ids) {
      const c = this.el('div', 'card reliquia-card');
      const dibujo = lienzoReliquia(r.id, 96); dibujo.className = 'reliquia-dibujo';   // el dibujo, no el emoji (Elora)
      c.append(dibujo, this.el('div', 'name', t('reliquia.' + r.id)),
        this.el('div', 'small', t('vender.tienes', { n: reliquias[r.id] })), this.el('div', 'price', '🪙 ' + r.valor));
      c.appendChild(this.button(t('vender.boton'), () => { onVender(r.id); this.toast('💰 +' + r.valor); this.showVender({ reliquias, monedas, onVender, onBack }); }, true));
      fila.appendChild(c);
    }
    s.append(fila, this.button(t('code.back'), onBack));
    this.root.appendChild(s);
    this.keyHandler = (e) => { if (e.code === 'Escape' || e.code === 'KeyE') onBack(); };
  }

  showOnline(onBack, amigos = false) {
    this.clear();
    const s = this.el('div', 'screen opaque online');
    s.appendChild(this.el('h2', 'online-titulo', t('online.title')));
    const cuerpo = this.el('div', 'online-cuerpo');
    const cv = document.createElement('canvas'); cv.width = 360; cv.height = 300; cv.className = 'online-dibujo';
    this.dibujarOnline(cv.getContext('2d'));
    const botones = this.el('div', 'online-botones');
    const nota = this.el('p', 'small note-inline online-nota', '');
    const pronto = () => { nota.textContent = '📻 ' + t('online.pronto'); nota.classList.remove('shake'); void nota.offsetWidth; nota.classList.add('shake'); };
    if (!amigos) {
      botones.append(
        this.button('🏠 ' + t('online.crear'), pronto, true),
        this.button('🚪 ' + t('online.unirse'), pronto, true),
        this.button('👫 ' + t('online.amigos'), () => this.showOnline(onBack, true), true));
    } else {
      botones.append(this.el('p', 'online-sub', '👫 ' + t('online.amigos')),
        this.button('👀 ' + t('online.verAmigos'), pronto, true),
        this.button('💌 ' + t('online.invitar'), pronto, true));
    }
    botones.appendChild(nota);
    cuerpo.append(cv, botones);
    s.append(cuerpo, this.el('p', 'small online-seguro', '🔒 ' + t('online.seguro')),
      this.button(t('code.back'), amigos ? () => this.showOnline(onBack) : onBack));
    this.root.appendChild(s);
    this.keyHandler = (e) => { if (e.code === 'Escape') (amigos ? this.showOnline(onBack) : onBack()); };
  }

  // Tarda detrás de la mesa con los walkie-talkies y la radio (como en el dibujo de Elora)
  dibujarOnline(x) {
    x.clearRect(0, 0, 360, 300);
    // Tarda, contenta, detrás de la mesa
    x.save(); x.translate(130, 150); x.scale(3.2, 3.2);
    drawCharacter(x, { ...characterById('tarda'), ...TARDA_GRIS }, 0, 0, 'down', 0, 0, false, { alta: true });
    x.restore();
    // la mesa, con manchas de sangre
    x.fillStyle = '#9a9aa3'; x.fillRect(20, 170, 320, 22);
    x.fillStyle = '#7d7d86'; x.fillRect(20, 192, 320, 8);
    x.fillRect(40, 200, 22, 95); x.fillRect(298, 200, 22, 95);
    x.fillStyle = '#9b1c26';
    for (const [mx, my, rx] of [[70, 180, 14], [190, 184, 10], [290, 178, 12], [50, 240, 6], [309, 260, 6]]) { x.beginPath(); x.ellipse(mx, my, rx, rx * 0.35, 0.2, 0, Math.PI * 2); x.fill(); }
    // los walkie-talkies y la radio encima de la mesa
    const walkie = (wx, c) => {
      x.fillStyle = '#3a3a42'; x.fillRect(wx, 138, 22, 34);
      x.strokeStyle = '#3a3a42'; x.lineWidth = 3; x.beginPath(); x.moveTo(wx + 16, 138); x.lineTo(wx + 18, 120); x.stroke();
      x.fillStyle = '#25252b'; x.beginPath(); x.arc(wx + 18, 119, 3, 0, Math.PI * 2); x.fill();
      x.fillStyle = c; x.fillRect(wx + 4, 143, 14, 8);
      x.fillStyle = '#5a5a64'; for (let k = 0; k < 3; k++) x.fillRect(wx + 4, 156 + k * 4, 14, 2);
    };
    walkie(215, '#f2d24a'); walkie(250, '#5fbf5a');
    x.fillStyle = '#4a4a54'; x.fillRect(282, 146, 52, 26);
    x.fillStyle = '#2b2b31'; x.beginPath(); x.arc(320, 159, 9, 0, Math.PI * 2); x.fill();
    x.fillStyle = '#d42a36'; for (let k = 0; k < 6; k++) { x.beginPath(); x.arc(290 + (k % 3) * 7, 152 + Math.floor(k / 3) * 9, 2.2, 0, Math.PI * 2); x.fill(); }
    x.strokeStyle = '#4a4a54'; x.lineWidth = 2; x.beginPath(); x.moveTo(330, 146); x.quadraticCurveTo(342, 130, 330, 118); x.stroke();
  }

  // ---------------- el calendario de Adviento (Elora): las 5 casillas grandes (21 a 25) y las 5 chiquitas
  // (26 a 30). Se abre la de hoy; las que se te pasaron se recuperan por 1.000 monedas (Elora).
  // estado: { abiertas: [fechas] }; onAbrir(cual, fecha?) abre la de hoy (o recupera esa fecha) y devuelve el
  // texto de lo que te dan; monedas(): las que tienes.
  // El cartel de las skins, de cerca (Elora: "que se pueda interactuar con el cartel y que te diga lo que va a
  // pasar más de cerca y con más información"): una ventana de madera con el reloj que cuenta (días, horas,
  // minutos y segundos), la información de las skins de pijama y los personajes en sombra (siluetas, como quería
  // Elora: es una sorpresa; los secretos, Drake y Chop, no salen).
  // Desde que salen (Elora): «¡Ya ha llegado el día de la fiesta de pijamas! ¡A pasarlo bien!» y las siluetas se destapan.
  showCartel({ onClose }) {
    this.clear();
    const fiesta = skinsListas();
    const fondo = this.el('div', 'screen dim cartel-fondo');
    const s = this.el('div', 'cartel-grande pijamas' + (fiesta ? ' fiesta' : ''));   // morado (Elora)
    // las letras grandes, decoradas con cosas de dormir: estrellas, una luna y zetas (Elora)
    const titulo = this.el('div', 'cartel-titulo-sueno');
    titulo.appendChild(this.el('h2', 'cartel-titulo', t(fiesta ? 'cartel.fiesta' : 'cartel.titulo')));
    for (const [cls, txt] of [['luna', '☾'], ['e1', '★'], ['e2', '✦'], ['e3', '★'], ['e4', '✦'], ['e5', '★'], ['zz', 'z Z']]) {
      const d = this.el('span', 'sueno ' + cls, txt); d.setAttribute('aria-hidden', 'true'); titulo.appendChild(d);
    }
    s.appendChild(titulo);
    s.appendChild(this.el('p', 'cartel-cuando', t(fiesta ? 'cartel.pasarlo' : 'cartel.cuando')));
    // hasta el estreno, el aviso de que la fiesta se mueve (Elora, 9-11-2026)
    if (!fiesta) s.appendChild(this.el('p', 'cartel-semueve', t('cartel.semueve')));
    const reloj = this.el('div', 'cartel-reloj');
    if (!fiesta) s.appendChild(reloj);
    const pintarReloj = () => {
      if (fiesta) return;
      const seg = Math.max(0, Math.ceil((horaSkins() - ahoraJuego()) / 1000));
      reloj.innerHTML = '';
      if (seg <= 0) { this.showCartel({ onClose }); return; }   // ¡las 16:00! la fiesta empieza con la ventana abierta
      reloj.appendChild(this.el('span', 'cartel-faltan', t('cartel.faltan')));
      const d = Math.floor(seg / 86400), h = Math.floor(seg % 86400 / 3600), m = Math.floor(seg % 3600 / 60), sg = seg % 60;
      for (const [k, n] of [['d', d], ['h', h], ['m', m], ['s', sg]]) {
        if (k === 'd' && !d) continue;
        reloj.appendChild(this.el('span', 'cartel-num', t('cartel.' + k, { n })));
      }
    };
    pintarReloj();
    this.reloj = setInterval(pintarReloj, 250);
    const sombras = this.el('div', 'cartel-sombras');
    for (const ch of CHARACTERS) {
      if (ch.secreto || !SKINS.pijama.personajes[ch.id]) continue;
      const cv = document.createElement('canvas'); cv.width = 56; cv.height = 64;
      const cx = cv.getContext('2d'); cx.translate(28, 44); cx.scale(1.4, 1.4);
      drawCharacter(cx, conSkin(ch, 'pijama'), 0, 0, 'down', 0, 0, false);
      if (!fiesta) {
        cx.setTransform(1, 0, 0, 1, 0, 0); cx.globalCompositeOperation = 'source-in';
        cx.fillStyle = '#2a1640'; cx.fillRect(0, 0, 56, 64);   // en sombra: no se ve cómo es el pijama
        cx.globalCompositeOperation = 'source-over'; cx.fillStyle = '#ffe36b'; cx.font = 'bold 18px "Segoe UI", Arial';
        cx.textAlign = 'center'; cx.fillText('?', 28, 30);
      }
      sombras.appendChild(cv);
    }
    s.appendChild(sombras);
    s.appendChild(this.el('p', 'cartel-sorpresa', t(fiesta ? 'cartel.desvelado' : 'cartel.sorpresa')));
    const lista = this.el('ul', 'cartel-info');
    for (const k of ['info1', 'info2', 'info3', 'info4']) lista.appendChild(this.el('li', '', t('cartel.' + k)));
    s.appendChild(lista);
    // todo lo que habrá en la fiesta del Día del Niño (Elora: «que en el cartel también ponga todo lo que habrá en el evento»)
    const evento = this.el('div', 'cartel-evento');
    evento.appendChild(this.el('p', 'cartel-evento-titulo', t('cartel.evento')));
    const cosas = this.el('ul', 'cartel-evento-lista');
    for (const k of [1, 2, 3, 4, 5, 7]) cosas.appendChild(this.el('li', '', t('cartel.ev' + k)));   // (la 6 era el comentario en los pasillos: ya no, Elora)
    evento.appendChild(cosas);
    s.appendChild(evento);
    // para cerrar, una ✕ en la esquina (lo pidió el padre de Elora) en vez del botón «Cerrar»
    const equis = this.button('✕', () => { this.clear(); onClose(); }, true);
    equis.className = 'cartel-x'; equis.setAttribute('aria-label', t('shop.close')); equis.title = t('shop.close');
    s.appendChild(equis);
    fondo.appendChild(s);
    this.root.appendChild(fondo);
    this.keyHandler = (e) => { if (e.code === 'Escape' || e.code === 'Enter' || e.code === 'Space') { e.preventDefault(); this.clear(); onClose(); } };
  }

  // El cartel de la ropa nueva, de cerca (Elora: «que se interactúe con él y que estén las siluetas de cada skin»):
  // el reloj hasta que sale (martes 10 a las 8:00), lo que es y los personajes con la ropa nueva en sombra (los
  // secretos, Drake y Chop, no salen). Cuando sale, las siluetas se destapan.
  showCartelRopa({ onClose }) {
    this.clear();
    const ya = ropaLista();
    const fondo = this.el('div', 'screen dim cartel-fondo');
    // de madera, con las letras sin decorar (Elora)
    const s = this.el('div', 'cartel-grande' + (ya ? ' fiesta' : ''));
    s.appendChild(this.el('h2', 'cartel-titulo', t(ya ? 'cropa.ya' : 'cropa.titulo')));
    s.appendChild(this.el('p', 'cartel-cuando', t(ya ? 'cropa.tienda' : 'cropa.cuando')));
    const reloj = this.el('div', 'cartel-reloj');
    if (!ya) s.appendChild(reloj);
    const pintarReloj = () => {
      if (ya) return;
      const seg = Math.max(0, Math.ceil((horaRopa() - ahoraJuego()) / 1000));
      if (seg <= 0) { this.showCartelRopa({ onClose }); return; }   // ¡ya sale! se destapa con la ventana abierta
      reloj.innerHTML = '';
      reloj.appendChild(this.el('span', 'cartel-faltan', t('cartel.faltan')));
      const d = Math.floor(seg / 86400), h = Math.floor(seg % 86400 / 3600), m = Math.floor(seg % 3600 / 60), sg = seg % 60;
      for (const [k, n] of [['d', d], ['h', h], ['m', m], ['s', sg]]) {
        if (k === 'd' && !d) continue;
        reloj.appendChild(this.el('span', 'cartel-num', t('cartel.' + k, { n })));
      }
    };
    pintarReloj();
    this.reloj = setInterval(pintarReloj, 250);
    const sombras = this.el('div', 'cartel-sombras');
    for (const ch of CHARACTERS) {
      if (ch.secreto || !SKINS.ropa.personajes[ch.id]) continue;
      const cv = document.createElement('canvas'); cv.width = 56; cv.height = 64;
      const cx = cv.getContext('2d'); cx.translate(28, 44); cx.scale(1.4, 1.4);
      drawCharacter(cx, conSkin(ch, 'ropa'), 0, 0, 'down', 0, 0, false);
      if (!ya) {
        cx.setTransform(1, 0, 0, 1, 0, 0); cx.globalCompositeOperation = 'source-in';
        cx.fillStyle = '#2a1a10'; cx.fillRect(0, 0, 56, 64);   // en sombra: no se ve cómo es la ropa
        cx.globalCompositeOperation = 'source-over'; cx.fillStyle = '#ffe36b'; cx.font = 'bold 18px "Segoe UI", Arial';
        cx.textAlign = 'center'; cx.fillText('?', 28, 30);
      }
      sombras.appendChild(cv);
    }
    s.appendChild(sombras);
    s.appendChild(this.el('p', 'cartel-sorpresa', t(ya ? 'cropa.desvelado' : 'cropa.sorpresa')));
    const lista = this.el('ul', 'cartel-info');
    for (const k of ['info1', 'info2', 'info3']) lista.appendChild(this.el('li', '', t('cropa.' + k)));
    s.appendChild(lista);
    const equis = this.button('✕', () => { this.clear(); onClose(); }, true);
    equis.className = 'cartel-x'; equis.setAttribute('aria-label', t('shop.close')); equis.title = t('shop.close');
    s.appendChild(equis);
    fondo.appendChild(s);
    this.root.appendChild(fondo);
    this.keyHandler = (e) => { if (e.code === 'Escape' || e.code === 'Enter' || e.code === 'Space') { e.preventDefault(); this.clear(); onClose(); } };
  }

  // El cartel de «¡La Navidad se acerca!», de cerca (Elora: "lo mismo con el cartel de Navidad"): el reloj hasta
  // el primer día del evento (NAVIDAD.desde), lo que va a haber (árbol, calendario, música nueva y pasillos nuevos con nieve: Elora) y
  // la silueta del personaje nuevo de Navidad. El 21 (el cartel sigue ese día): «¡Ya ha llegado la Navidad!»
  // destapaChop: si ese día la silueta de Chop se destapa (lo decide Elora)
  showCartelNavidad({ onClose, destapaChop }) {
    this.clear();
    const empieza = fechaNavidad('desde');   // la de este año
    const fiesta = ahoraJuego() >= empieza;
    const fondo = this.el('div', 'screen dim cartel-fondo');
    const s = this.el('div', 'cartel-grande navidad' + (fiesta ? ' fiesta' : ''));
    s.appendChild(this.el('h2', 'cartel-titulo', t(fiesta ? 'nav.fiesta' : 'nav.titulo')));
    s.appendChild(this.el('p', 'cartel-cuando', fiesta ? t('nav.feliz') : t('nav.cuando', { d: fechaNavidad('desde').getDate(), h: fechaNavidad('hasta').getDate() })));
    const reloj = this.el('div', 'cartel-reloj');
    if (!fiesta) s.appendChild(reloj);
    const pintarReloj = () => {
      if (fiesta) return;
      const seg = Math.max(0, Math.ceil((empieza - ahoraJuego()) / 1000));
      if (seg <= 0) { this.showCartelNavidad({ onClose, destapaChop }); return; }
      reloj.innerHTML = '';
      reloj.appendChild(this.el('span', 'cartel-faltan', t('nav.faltan')));
      const dd = Math.floor(seg / 86400), h = Math.floor(seg % 86400 / 3600), mi = Math.floor(seg % 3600 / 60), sg = seg % 60;
      for (const [k, n] of [['d', dd], ['h', h], ['m', mi], ['s', sg]]) {
        if (k === 'd' && !dd) continue;
        reloj.appendChild(this.el('span', 'cartel-num', t('cartel.' + k, { n })));
      }
    };
    pintarReloj();
    this.reloj = setInterval(pintarReloj, 250);
    // la silueta del personaje nuevo (Chop): en sombra con una «?»; destapado el 21 si Elora lo quiere
    const destapado = fiesta && destapaChop;
    const caja = this.el('div', 'cartel-sombras');
    const cv = document.createElement('canvas'); cv.width = 90; cv.height = 110;
    const cx = cv.getContext('2d'); cx.translate(45, 78); cx.scale(2.4, 2.4);
    drawCharacter(cx, characterById('reno'), 0, 0, 'down', 0, 0, false);
    if (!destapado) {
      cx.setTransform(1, 0, 0, 1, 0, 0); cx.globalCompositeOperation = 'source-in';
      cx.fillStyle = '#10301c'; cx.fillRect(0, 0, 90, 110);
      cx.globalCompositeOperation = 'source-over'; cx.fillStyle = '#ffe36b'; cx.font = 'bold 30px "Segoe UI", Arial';
      cx.textAlign = 'center'; cx.fillText('?', 45, 62);
    }
    caja.appendChild(cv);
    s.appendChild(caja);
    const lista = this.el('ul', 'cartel-info');
    for (const k of ['info1', 'info2', 'info3', 'info4']) lista.appendChild(this.el('li', '', t('nav.' + k)));
    lista.appendChild(this.el('li', '', t(destapado ? 'nav.chop' : 'nav.quien')));
    s.appendChild(lista);
    // para cerrar, una ✕ en la esquina (lo pidió el padre de Elora) en vez del botón «Cerrar»
    const equis = this.button('✕', () => { this.clear(); onClose(); }, true);
    equis.className = 'cartel-x'; equis.setAttribute('aria-label', t('shop.close')); equis.title = t('shop.close');
    s.appendChild(equis);
    fondo.appendChild(s);
    this.root.appendChild(fondo);
    this.keyHandler = (e) => { if (e.code === 'Escape' || e.code === 'Enter' || e.code === 'Space') { e.preventDefault(); this.clear(); onClose(); } };
  }

  // tieneChop: el grande se llama «Calendario secreto» hasta que tienes a Chop; luego, «Calendario de Chop» (Elora)
  showAdviento({ estado, onAbrir, onClose, monedas, precio, tieneChop }) {
    const otraVez = (texto) => {
      this.showAdviento({ estado, onAbrir, onClose, monedas, precio, tieneChop });
      if (texto) { const n = this.root.querySelector('.adv-nota'); if (n) n.textContent = texto; }
    };
    this.clear();
    const s = this.el('div', 'screen dim adviento');
    s.appendChild(this.el('h2', '', '🎁 ' + t('adv.title')));
    const nota = this.el('p', 'small note-inline adv-nota', '');
    const bloque = (cual, titulo, final) => {
      const b = this.el('div', 'adv-bloque ' + cual);
      const todas = casillas(cual), conf = ADVIENTO[cual];
      b.appendChild(this.el('p', 'adv-titulo', t(titulo, { d: todas[0].dia, h: todas[todas.length - 1].dia, n: conf.monedasCadaDia })));
      // el grande va en páginas de 7 casillas (Elora): se abre en la página de hoy y se pasa con las flechitas
      const porPagina = conf.porPagina || todas.length, paginas = Math.ceil(todas.length / porPagina);
      if (this.advPagina == null) {
        const hoy = textoDia(hoyJuego()), k = todas.findIndex((c) => c.fecha >= hoy);   // la página de hoy
        this.advPagina = Math.floor((k >= 0 ? k : todas.length - 1) / porPagina);
      }
      const pagina = cual === 'grande' ? Math.min(this.advPagina, paginas - 1) : 0;
      const fila = this.el('div', 'adv-fila');
      todas.slice(pagina * porPagina, (pagina + 1) * porPagina).forEach((c, j) => {
        const i = pagina * porPagina + j;
        const est = estadoCasilla(c.fecha, estado.abiertas);
        const btn = this.el('button', 'adv-casilla ' + est + ' c' + (i % 5));
        btn.appendChild(this.el('span', 'adv-num', String(c.dia)));
        btn.appendChild(this.el('span', 'adv-est', { abierta: '✓', hoy: '🎁', perdida: '✗', cerrada: '🔒' }[est]));
        btn.title = t('adv.' + est);
        if (est !== 'hoy' && est !== 'perdida') btn.disabled = true;
        btn.onclick = () => {
          if (this.input) this.input.clear();
          if (est === 'hoy') { otraVez(onAbrir(cual)); return; }
          // un día que se te pasó: se recupera por 1.000 monedas, después de preguntar (Elora)
          nota.textContent = '';
          pregunta.innerHTML = '';
          if (monedas() < precio) { nota.textContent = t('adv.faltan', { dia: c.dia, n: precio - monedas() }); return; }
          pregunta.appendChild(this.el('span', '', t('adv.recuperar', { dia: c.dia, n: precio.toLocaleString(getLang() === 'en' ? 'en-US' : 'de-DE') })));
          pregunta.appendChild(this.button(t('adv.si'), () => otraVez(onAbrir(cual, c.fecha)), true));
          pregunta.appendChild(this.button(t('adv.no'), () => { pregunta.innerHTML = ''; }));
        };
        fila.appendChild(btn);
      });
      if (paginas > 1) {
        const flecha = (txt, d) => {
          const f = this.button(txt, () => { this.advPagina = pagina + d; otraVez(); });
          f.classList.add('adv-flecha'); f.disabled = pagina + d < 0 || pagina + d >= paginas;
          return f;
        };
        const nav = this.el('div', 'adv-paginas');
        nav.append(flecha('◀', -1), this.el('span', 'adv-pagina', t('adv.pagina', { n: pagina + 1, t: paginas })), flecha('▶', 1));
        b.append(fila, nav);
      } else b.appendChild(fila);
      b.appendChild(this.el('p', 'adv-final', t(final, { n: todas.length })));
      return b;
    };
    const pregunta = this.el('div', 'adv-pregunta');
    s.append(bloque('grande', tieneChop && tieneChop() ? 'adv.grandeChop' : 'adv.grande', 'adv.grandeFinal'), bloque('chico', 'adv.chico', 'adv.chicoFinal'), pregunta, nota);
    s.appendChild(this.el('p', 'small adv-ayuda', t('adv.ayuda', { n: precio.toLocaleString(getLang() === 'en' ? 'en-US' : 'de-DE') })));
    s.appendChild(this.button(t('adv.cerrar'), () => { this.advPagina = null; onClose(); }));
    this.root.appendChild(s);
    this.keyHandler = (e) => { if (e.code === 'Escape' || e.code === 'KeyE') { this.advPagina = null; onClose(); } };
  }

  toast(text, ms = 3500) {
    const n = this.el('div', 'dialog toast', text);
    n.style.pointerEvents = 'none';
    this.root.appendChild(n);
    setTimeout(() => n.remove(), ms);
  }

  // ---------------- el minijuego del árbol de Navidad (idea del padre de Elora; lo pensó Elora)
  // Sale el árbol en grande con el inventario de adornos a la izquierda (Elora). Eliges un adorno y tocas el
  // árbol para ponerlo; un adorno puesto se arrastra para moverlo; si lo quitas, se pierde. Las luces van aparte:
  // solo unas a la vez. Al poner algo en la punta, los adornos nuevos se cobran (1 punto = 1 moneda).
  // Con el mando o el teclado: se elige en el inventario con la cruceta y A; en el árbol, la cruceta mueve
  // la mano, A pone o coge y B vuelve al inventario.
  //   arbol: { adornos: [{id, x, y, pagado}], luces: {id, pagado} | null, punta }   (se cambia aquí mismo)
  //   inventario: { id: cuántos }   (se cambia aquí mismo)   puntas: Set con las de la punta que tienes
  //   onGuardar(): guardar   onTerminar(punta): pone la punta y devuelve las monedas ganadas
  showArbol({ arbol, inventario, puntas, macetas, onGuardar, onTerminar, onClose }) {
    this.clear();
    // Elora: al volver al árbol se quita la punta y se puede seguir decorando
    if (arbol.punta) { arbol.punta = null; onGuardar(); }
    const s = this.el('div', 'screen dim arbolj');
    const caja = this.el('div', 'arbolj-caja');
    const inv = this.el('div', 'arbolj-inv');
    const der = this.el('div', 'arbolj-der');
    const info = this.el('div', 'arbolj-info');
    const W = 380, H = 470, S = 5.4, BX = W / 2, BY = H - 50;   // abajo queda sitio para las cosas grandes
    const cv = document.createElement('canvas'); cv.width = W * 2; cv.height = H * 2; cv.className = 'arbolj-lienzo';
    const ctx = cv.getContext('2d');
    const ayuda = this.el('div', 'arbolj-ayuda', t('arbol.ayuda'));
    const botones = this.el('div', 'arbolj-botones');
    const cerrar = this.el('button', 'arbolj-x', '✕'); cerrar.setAttribute('aria-label', t('shop.close'));
    cerrar.onclick = () => { this.input && this.input.clear(); onClose(); };

    let sel = null;            // el adorno del inventario que vas a poner
    let elegido = null;        // el adorno puesto que has tocado (para quitarlo)
    let cogido = null;         // el adorno puesto que estás moviendo (con el ratón, el dedo, el mando o el teclado)
    let modoArbol = false;     // con el mando o el teclado: moviendo la mano por el árbol
    const mano = { x: 0, y: -30 };
    let raton = null;          // por dónde va el ratón (para enseñar el adorno antes de ponerlo)
    const avisar = (txt) => { ayuda.textContent = txt; };

    const tam = (id) => TAM_ADORNO(id);
    const tocado = (x, y) => {
      for (let i = arbol.adornos.length - 1; i >= 0; i--) {
        const a = arbol.adornos[i];
        if (Math.hypot(a.x - x, a.y - y) < tam(a.id) / 2 + 0.6) return i;
      }
      return -1;
    };
    const quitarPunta = () => { if (arbol.punta) arbol.punta = null; };
    const poner = (x, y) => {
      if (!sel || !inventario[sel]) return;
      if (!puedeIr(sel, x, y)) { avisar(t(esGrande(sel) ? 'arbol.fueraGrande' : 'arbol.fuera')); return; }
      inventario[sel] -= 1;
      if (inventario[sel] <= 0) delete inventario[sel];
      arbol.adornos.push({ id: sel, x, y, pagado: false });
      elegido = arbol.adornos.length - 1;
      quitarPunta();
      if (!inventario[sel]) sel = null;
      onGuardar(); pintarInventario(); pintarBotones();
      avisar(t('arbol.puesto'));
    };
    const mover = (i, x, y) => { if (puedeIr(arbol.adornos[i].id, x, y)) { arbol.adornos[i].x = x; arbol.adornos[i].y = y; } };

    // ---- el inventario (a la izquierda, Elora)
    const pintarInventario = () => {
      inv.innerHTML = '';
      inv.appendChild(this.el('div', 'arbolj-titulo', t('arbol.inventario')));
      const hay = Object.keys(inventario).some((id) => inventario[id] > 0 && adorno(id));
      if (!hay) inv.appendChild(this.el('p', 'arbolj-vacio', t('arbol.vacio')));
      for (const sec of SECCIONES) {
        const lista = ADORNOS.filter((a) => a.sec === sec && inventario[a.id] > 0);
        if (!lista.length) continue;
        const bloque = this.el('div', 'arbolj-sec');
        bloque.appendChild(this.el('div', 'arbolj-sec-tit', t('arbol.sec.' + sec)));
        const rejilla = this.el('div', 'arbolj-rejilla');
        for (const a of lista) {
          const b = this.el('button', 'arbolj-item' + (sel === a.id ? ' on' : ''));
          b.title = t('adorno.' + a.id);
          const c = document.createElement('canvas'); c.width = 80; c.height = 80;
          drawAdorno(c.getContext('2d'), a.id, 40, a.pj ? 46 : 40, a.pj ? 70 : 56, 1);
          b.append(c, this.el('span', 'arbolj-cuantos', '×' + inventario[a.id]));
          b.onclick = () => {
            if (a.sec === 'luces') return ponerLuces(a.id, b);
            sel = sel === a.id ? null : a.id;
            if (sel) { modoArbol = !!(this.input && this.input.padConnected); avisar(t(a.sec === 'grandes' ? 'arbol.elegidoGrande' : 'arbol.elegido', { name: t('adorno.' + a.id) })); }
            pintarInventario();
          };
          rejilla.appendChild(b);
        }
        bloque.appendChild(rejilla);
        inv.appendChild(bloque);
      }
      // lo de la punta: la que tengas termina el árbol (Elora)
      const bloque = this.el('div', 'arbolj-sec');
      bloque.appendChild(this.el('div', 'arbolj-sec-tit', t('arbol.sec.punta')));
      const rejilla = this.el('div', 'arbolj-rejilla');
      for (const id of PUNTAS) {
        const tiene = puntas.has(id);
        const b = this.el('button', 'arbolj-item punta' + (tiene ? '' : ' bloqueada'));
        b.title = t('punta.' + id) + (tiene ? '' : ' · ' + t('arbol.bloqueada'));
        const c = document.createElement('canvas'); c.width = 80; c.height = 80;
        drawPunta(c.getContext('2d'), id, 40, 40, 52, 1);
        b.append(c, this.el('span', 'arbolj-cuantos', tiene ? t('punta.' + id) : '🔒'));
        b.onclick = () => {
          if (!tiene) { avisar(t('arbol.bloqueadaAyuda', { name: t('punta.' + id) })); return; }
          const n = onTerminar(id);
          sel = null; elegido = null; modoArbol = false;
          avisar(n ? t('arbol.terminado', { n }) : t('arbol.terminadoCero'));
          if (n) this.toast('🎄 ' + t('arbol.terminado', { n }));
          pintarInventario(); pintarBotones();
        };
        rejilla.appendChild(b);
      }
      bloque.appendChild(rejilla);
      inv.appendChild(bloque);
      // el color de la maceta (Elora): los que tienes; los demás, en la tienda de Tarda
      const bm = this.el('div', 'arbolj-sec');
      bm.appendChild(this.el('div', 'arbolj-sec-tit', t('arbol.sec.maceta')));
      const rm = this.el('div', 'arbolj-rejilla');
      for (const id of MACETAS_ORDEN.filter((m) => macetas.has(m))) {
        const b = this.el('button', 'arbolj-item maceta' + ((arbol.maceta || 'marron') === id ? ' on' : ''));
        b.title = t('maceta.' + id);
        const c = document.createElement('canvas'); c.width = 80; c.height = 80;
        const cx = c.getContext('2d'); cx.translate(40, 64); cx.scale(3, 3); drawMaceta(cx, id);
        const nueva = !(arbol.macetasCobradas || []).includes(id);   // aún da sus 3 puntos (Elora)
        b.append(c, this.el('span', 'arbolj-cuantos', nueva ? '+' + ARBOL.puntosMaceta + ' pt' : t('maceta.' + id)));
        b.onclick = () => { arbol.maceta = id; quitarPunta(); onGuardar(); pintarInventario(); };
        rm.appendChild(b);
      }
      bm.appendChild(rm);
      if (macetas.size < MACETAS_ORDEN.length) bm.appendChild(this.el('div', 'arbolj-nota', t('arbol.macetasTienda')));
      inv.appendChild(bm);
      pintarInfo();
    };
    const ponerLuces = (id, b) => {
      if (arbol.luces && !b.dataset.preguntado) { b.dataset.preguntado = '1'; avisar(t('arbol.lucesCambiar')); return; }
      inventario[id] -= 1;
      if (inventario[id] <= 0) delete inventario[id];
      arbol.luces = { id, pagado: false };   // las de antes se pierden (Elora)
      quitarPunta();
      onGuardar(); pintarInventario(); pintarBotones();
      avisar(t('arbol.lucesPuestas'));
    };
    const pintarInfo = () => { const n = puntosNuevos(arbol, ARBOL.puntosMaceta); info.textContent = t('arbol.nuevos', { n, m: n * ARBOL.monedasPorPunto }); };

    // ---- los botones de debajo del árbol
    const pintarBotones = () => {
      botones.innerHTML = '';
      const quitar = this.el('button', 'arbolj-boton', t('arbol.quitar'));
      quitar.disabled = elegido == null || !arbol.adornos[elegido];
      quitar.onclick = () => {
        if (!quitar.dataset.preguntado) { quitar.dataset.preguntado = '1'; quitar.textContent = t('arbol.quitarSeguro'); return; }
        arbol.adornos.splice(elegido, 1);   // se pierde (Elora)
        elegido = null; quitarPunta(); onGuardar(); pintarBotones(); pintarInfo();
      };
      const borrar = this.el('button', 'arbolj-boton', t('arbol.borrar'));
      borrar.disabled = !arbol.adornos.length && !arbol.luces;
      borrar.onclick = () => {
        if (!borrar.dataset.preguntado) { borrar.dataset.preguntado = '1'; borrar.textContent = t('arbol.borrarSeguro'); return; }
        arbol.adornos = []; arbol.luces = null; arbol.punta = null;   // todo se pierde (Elora)
        elegido = null; onGuardar(); pintarBotones(); pintarInfo();
      };
      const moverB = this.el('button', 'arbolj-boton', t('arbol.mover'));
      moverB.disabled = !arbol.adornos.length;
      moverB.onclick = () => { sel = null; modoArbol = true; avisar(t('arbol.ayudaMando')); pintarInventario(); };
      botones.append(quitar, borrar, moverB);
    };

    // ---- el ratón y el dedo
    const aArbol = (e) => {
      const r = cv.getBoundingClientRect();
      const px = (e.clientX - r.left) * W / r.width, py = (e.clientY - r.top) * H / r.height;
      return { x: (px - BX) / S, y: (py - BY) / S };
    };
    cv.addEventListener('pointerdown', (e) => {
      const p = aArbol(e);
      const i = tocado(p.x, p.y);
      if (i >= 0) { elegido = i; cogido = i; try { cv.setPointerCapture(e.pointerId); } catch (er) { /* nada */ } pintarBotones(); }
      else if (sel) poner(p.x, p.y);
      else { elegido = null; pintarBotones(); }
    });
    cv.addEventListener('pointermove', (e) => { raton = aArbol(e); if (cogido != null) mover(cogido, raton.x, raton.y); });
    cv.addEventListener('pointerup', () => { if (cogido != null) { cogido = null; quitarPunta(); onGuardar(); } });
    cv.addEventListener('pointerleave', () => { raton = null; });

    // ---- el mando y el teclado en el árbol
    const accion = () => {
      if (cogido != null) { cogido = null; quitarPunta(); onGuardar(); avisar(t('arbol.ayudaMando')); return; }
      const i = tocado(mano.x, mano.y);
      if (i >= 0) { elegido = i; cogido = i; pintarBotones(); avisar(t('arbol.moviendo')); return; }
      if (sel) poner(mano.x, mano.y);
    };
    const salirArbol = () => { if (cogido != null) { cogido = null; onGuardar(); } modoArbol = false; avisar(t('arbol.ayuda')); };
    const moverMano = (dx, dy) => {
      mano.x = Math.max(-28, Math.min(28, mano.x + dx));
      mano.y = Math.max(-66, Math.min(1, mano.y + dy));
      if (cogido != null) mover(cogido, mano.x, mano.y);
    };
    this.keyHandler = (e) => {
      const d = { ArrowLeft: [-1.5, 0], ArrowRight: [1.5, 0], ArrowUp: [0, -1.5], ArrowDown: [0, 1.5] }[e.code];
      if (d && sel && !modoArbol) modoArbol = true;   // con el teclado: elegiste un adorno y mueves la mano
      if (modoArbol) {
        if (d) { e.preventDefault(); moverMano(d[0], d[1]); return; }
        if (e.code === 'Enter' || e.code === 'Space') { e.preventDefault(); accion(); return; }
        if (e.code === 'Escape' || e.code === 'KeyE') { e.preventDefault(); salirArbol(); return; }
      }
      if (e.code === 'Escape' || e.code === 'KeyE') onClose();
    };
    this.padTick = () => {
      const input = this.input;
      if (!modoArbol) { this.padNavigate(); return; }
      for (const el of this.root.querySelectorAll('.padfocus')) el.classList.remove('padfocus');
      if (input.padDir.x || input.padDir.y) moverMano(input.padDir.x * 0.7, input.padDir.y * 0.7);
      if (input.padPressed.has('jump') || input.padPressed.has('interact')) { accion(); input.clear(); }
      else if (input.padPressed.has('run') || input.padPressed.has('pause')) { salirArbol(); input.clear(); }
    };

    // ---- dibujar el árbol (sin parar, para que las luces se enciendan y se apaguen)
    const t0 = performance.now();
    const pintar = () => {
      if (!cv.isConnected) return;
      const tt = (performance.now() - t0) / 1000;
      ctx.setTransform(2, 0, 0, 2, 0, 0);
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#1d1830'); g.addColorStop(1, '#3a2c3f');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      // copitos de nieve cayendo
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      for (let k = 0; k < 26; k++) {
        const x = (k * 97 + Math.sin(tt * 0.6 + k) * 12) % W, y = (k * 53 + tt * (12 + (k % 5) * 4)) % H;
        ctx.beginPath(); ctx.arc(x, y, 1 + (k % 3) * 0.6, 0, Math.PI * 2); ctx.fill();
      }
      drawArbolCompleto(ctx, BX, BY, S, arbol, tt);
      ctx.save(); ctx.translate(BX, BY); ctx.scale(S, S);
      // el adorno tocado, con un círculo
      if (elegido != null && arbol.adornos[elegido]) {
        const a = arbol.adornos[elegido];
        ctx.strokeStyle = '#6be07a'; ctx.lineWidth = 0.5; ctx.setLineDash([1.2, 0.8]);
        ctx.beginPath(); ctx.arc(a.x, a.y, tam(a.id) / 2 + 1, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
      }
      // el adorno que vas a poner, medio transparente donde está el ratón o la mano
      const donde = modoArbol ? mano : raton;
      if (sel && donde) {
        ctx.globalAlpha = puedeIr(sel, donde.x, donde.y) ? 0.6 : 0.25;
        drawAdorno(ctx, sel, donde.x, donde.y, tam(sel), tt);
        ctx.globalAlpha = 1;
      }
      // la mano del mando
      if (modoArbol) {
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 0.5;
        ctx.beginPath(); ctx.arc(mano.x, mano.y, 2.2, 0, Math.PI * 2); ctx.moveTo(mano.x - 3.6, mano.y); ctx.lineTo(mano.x + 3.6, mano.y);
        ctx.moveTo(mano.x, mano.y - 3.6); ctx.lineTo(mano.x, mano.y + 3.6); ctx.stroke();
      }
      ctx.restore();
      pintarInfo();
      requestAnimationFrame(pintar);
    };

    der.append(info, cv, botones, ayuda);
    caja.append(inv, der);
    s.append(caja, cerrar);
    this.root.appendChild(s);
    pintarInventario(); pintarBotones();
    requestAnimationFrame(pintar);
  }

  // ---------------- la tienda de Tarda: las cosas para la punta del árbol (Elora: 50 monedas cada una,
  // para siempre; la estrella es gratis)
  // ---------------- los trinkets (Elora): se compran con monedas (el primer toque pregunta y el segundo compra) y,
  // los que tienes, se ponen o se quitan tocándolos. Caben 3 (6 con la Mochila grande, que no ocupa hueco).
  showTrinkets({ tienes, puestos, monedas, focoId, nivel, onComprar, onPoner, onQuitar, onSubir, onBack }) {
    this.clear();
    const s = this.el('div', 'screen dim trinkets');
    s.appendChild(this.el('h2', '', t('trinkets.title')));
    const huecos = huecosTrinkets(puestos, nivel('mochila').nivel), llevas = puestos.filter((id) => id !== 'mochila').length;
    s.appendChild(this.el('p', 'small', t('trinkets.llevas', { n: llevas, max: huecos })));
    const fila = this.el('div', 'cards trinkets-fila');
    let foco = null;
    for (const tk of TRINKETS.lista) {
      const tiene = tienes.has(tk.id), puesto = puestos.includes(tk.id);
      // la tarjeta (no es un botón: dentro lleva el botón de comprar/poner/quitar y, si lo tienes, el de subir de nivel)
      const c = this.el('div', 'trinket-tarjeta' + (puesto ? ' current' : '') + (tiene ? '' : ' locked'));
      // el dibujo del trinket, como lo describió Elora (src/trinkets.js)
      const cv = document.createElement('canvas'); cv.width = 128; cv.height = 128; cv.className = 'trinket-dibujo';
      const cx = cv.getContext('2d'); cx.translate(64, 64); cx.scale(1.15, 1.15); drawTrinket(cx, tk.id);
      c.appendChild(cv);
      c.appendChild(this.el('div', 'name', t('trinket.' + tk.id)));
      c.appendChild(this.el('div', 'ability', t('trinket.' + tk.id + '.hace')));
      // el botón principal: comprar (dos toques), ponértelo o quitártelo
      const b = this.el('button', 'trinket-boton', puesto ? t('trinkets.puesto') : tiene ? t('trinkets.poner') : t('puntas.precio', { n: tk.precio }));
      b.onclick = () => {
        if (puesto) { onQuitar(tk.id); return; }
        if (tiene) {
          if (tk.id !== 'mochila' && llevas >= huecos) { b.textContent = t('trinkets.lleno'); return; }
          onPoner(tk.id); return;
        }
        if (monedas() < tk.precio) { b.textContent = t('puntas.faltan', { n: tk.precio - monedas() }); return; }
        if (b.dataset.preguntado) { onComprar(tk.id); return; }
        b.dataset.preguntado = '1'; b.textContent = t('puntas.comprar', { n: tk.precio });
      };
      // el nivel y la barrita (Elora): se llena jugando con él puesto; llena, se paga y sube de nivel
      let bSubir = null;
      if (tiene) {
        const nv = nivel(tk.id), lleno = nv.barra >= barraDe(tk.id), tope = nv.nivel >= nivelMaxDe(tk.id);
        c.appendChild(this.el('div', 'trinket-nivel', t('trinkets.nivel', { n: nv.nivel })));
        const barra = this.el('div', 'trinket-barra' + (lleno ? ' llena' : ''));
        const dentro = this.el('div', 'trinket-barra-dentro'); dentro.style.width = (tope ? 100 : 100 * nv.barra / barraDe(tk.id)) + '%';
        barra.appendChild(dentro);
        barra.appendChild(this.el('span', 'trinket-barra-txt', tope ? t('trinkets.tope') : nv.barra + ' / ' + barraDe(tk.id)));
        barra.title = t(tk.id === 'amuleto' ? 'trinkets.barraAmuleto' : 'trinkets.barraPasillos');
        c.appendChild(barra);
        if (lleno && !tope) {
          const precio = precioSubir(nv.nivel);
          bSubir = this.el('button', 'trinket-boton subir', t('trinkets.subir', { n: precio }));
          bSubir.onclick = () => {
            if (monedas() < precio) { bSubir.textContent = t('puntas.faltan', { n: precio - monedas() }); return; }
            if (bSubir.dataset.preguntado) { onSubir(tk.id); return; }
            bSubir.dataset.preguntado = '1'; bSubir.textContent = t('trinkets.subirSeguro', { n: precio });
          };
        }
      }
      c.appendChild(b);
      if (bSubir) c.appendChild(bSubir);
      if (tk.id === focoId) foco = bSubir || b;
      fila.appendChild(c);
    }
    s.append(fila, this.el('p', 'small', t('trinkets.ayuda')), this.button(t('puntas.back'), onBack));
    this.root.appendChild(s);
    (foco || fila.querySelector('button')).focus();
    this.keyHandler = (e) => { if (e.code === 'Escape' || e.code === 'KeyE') onBack(); };
  }

  showPuntas({ tienes, macetas, monedas, precio, precioMaceta, onComprar, onBack }) {
    this.clear();
    const s = this.el('div', 'screen dim arbol-tienda');
    s.appendChild(this.el('h2', '', t('puntas.title')));
    s.appendChild(this.el('p', 'small', t('puntas.help', { n: precio })));
    const lista = this.el('div', 'arbol-tienda-lista');
    // tipo: 'punta' o 'maceta'. Para no comprar sin querer, el primer toque pregunta y el segundo compra.
    const tarjeta = (tipo, id, tiene, coste, dibujar) => {
      const c = this.el('div', 'card mini' + (tiene ? ' current' : ''));
      const cv = document.createElement('canvas'); cv.width = 96; cv.height = 96;
      dibujar(cv.getContext('2d'));
      c.appendChild(cv);
      c.appendChild(this.el('div', 'name', t(tipo + '.' + id)));
      const pie = this.el('div', 'skin-precio', tiene ? t('puntas.tuya') : t('puntas.precio', { n: coste }));
      c.appendChild(pie);
      c.onclick = () => {
        if (tiene) return;
        if (monedas() < coste) { pie.textContent = t('puntas.faltan', { n: coste - monedas() }); return; }
        if (c.dataset.preguntado) { onComprar(tipo, id); return; }
        c.dataset.preguntado = '1'; pie.textContent = t('puntas.comprar', { n: coste });
      };
      return c;
    };
    lista.appendChild(this.el('div', 'arbolj-sec-tit', t('arbol.sec.punta')));
    const fila = this.el('div', 'cards puntas-fila');
    for (const id of PUNTAS) fila.appendChild(tarjeta('punta', id, tienes.has(id), precio, (cx) => drawPunta(cx, id, 48, 48, 64, 1)));
    lista.appendChild(fila);
    lista.appendChild(this.el('div', 'arbolj-sec-tit', t('arbol.sec.maceta')));
    const fila2 = this.el('div', 'cards puntas-fila');
    for (const id of MACETAS_ORDEN) fila2.appendChild(tarjeta('maceta', id, macetas.has(id), precioMaceta, (cx) => { cx.translate(48, 78); cx.scale(3.6, 3.6); drawMaceta(cx, id); }));
    lista.appendChild(fila2);
    s.append(lista, this.button(t('puntas.back'), onBack));
    this.root.appendChild(s);
    this.keyHandler = (e) => { if (e.code === 'Escape' || e.code === 'KeyE') onBack(); };
  }
}
