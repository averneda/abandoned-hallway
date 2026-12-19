// Los dibujos de las reliquias de Crowel (Elora: en vez del emoji, un girasol en una maceta de verdad).
// drawReliquia(ctx, id, cx, cy, tam): dibuja la reliquia centrada en (cx, cy), de unos `tam` px de alto.
const TINTA = '#3a2418';
function rr(c, x, y, w, h, r) { c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }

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

// el diamante azul y rosa (Elora: los colores de Carot y Dogy, mezclados con una raya diagonal y curvada, como la del
// yin y el yang; sin puntitos, Elora)
function diamante(c) {
  c.save(); c.translate(0, -12);
  const forma = () => { c.beginPath(); c.moveTo(-20, -6); c.lineTo(-11, -16); c.lineTo(11, -16); c.lineTo(20, -6); c.lineTo(0, 22); c.closePath(); };
  c.save(); forma(); c.clip();
  // fondo azul, y el rosa por un lado de la raya en S
  c.fillStyle = '#5aa8ec'; c.fillRect(-22, -18, 44, 42);
  c.fillStyle = '#f27ab0';
  // la raya en S va en diagonal, de arriba a la izquierda a abajo a la derecha (Elora: «más diagonal»)
  // dos curvas, una hacia cada lado, para que sea una S (Elora: «un poco curvada»)
  c.beginPath(); c.moveTo(-22, -14);
  c.quadraticCurveTo(-4, -20, 0, -2);
  c.quadraticCurveTo(4, 16, 22, 10);
  c.lineTo(22, 24); c.lineTo(-22, 24); c.closePath(); c.fill();
  // las caras del diamante: más claras arriba y más oscuras abajo, por encima de los colores
  c.fillStyle = 'rgba(255,255,255,0.28)'; c.beginPath(); c.moveTo(-20, -6); c.lineTo(-11, -16); c.lineTo(11, -16); c.lineTo(20, -6); c.closePath(); c.fill();
  c.fillStyle = 'rgba(30,20,60,0.18)'; c.beginPath(); c.moveTo(-20, -6); c.lineTo(-8, -6); c.lineTo(0, 22); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(8, -6); c.lineTo(20, -6); c.lineTo(0, 22); c.closePath(); c.fill();
  c.restore();
  c.strokeStyle = '#2a2040'; c.lineWidth = 0.9; c.lineJoin = 'round';
  forma(); c.stroke();
  c.lineWidth = 0.5; c.globalAlpha *= 0.6;
  c.beginPath(); c.moveTo(-20, -6); c.lineTo(20, -6); c.moveTo(-11, -16); c.lineTo(-8, -6); c.lineTo(0, 22); c.lineTo(8, -6); c.lineTo(11, -16); c.stroke();
  c.globalAlpha /= 0.6;
  // el brillo
  c.fillStyle = 'rgba(255,255,255,0.85)'; c.beginPath(); c.moveTo(-9, -13); c.lineTo(-6, -13); c.lineTo(-11, -7); c.lineTo(-14, -7); c.closePath(); c.fill();
  for (const [x, y, r] of [[15, -20, 2.2], [-19, 10, 1.6]]) { c.beginPath(); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, rr = k % 2 ? r * 0.35 : r; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } c.fill(); }
  c.restore();
}

