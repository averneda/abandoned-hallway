// El cuervo de la tienda de los fines de semana (idea de Elora, 19-12-2026): viene los fines de semana, te da misiones
// y te intercambia sus objetos. Lleva un vestido largo y misterioso. Dibujo de Clad, para que Elora lo corrija
// [PROVISIONAL]. Mismo tamaño que los personajes: los pies en y = 10 y la cabeza por y = -14.
const dot = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); };
const TINTA = '#120f16';

export function drawCuervo(ctx, x, y, facing = 'down', walk = 0, opts = {}) {
  const back = facing === 'up', lado = facing === 'left' ? -1 : facing === 'right' ? 1 : 0;
  const pluma = '#1d1a24', plumaClara = '#3a3446', brillo = '#5b5a8a';
  const tela = '#3b2552', telaOsc = '#26173a', borde = '#c9a54a';
  const ola = Math.sin(walk) * 0.8;
  ctx.save(); ctx.translate(x, y);
  if (!opts.sinSuelo) { ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.ellipse(0, 10, 12, 4.5, 0, 0, Math.PI * 2); ctx.fill(); }
  // las patas de pájaro que asoman por debajo del vestido
  ctx.strokeStyle = '#8a8070'; ctx.lineWidth = 1; ctx.lineCap = 'round';
  for (const s of [-1, 1]) {
    const fx = s * 3.2;
    ctx.beginPath(); ctx.moveTo(fx, 7); ctx.lineTo(fx, 9.6);
    for (const d of [-1.6, 0, 1.6]) { ctx.moveTo(fx, 9.6); ctx.lineTo(fx + d, 10.4); }
    ctx.stroke();
  }
  // el vestido largo, con capucha caída sobre los hombros, roto por abajo, con estrellitas y lunas doradas
  const vestido = () => {
    ctx.beginPath(); ctx.moveTo(-5, -9);
    ctx.quadraticCurveTo(-10, -2, -10.5 + ola, 7.5);
    for (let k = 0; k <= 8; k++) ctx.lineTo(-10.5 + ola + k * 21 / 8, k % 2 ? 9.4 : 7.2);
    ctx.quadraticCurveTo(10, -2, 5, -9); ctx.closePath();
  };
  ctx.fillStyle = tela; vestido(); ctx.fill();
  ctx.save(); vestido(); ctx.clip();
  ctx.fillStyle = telaOsc; ctx.globalAlpha *= 0.7; ctx.fillRect(3, -10, 8, 20); ctx.globalAlpha /= 0.7;
  // la tira dorada del borde de abajo y del medio
  ctx.strokeStyle = borde; ctx.lineWidth = 0.7;
  ctx.beginPath(); ctx.moveTo(-11 + ola, 6); ctx.lineTo(11 + ola, 6); ctx.stroke();
  if (!back) { ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(0, 6); ctx.stroke(); }
  // estrellitas
  ctx.fillStyle = borde;
  for (const [sx, sy, r] of [[-5.5, -1, 0.7], [5, 2.5, 0.6], [-3, 4, 0.5], [6.5, -3, 0.5]]) {
    ctx.beginPath(); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, rr = k % 2 ? r * 0.4 : r; ctx.lineTo(sx + Math.cos(a) * rr, sy + Math.sin(a) * rr); } ctx.fill();
  }
  ctx.restore();
  ctx.strokeStyle = TINTA; ctx.lineWidth = 0.6; vestido(); ctx.stroke();
  // las alas-mano que salen de las mangas anchas (con plumas como deditos); de frente, una sujeta una cinta
  for (const s of [-1, 1]) {
    ctx.fillStyle = tela; ctx.beginPath(); ctx.moveTo(s * 5, -7); ctx.quadraticCurveTo(s * 10.5, -4, s * 10, 0.5); ctx.lineTo(s * 6.5, 1); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = TINTA; ctx.lineWidth = 0.5; ctx.stroke();
    ctx.fillStyle = pluma;
    for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.ellipse(s * (8 + k * 0.8), 1.4 + k * 1.1, 0.8, 2, s * 0.5, 0, Math.PI * 2); ctx.fill(); }
  }
  if (!back && !opts.sinCinta) {
    ctx.fillStyle = '#26232c'; ctx.fillRect(7.4, -0.2, 6, 3.8);
    ctx.fillStyle = '#e8e6ef'; ctx.fillRect(8.2, 0.5, 1.4, 1.1); ctx.fillRect(11.2, 0.5, 1.4, 1.1);
  }
  // la capucha caída por detrás de la cabeza
  ctx.fillStyle = telaOsc; ctx.beginPath(); ctx.ellipse(0, -10.5, 8.6, 4.2, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = borde; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.ellipse(0, -10.5, 8.6, 4.2, 0, Math.PI * 0.05, Math.PI * 0.95); ctx.stroke();
  // la cabeza negra con plumitas de punta arriba
  const hx = lado * 1.2, hy = -15;
  ctx.fillStyle = pluma; dot(ctx, hx, hy, 7.2);
  ctx.beginPath(); ctx.moveTo(hx - 2.5, hy - 6.4); ctx.lineTo(hx - 0.8, hy - 10); ctx.lineTo(hx + 0.4, hy - 6.6); ctx.lineTo(hx + 2, hy - 9.4); ctx.lineTo(hx + 2.8, hy - 6); ctx.closePath(); ctx.fill();
  ctx.fillStyle = brillo; ctx.globalAlpha *= 0.55; ctx.beginPath(); ctx.ellipse(hx - 2.6, hy - 3, 2.4, 1.4, -0.6, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha /= 0.55;
  if (back) { ctx.restore(); return; }
  if (lado) {
    // de lado (Elora: el pico tiene que salir hacia delante, de perfil): un solo ojo y el pico largo y curvo
    ctx.fillStyle = '#f2e9c9'; dot(ctx, hx + lado * 2.4, hy - 1.6, 1.9);
    ctx.fillStyle = TINTA; dot(ctx, hx + lado * 2.9, hy - 1.5, 1.05);
    ctx.fillStyle = '#fff'; dot(ctx, hx + lado * 2.5, hy - 2, 0.4);
    ctx.fillStyle = '#6e6a74';
    ctx.beginPath(); ctx.moveTo(hx + lado * 5.2, hy - 0.6);
    ctx.quadraticCurveTo(hx + lado * 10, hy - 0.4, hx + lado * 12.4, hy + 2.4);
    ctx.quadraticCurveTo(hx + lado * 9, hy + 2.4, hx + lado * 5.6, hy + 3.2); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = TINTA; ctx.lineWidth = 0.4; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(hx + lado * 5.6, hy + 1.5); ctx.lineTo(hx + lado * 10.5, hy + 2); ctx.stroke();   // la raya de la boca
  } else {
    // de frente: los ojos, uno brillante y listo y el otro medio cerrado (misterioso), y el pico hacia abajo
    ctx.fillStyle = '#f2e9c9'; dot(ctx, hx - 2.8, hy - 1.2, 1.8);
    ctx.fillStyle = TINTA; dot(ctx, hx - 2.5, hy - 1.1, 1);
    ctx.fillStyle = '#fff'; dot(ctx, hx - 2.9, hy - 1.6, 0.4);
    ctx.fillStyle = '#f2e9c9'; dot(ctx, hx + 2.8, hy - 1.2, 1.8);
    ctx.fillStyle = TINTA; dot(ctx, hx + 3.1, hy - 1, 1);
    ctx.fillStyle = pluma; ctx.beginPath(); ctx.ellipse(hx + 2.8, hy - 2.3, 2.1, 1.3, 0, Math.PI, Math.PI * 2); ctx.fill();   // el párpado
    ctx.fillStyle = '#6e6a74';
    ctx.beginPath(); ctx.moveTo(hx - 2.2, hy + 1); ctx.quadraticCurveTo(hx, hy + 0.6, hx + 0.3, hy + 5.8);
    ctx.quadraticCurveTo(hx - 0.4, hy + 4.4, hx - 0.6, hy + 4.6); ctx.quadraticCurveTo(hx - 1.6, hy + 2.6, hx - 2.2, hy + 1); ctx.closePath();
    ctx.beginPath(); ctx.moveTo(hx - 2.2, hy + 1); ctx.lineTo(hx + 2.2, hy + 1); ctx.quadraticCurveTo(hx + 0.6, hy + 3.4, hx, hy + 5.8); ctx.quadraticCurveTo(hx - 0.6, hy + 3.4, hx - 2.2, hy + 1); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = TINTA; ctx.lineWidth = 0.4; ctx.stroke();
  }
  // un colgante dorado con forma de luna
  ctx.fillStyle = borde; dot(ctx, 0, -6.6, 1.3); ctx.fillStyle = tela; dot(ctx, 0.6, -6.9, 1.05);
  ctx.restore();
}
