// Los dibujos de las reliquias de Crowel (Elora: en vez del emoji, un girasol en una maceta de verdad).
// drawReliquia(ctx, id, cx, cy, tam): dibuja la reliquia centrada en (cx, cy), de unos `tam` px de alto.
const TINTA = '#3a2418';

function maceta(c) {
  // la maceta de barro, como la de Hoppy: más ancha arriba, con el borde
  c.fillStyle = '#b07a5a';
  c.beginPath(); c.moveTo(-14, 4); c.lineTo(14, 4); c.lineTo(10.5, 24); c.lineTo(-10.5, 24); c.closePath(); c.fill();
  c.fillStyle = '#7a4e34'; c.globalAlpha *= 0.4; c.beginPath(); c.moveTo(4, 4); c.lineTo(14, 4); c.lineTo(10.5, 24); c.lineTo(3, 24); c.closePath(); c.fill(); c.globalAlpha /= 0.4;
  c.strokeStyle = TINTA; c.lineWidth = 0.8; c.beginPath(); c.moveTo(-14, 4); c.lineTo(14, 4); c.lineTo(10.5, 24); c.lineTo(-10.5, 24); c.closePath(); c.stroke();
  c.fillStyle = '#c99070'; c.fillRect(-16, 0, 32, 6); c.strokeRect(-16, 0, 32, 6);
  c.fillStyle = '#5a3a26'; c.beginPath(); c.ellipse(0, 1.2, 13.5, 2, 0, 0, Math.PI * 2); c.fill();   // la tierra
}

function girasol(c) {
  // el tallo y las hojas
  c.strokeStyle = '#3c7a1e'; c.lineWidth = 3; c.lineCap = 'round';
  c.beginPath(); c.moveTo(0, 1); c.quadraticCurveTo(-2, -12, 0, -22); c.stroke();
  for (const [s, y] of [[-1, -8], [1, -13]]) {
    c.fillStyle = '#6fb83a'; c.beginPath(); c.ellipse(s * 6, y, 6, 2.6, s * -0.5, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#3c7a1e'; c.lineWidth = 0.6; c.beginPath(); c.moveTo(0, y + 1); c.lineTo(s * 10, y - s * 0); c.stroke();
  }
  // la flor: dos vueltas de pétalos amarillos y el centro marrón con puntitos
  c.save(); c.translate(0, -26);
  for (const [n, r, col] of [[14, 11, '#f2b51a'], [14, 9.5, '#ffd84a']]) {
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2 + (col === '#ffd84a' ? Math.PI / n : 0);
      c.save(); c.rotate(a); c.fillStyle = col; c.beginPath(); c.ellipse(0, -r * 0.62, 2.2, r * 0.5, 0, 0, Math.PI * 2); c.fill(); c.restore();
    }
  }
  c.fillStyle = '#6b3f1e'; c.beginPath(); c.arc(0, 0, 6, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#3f2410';
  for (let k = 0; k < 16; k++) { const a = k * 2.4, r = Math.sqrt(k) * 1.3; c.beginPath(); c.arc(Math.cos(a) * r, Math.sin(a) * r, 0.6, 0, Math.PI * 2); c.fill(); }
  c.restore();
}

// el diamante azul y rosa (Elora: los colores de Carot y Dogy): la mitad rosa y la mitad azul, con sus caras
function diamante(c) {
  c.save(); c.translate(0, -12);
  const caras = [
    // [puntos, color]: arriba (la corona) y abajo (la punta); a la izquierda rosa, a la derecha azul
    [[[-20, -6], [-11, -16], [0, -6]], '#ff9cc6'], [[[-11, -16], [0, -16], [0, -6]], '#ffc2dc'],
    [[[0, -16], [11, -16], [0, -6]], '#a9d8ff'], [[[11, -16], [20, -6], [0, -6]], '#7fc0f5'],
    [[[-20, -6], [0, -6], [0, 22]], '#f26fa8'], [[[0, -6], [20, -6], [0, 22]], '#4f9fe6'],
    [[[-20, -6], [-8, -6], [0, 22]], '#e4579a'], [[[8, -6], [20, -6], [0, 22]], '#3f86d0'],
  ];
  for (const [pts, col] of caras) { c.fillStyle = col; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill(); }
  c.strokeStyle = '#2a2040'; c.lineWidth = 0.9; c.lineJoin = 'round';
  c.beginPath(); c.moveTo(-20, -6); c.lineTo(-11, -16); c.lineTo(11, -16); c.lineTo(20, -6); c.lineTo(0, 22); c.closePath(); c.stroke();
  c.beginPath(); c.moveTo(-20, -6); c.lineTo(20, -6); c.moveTo(0, -16); c.lineTo(0, 22); c.stroke();
  // el brillo
  c.fillStyle = 'rgba(255,255,255,0.85)'; c.beginPath(); c.moveTo(-9, -13); c.lineTo(-6, -13); c.lineTo(-11, -7); c.lineTo(-14, -7); c.closePath(); c.fill();
  for (const [x, y, r] of [[15, -20, 2.2], [-19, 10, 1.6]]) { c.beginPath(); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, rr = k % 2 ? r * 0.35 : r; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } c.fill(); }
  c.restore();
}

export function drawReliquia(ctx, id, cx, cy, tam) {
  ctx.save(); ctx.translate(cx, cy); const k = tam / 64; ctx.scale(k, k); ctx.translate(0, 6);
  if (id === 'girasolMaceta') { girasol(ctx); maceta(ctx); }
  else if (id === 'maceta') { ctx.translate(0, -10); maceta(ctx); }
  else if (id === 'diamante') diamante(ctx);
  ctx.restore();
}

// un <canvas> con la reliquia, para las pantallas (vender, misiones)
export function lienzoReliquia(id, tam) {
  const cv = document.createElement('canvas'); const d = 2;
  cv.width = tam * d; cv.height = tam * d; cv.style.width = tam + 'px'; cv.style.height = tam + 'px';
  const c = cv.getContext('2d'); c.scale(d, d); drawReliquia(c, id, tam / 2, tam / 2, tam * 0.92);
  return cv;
}