// el bote de pintura dorado (Elora; de Caty, que le encanta pintar): un bote de lata con la pintura dorada que
// rebosa y gotea, la tapa apoyada al lado y un pincel
function pinturaDorada(c) {
  c.save(); c.translate(0, -4);
  // la tapa, apoyada detrás
  c.fillStyle = '#9aa0a8'; c.beginPath(); c.ellipse(14, 8, 9, 3.4, -0.5, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#3a3a44'; c.lineWidth = 0.8; c.stroke();
  // el bote de lata
  c.fillStyle = '#b8bec6'; c.fillRect(-14, -6, 28, 26);
  c.fillStyle = '#8f959d'; c.fillRect(6, -6, 8, 26);
  c.strokeStyle = '#3a3a44'; c.strokeRect(-14, -6, 28, 26);
  // la etiqueta, con una estrella dorada
  c.fillStyle = '#5b2a6e'; c.fillRect(-14, 2, 28, 11);
  c.fillStyle = '#ffd84a'; c.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? 2 : 4.6; c.lineTo(Math.cos(a) * rr, 7.5 + Math.sin(a) * rr); } c.closePath(); c.fill();
  // la boca del bote, llena de pintura dorada que rebosa y gotea por el lado
  c.fillStyle = '#7a7f87'; c.beginPath(); c.ellipse(0, -6, 14, 4, 0, 0, Math.PI * 2); c.fill();
  const oro = c.createLinearGradient(-12, -10, 12, -2); oro.addColorStop(0, '#fff1a6'); oro.addColorStop(0.5, '#f5c542'); oro.addColorStop(1, '#c9921a');
  c.fillStyle = oro; c.beginPath(); c.ellipse(0, -6.4, 12.4, 3.2, 0, 0, Math.PI * 2); c.fill();
  c.beginPath(); c.moveTo(-10, -5); c.quadraticCurveTo(-11, 2, -9.6, 8); c.quadraticCurveTo(-8, 10, -7, 8); c.quadraticCurveTo(-6.4, 2, -5, -4); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(2, -3.6); c.quadraticCurveTo(2.6, 0, 3.6, 1.6); c.quadraticCurveTo(4.8, 2.4, 5, 0.4); c.lineTo(5.4, -3.6); c.closePath(); c.fill();
  // el pincel, metido en la pintura
  c.save(); c.translate(6, -8); c.rotate(0.55);
  c.fillStyle = '#7a4e2a'; c.fillRect(-1.3, -22, 2.6, 16);
  c.fillStyle = '#c9c9cf'; c.fillRect(-1.8, -7, 3.6, 4);
  c.fillStyle = '#f5c542'; c.beginPath(); c.moveTo(-1.8, -3); c.lineTo(1.8, -3); c.lineTo(0, 2); c.closePath(); c.fill();
  c.restore();
  // brillitos
  c.fillStyle = 'rgba(255,255,255,0.9)';
  for (const [x, y, r] of [[-17, -14, 2], [17, -10, 1.6]]) { c.beginPath(); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, rr = k % 2 ? r * 0.35 : r; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } c.fill(); }
  c.restore();
}

// el cubo de pintura dorada (Elora): un cubo con asa, lleno de pintura dorada
function cuboDorado(c) {
  c.save(); c.translate(0, -2);
  // el asa
  c.strokeStyle = '#5a5e66'; c.lineWidth = 2; c.beginPath(); c.arc(0, -8, 15, Math.PI * 1.08, Math.PI * 1.92); c.stroke();
  // el cubo, más ancho arriba
  c.fillStyle = '#aab0b9'; c.beginPath(); c.moveTo(-16, -8); c.lineTo(16, -8); c.lineTo(12, 20); c.lineTo(-12, 20); c.closePath(); c.fill();
  c.fillStyle = '#868c95'; c.beginPath(); c.moveTo(6, -8); c.lineTo(16, -8); c.lineTo(12, 20); c.lineTo(4, 20); c.closePath(); c.fill();
  c.strokeStyle = '#3a3a44'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(-16, -8); c.lineTo(16, -8); c.lineTo(12, 20); c.lineTo(-12, 20); c.closePath(); c.stroke();
  for (const y of [2, 12]) { c.beginPath(); c.moveTo(-15 + (y + 8) * 0.14, y); c.lineTo(15 - (y + 8) * 0.14, y); c.stroke(); }   // los aros
  // la pintura dorada dentro, que gotea por el borde
  c.fillStyle = '#6e737b'; c.beginPath(); c.ellipse(0, -8, 16, 4, 0, 0, Math.PI * 2); c.fill();
  const oro = c.createLinearGradient(-14, -12, 14, -4); oro.addColorStop(0, '#fff1a6'); oro.addColorStop(0.5, '#f5c542'); oro.addColorStop(1, '#c9921a');
  c.fillStyle = oro; c.beginPath(); c.ellipse(0, -8.4, 14.4, 3.2, 0, 0, Math.PI * 2); c.fill();
  c.beginPath(); c.moveTo(7, -7); c.quadraticCurveTo(8, -1, 9.4, 4); c.quadraticCurveTo(11, 6, 11.6, 3); c.lineTo(12, -7); c.closePath(); c.fill();
  // el enganche del asa
  c.fillStyle = '#5a5e66'; c.beginPath(); c.arc(-15, -7, 1.6, 0, Math.PI * 2); c.fill(); c.beginPath(); c.arc(15, -7, 1.6, 0, Math.PI * 2); c.fill();
  c.fillStyle = 'rgba(255,255,255,0.9)';
  for (const [x, y, r] of [[-19, -16, 2], [19, 12, 1.5]]) { c.beginPath(); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, rr = k % 2 ? r * 0.35 : r; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } c.fill(); }
  c.restore();
}

// la rueda de skate (Elora; del monopatín rojo de Gec): la rueda vista de lado, con su rodamiento y el tornillo
function ruedaSkate(c) {
  c.save(); c.translate(0, -2);
  c.fillStyle = 'rgba(0,0,0,0.25)'; c.beginPath(); c.ellipse(2, 20, 16, 3, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#e8473a'; c.beginPath(); c.arc(0, 0, 18, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#b8302a'; c.beginPath(); c.arc(0, 0, 18, Math.PI * 0.15, Math.PI * 0.85); c.arc(0, 0, 13, Math.PI * 0.85, Math.PI * 0.15, true); c.closePath(); c.fill();
  c.strokeStyle = '#3a1a18'; c.lineWidth = 1; c.beginPath(); c.arc(0, 0, 18, 0, Math.PI * 2); c.stroke();
  c.fillStyle = '#f7d9d2'; c.globalAlpha *= 0.5; c.beginPath(); c.arc(-6, -9, 5, 0, Math.PI * 2); c.fill(); c.globalAlpha /= 0.5;
  // el rodamiento
  c.fillStyle = '#c9ccd2'; c.beginPath(); c.arc(0, 0, 8, 0, Math.PI * 2); c.fill(); c.stroke();
  c.fillStyle = '#7a7f88'; c.beginPath(); c.arc(0, 0, 5.4, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#e4e6ea'; for (let k = 0; k < 7; k++) { const a = k * Math.PI * 2 / 7; c.beginPath(); c.arc(Math.cos(a) * 3.6, Math.sin(a) * 3.6, 1.1, 0, Math.PI * 2); c.fill(); }
  c.fillStyle = '#3a3a44'; c.beginPath(); c.arc(0, 0, 1.8, 0, Math.PI * 2); c.fill();
  // brillitos
  c.fillStyle = 'rgba(255,255,255,0.9)';
  for (const [x, y, r] of [[-20, -16, 2], [20, 10, 1.5]]) { c.beginPath(); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, rr = k % 2 ? r * 0.35 : r; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } c.fill(); }
  c.restore();
}

// los regalos de la misión de Navidad (Elora): medio roto, manchado, bien cuidado, brillante con una florecita y de oro
function regalo(c, tipo) {
  c.save(); c.translate(0, 2);
  const caja = { regaloRoto: '#9a7a62', regaloManchado: '#c0394a', regaloCuidado: '#d8344a', regaloFlor: '#e86aa0', regaloOro: '#f2c230' }[tipo];
  const cinta = { regaloRoto: '#b9a48a', regaloManchado: '#e8c34a', regaloCuidado: '#ffd84a', regaloFlor: '#ffffff', regaloOro: '#fff4c0' }[tipo];
  const roto = tipo === 'regaloRoto';
  // la caja (la medio rota, torcida y con la tapa abierta)
  if (roto) c.rotate(-0.12);
  c.fillStyle = caja; c.fillRect(-16, -6, 32, 24);
  c.fillStyle = 'rgba(0,0,0,0.18)'; c.fillRect(6, -6, 10, 24);
  c.strokeStyle = '#3a2418'; c.lineWidth = 0.9; c.strokeRect(-16, -6, 32, 24);
  c.fillStyle = cinta; c.fillRect(-3, -6, 6, 24);
  // la tapa
  c.save(); if (roto) { c.translate(-18, -10); c.rotate(-0.5); c.translate(18, 10); }
  c.fillStyle = caja; c.fillRect(-18, -13, 36, 8); c.strokeRect(-18, -13, 36, 8);
  c.fillStyle = cinta; c.fillRect(-3, -13, 6, 8);
  // el lazo
  if (!roto) {
    c.fillStyle = cinta;
    for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * 6, -16, 6, 3.4, s * 0.5, 0, Math.PI * 2); c.fill(); c.stroke(); }
    c.beginPath(); c.arc(0, -15, 2.4, 0, Math.PI * 2); c.fill(); c.stroke();
  }
  c.restore();
  if (roto) {
    // rasgones y el cartón por dentro
    c.strokeStyle = '#3a2418'; c.lineWidth = 0.8;
    c.beginPath(); c.moveTo(-14, 4); c.lineTo(-9, 8); c.lineTo(-12, 12); c.moveTo(10, -2); c.lineTo(6, 4); c.lineTo(11, 7); c.stroke();
    c.fillStyle = '#d9c2a0'; c.beginPath(); c.moveTo(-9, 8); c.lineTo(-6, 10); c.lineTo(-10, 13); c.closePath(); c.fill();
  }
  if (tipo === 'regaloManchado') {
    c.fillStyle = 'rgba(80,50,30,0.55)';
    for (const [x, y, r] of [[-10, 8, 4], [9, 12, 3], [-4, 1, 2.2], [12, 0, 2.5]]) { c.beginPath(); c.ellipse(x, y, r, r * 0.7, 0.4, 0, Math.PI * 2); c.fill(); }
  }
  if (tipo === 'regaloFlor') {
    // la florecita en el lazo y brillo
    for (let k = 0; k < 5; k++) { const a = k * Math.PI * 2 / 5; c.fillStyle = '#ffd1e6'; c.beginPath(); c.arc(Math.cos(a) * 3.2, -15 + Math.sin(a) * 3.2, 2.4, 0, Math.PI * 2); c.fill(); }
    c.fillStyle = '#ffd84a'; c.beginPath(); c.arc(0, -15, 1.8, 0, Math.PI * 2); c.fill();
  }
  if (tipo === 'regaloFlor' || tipo === 'regaloOro' || tipo === 'regaloCuidado') {
    c.fillStyle = 'rgba(255,255,255,0.9)';
    const brillos = tipo === 'regaloCuidado' ? [[18, -18, 1.6]] : [[-21, -16, 2.4], [20, -2, 2], [17, 20, 1.6], [-20, 14, 1.4]];
    for (const [x, y, r] of brillos) { c.beginPath(); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, rr = k % 2 ? r * 0.35 : r; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } c.fill(); }
  }
  if (tipo === 'regaloOro') { c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(-14, -4, 6, 20); }
  c.restore();
}

// el plato de bolitas de pulpo en un pinchito (Elora) [PROVISIONAL]
function bolitasPulpo(c) {
  c.save(); c.translate(0, 4);
  // el plato
  c.fillStyle = '#e9eef2'; c.beginPath(); c.ellipse(0, 12, 22, 7, 0, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#8a96a0'; c.lineWidth = 0.8; c.stroke();
  c.strokeStyle = '#c2ccd4'; c.beginPath(); c.ellipse(0, 11.5, 15, 4.6, 0, 0, Math.PI * 2); c.stroke();
  // el pinchito de madera, en diagonal, con tres bolitas
  c.save(); c.translate(0, 2); c.rotate(-0.35);
  c.fillStyle = '#c9a26a'; c.fillRect(-24, -1, 48, 2);
  for (const x of [-11, 0, 11]) {
    c.fillStyle = '#c87a32'; c.beginPath(); c.arc(x, 0, 6, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#a85d22'; c.beginPath(); c.arc(x + 1.5, 1.5, 4, 0, Math.PI * 2); c.fill();
    // la salsa y la mayonesa por encima
    c.fillStyle = '#5a2e14'; c.beginPath(); c.ellipse(x, -2.6, 4.6, 2.4, 0, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#f7f1d8'; c.lineWidth = 0.9; c.beginPath(); c.moveTo(x - 4, -3); c.quadraticCurveTo(x - 1, -1, x + 1, -4); c.quadraticCurveTo(x + 3, -2, x + 4, -3.4); c.stroke();
    c.fillStyle = '#5fae4a'; for (const [dx, dy] of [[-2, -4], [2, -3], [0, -5]]) c.fillRect(x + dx, dy, 1, 1);   // el perejil
  }
  c.restore();
  c.restore();
}

// el pececito de peluche (Elora)
function pezPeluche(c) {
  c.save(); c.translate(-2, 0);
  // la cola
  c.fillStyle = '#f2a03c'; c.beginPath(); c.moveTo(12, 0); c.quadraticCurveTo(22, -12, 25, -10); c.quadraticCurveTo(21, 0, 25, 10); c.quadraticCurveTo(22, 12, 12, 0); c.fill();
  // el cuerpo, gordito y blandito
  c.fillStyle = '#f7b84e'; c.beginPath(); c.ellipse(-2, 0, 17, 13, 0, 0, Math.PI * 2); c.fill();
  // rayas blancas
  c.fillStyle = '#fff4e0'; for (const x of [-6, 4]) { c.beginPath(); c.ellipse(x, 0, 2.6, 11.5 - Math.abs(x) * 0.25, 0, 0, Math.PI * 2); c.fill(); }
  // aletas
  c.fillStyle = '#f2a03c'; c.beginPath(); c.moveTo(-6, -12); c.quadraticCurveTo(0, -20, 6, -12); c.closePath(); c.fill();
  c.beginPath(); c.ellipse(-1, 7, 4.5, 2.4, 0.5, 0, Math.PI * 2); c.fill();
  // costuras de peluche
  c.strokeStyle = '#c47a26'; c.lineWidth = 0.7; c.setLineDash([1.4, 1.2]);
  c.beginPath(); c.ellipse(-2, 0, 17, 13, 0, 0, Math.PI * 2); c.stroke(); c.setLineDash([]);
  // el ojo de botón y la boquita
  c.fillStyle = '#2a1d2a'; c.beginPath(); c.arc(-11, -3, 2.6, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#fff'; c.fillRect(-12, -4.2, 1, 1);
  c.strokeStyle = '#2a1d2a'; c.lineWidth = 0.6; for (const a of [0, Math.PI / 2, Math.PI / 4, -Math.PI / 4]) { c.beginPath(); c.moveTo(-11 + Math.cos(a) * 0.9, -3 + Math.sin(a) * 0.9); c.lineTo(-11 - Math.cos(a) * 0.9, -3 - Math.sin(a) * 0.9); c.stroke(); }
  c.strokeStyle = '#a2452a'; c.lineWidth = 0.9; c.beginPath(); c.arc(-17, 3, 2, -0.6 * Math.PI, 0.4 * Math.PI); c.stroke();
  c.fillStyle = 'rgba(240,110,120,0.5)'; c.beginPath(); c.ellipse(-12, 3, 2.2, 1.3, 0, 0, Math.PI * 2); c.fill();   // mofletes
  // la etiqueta de peluche: una tira de tela cosida en la costura de abajo que cuelga, con un corazón y letritas
  c.save(); c.translate(8, 10.5); c.rotate(0.35);
  c.fillStyle = '#fdfbf5'; c.beginPath(); c.moveTo(-2.6, 0); c.lineTo(2.6, 0); c.lineTo(2.9, 11); c.lineTo(0, 12.4); c.lineTo(-2.9, 11); c.closePath(); c.fill();
  c.strokeStyle = '#b9b2a4'; c.lineWidth = 0.4; c.stroke();
  c.fillStyle = 'rgba(0,0,0,0.12)'; c.fillRect(-2.6, 0, 5.2, 1.3);   // el pliegue donde está cosida
  c.fillStyle = '#d64f6a'; c.beginPath(); c.moveTo(0, 5.2); c.bezierCurveTo(-2.2, 3.4, -1.2, 1.9, 0, 3.1); c.bezierCurveTo(1.2, 1.9, 2.2, 3.4, 0, 5.2); c.fill();   // corazón
  c.fillStyle = '#8b8577'; for (const y of [6.8, 8.2, 9.6]) c.fillRect(-1.8, y, 3.6 - (y > 9 ? 1.2 : 0), 0.45);   // letritas
  c.restore();
  c.strokeStyle = '#c47a26'; c.lineWidth = 0.6; c.beginPath(); c.moveTo(5.5, 10.8); c.lineTo(10.5, 12.6); c.stroke();   // la puntada que la sujeta
  c.restore();
}

// pegatina con borde blanco y sombra, como las de la linterna de los trinkets (Elora)
function pegatinaR(ctx, x, y, giro, dibujo) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(giro);
  ctx.save(); ctx.translate(0.8, 1.2); dibujo(ctx, 'rgba(0,0,0,0.45)', 2); ctx.restore();
  dibujo(ctx, '#ffffff', 2);
  dibujo(ctx, null, 0);
  ctx.restore();
}
function circuloR(c, x, y, r, col) { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fillStyle = col; c.fill(); }

// el cargador de móvil con pegatinas de lagarto y cocodrilo (Elora)
function cargadorPegatinas(c) {
  c.save(); c.translate(0, -2);
  // el cable que sale por abajo, con curva
  c.strokeStyle = '#666'; c.lineWidth = 2.2; c.lineCap = 'round';
  c.beginPath(); c.moveTo(0, 18); c.quadraticCurveTo(8, 28, 16, 32); c.stroke();
  // el conector USB al final del cable
  c.fillStyle = '#999'; c.beginPath(); rr(c, 14, 30, 5, 3, 1); c.fill();
  c.strokeStyle = '#666'; c.lineWidth = 0.6; c.beginPath(); rr(c, 14, 30, 5, 3, 1); c.stroke();
  // el bloque del cargador: forma de cubo con perspectiva (el típico cuadrado gordito)
  c.fillStyle = '#f0f0f0'; c.beginPath(); rr(c, -15, -18, 30, 36, 5); c.fill();
  c.strokeStyle = TINTA; c.lineWidth = 0.9; c.beginPath(); rr(c, -15, -18, 30, 36, 5); c.stroke();
  // las clavijas arriba (las patitas del enchufe)
  c.fillStyle = '#aaa'; c.strokeStyle = '#777'; c.lineWidth = 0.7;
  c.fillRect(-7, -24, 3, 8); c.strokeRect(-7, -24, 3, 8);
  c.fillRect(4, -24, 3, 8); c.strokeRect(4, -24, 3, 8);
  // brillo lateral
  c.fillStyle = 'rgba(255,255,255,0.5)'; c.fillRect(-13, -15, 4, 30);
  // pegatina de lagarto (como la de la linterna: borde blanco y sombra)
  pegatinaR(c, -2, -5, -0.15, (ctx, color, e) => {
    const verde = color || '#3fae4f';
    ctx.save(); ctx.scale(1.4, 0.8); circuloR(ctx, -0.5, 0, 3 + e, verde); ctx.restore();
    circuloR(ctx, 5, -0.5, 2.2 + e, verde);
    ctx.strokeStyle = verde; ctx.lineWidth = 1.2 + e; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(-5, 0); ctx.quadraticCurveTo(-9, 4, -8, -3);
    ctx.moveTo(-2, -2); ctx.lineTo(-3.5, -5); ctx.moveTo(2, -2); ctx.lineTo(3.5, -5);
    ctx.moveTo(-2, 2); ctx.lineTo(-3.5, 5); ctx.moveTo(2, 2); ctx.lineTo(3.5, 5); ctx.stroke();
    if (!color) circuloR(ctx, 5.8, -1.5, 0.6, '#1c1c22');
  });
  // pegatina de cocodrilo (mismo estilo)
  pegatinaR(c, 1, 8, 0.1, (ctx, color, e) => {
    const verde = color || '#2a8a3a';
    ctx.save(); ctx.scale(1.5, 0.7); circuloR(ctx, 0, 0, 3.5 + e, verde); ctx.restore();
    // hocico largo
    ctx.fillStyle = verde; ctx.beginPath();
    ctx.moveTo(-5, -1.2 - e); ctx.lineTo(-10 - e, -0.6); ctx.lineTo(-10 - e, 0.6); ctx.lineTo(-5, 1.2 + e); ctx.closePath(); ctx.fill();
    if (!color) {
      circuloR(ctx, -8, -0.8, 0.5, '#1c1c22');
      ctx.fillStyle = '#fff';
      for (let x = -9; x < -5.5; x += 1.5) { ctx.beginPath(); ctx.moveTo(x, 0.6); ctx.lineTo(x + 0.4, 1.8); ctx.lineTo(x + 0.8, 0.6); ctx.fill(); }
    }
    ctx.strokeStyle = verde; ctx.lineWidth = 1 + e; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(5.5, 0); ctx.quadraticCurveTo(9 + e, 1, 10 + e, -1); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-3, 2); ctx.lineTo(-4.5, 4.5 + e); ctx.moveTo(3, 2); ctx.lineTo(4.5, 4.5 + e);
    ctx.moveTo(-3, -2); ctx.lineTo(-4.5, -4.5 - e); ctx.moveTo(3, -2); ctx.lineTo(4.5, -4.5 - e); ctx.stroke();
  });
  c.restore();
}

// dos cuadernos del instituto juntos, de colores distintos (Elora)
function cuadernoInstituto(c) {
  c.save();
  // cuaderno de atrás (rojo, un poco girado y desplazado)
  c.save(); c.translate(6, -1); c.rotate(0.15);
  unCuaderno(c, '#d94b4b', '#b03333', '#ff6b6b');
  c.restore();
  // cuaderno de delante (azul)
  c.save(); c.translate(-4, 1); c.rotate(-0.08);
  unCuaderno(c, '#5b8dd9', '#3a6bb5', '#ffd84a');
  c.restore();
  c.restore();
}
function unCuaderno(c, color, oscuro, deco) {
  // la portada
  c.fillStyle = color; c.beginPath(); rr(c, -12, -16, 24, 32, 3); c.fill();
  c.strokeStyle = TINTA; c.lineWidth = 0.7; c.beginPath(); rr(c, -12, -16, 24, 32, 3); c.stroke();
  // franja oscura arriba
  c.fillStyle = oscuro; c.beginPath(); rr(c, -12, -16, 24, 9, 3); c.fill();
  c.fillStyle = oscuro; c.fillRect(-12, -10, 24, 3);
  // etiqueta blanca
  c.fillStyle = '#fff'; c.beginPath(); rr(c, -7, -3, 14, 10, 2); c.fill();
  c.strokeStyle = '#aaa'; c.lineWidth = 0.35; c.beginPath(); rr(c, -7, -3, 14, 10, 2); c.stroke();
  // rayitas
  c.fillStyle = '#bbb';
  c.fillRect(-4.5, -0.5, 9, 0.7); c.fillRect(-4.5, 2, 7, 0.7); c.fillRect(-4.5, 4.2, 8, 0.7);
  // espiral a la izquierda
  c.strokeStyle = '#888'; c.lineWidth = 1;
  for (let y = -13; y <= 12; y += 3.5) { c.beginPath(); c.arc(-12, y, 2.2, -Math.PI * 0.5, Math.PI * 0.5); c.stroke(); }
  // detalle decorativo en la esquina
  c.fillStyle = deco;
  c.save(); c.translate(6, 11);
  for (let k = 0; k < 5; k++) { const a = k * Math.PI * 2 / 5 - Math.PI / 2; c.beginPath(); c.lineTo(Math.cos(a) * 2.5, Math.sin(a) * 2.5); c.lineTo(Math.cos(a + Math.PI / 5) * 1, Math.sin(a + Math.PI / 5) * 1); c.lineTo(0, 0); c.fill(); }
  c.restore();
}

export function drawReliquia(ctx, id, cx, cy, tam) {
  ctx.save(); ctx.translate(cx, cy); const k = tam / 64; ctx.scale(k, k); ctx.translate(0, 6);
  if (id === 'girasolMaceta') { girasol(ctx); maceta(ctx); }
  else if (id === 'maceta') { ctx.translate(0, -10); maceta(ctx); }
  else if (id === 'diamante') diamante(ctx);
  else if (id === 'pinturaDorada') pinturaDorada(ctx);
  else if (id === 'cuboDorado') cuboDorado(ctx);
  else if (id === 'ruedaSkate') ruedaSkate(ctx);
  else if (id.startsWith('regalo')) regalo(ctx, id);
  else if (id === 'bolitasPulpo') bolitasPulpo(ctx);
  else if (id === 'pezPeluche') pezPeluche(ctx);
  else if (id === 'cargadorPegatinas') cargadorPegatinas(ctx);
  else if (id === 'cuadernoInstituto') cuadernoInstituto(ctx);
  ctx.restore();
}

// un <canvas> con la reliquia, para las pantallas (vender, misiones)
export function lienzoReliquia(id, tam) {
  const cv = document.createElement('canvas'); const d = 2;
  cv.width = tam * d; cv.height = tam * d; cv.style.width = tam + 'px'; cv.style.height = tam + 'px';
  const c = cv.getContext('2d'); c.scale(d, d); drawReliquia(c, id, tam / 2, tam / 2, tam * 0.92);
  return cv;
}
