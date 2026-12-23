// Todo lo que se ve dentro del lienzo: sala, personajes, objetos y efectos.
import { AJUSTES, ESPECIALES, OFICIOS, HORAS, SALA, SORPRESAS, pasoEco, posEco, posJefe, sorpresa, vaiven } from './sim.js';
import { MARCA } from './marca.js';

export const W = 1280;
export const H = 720;
const TINTA = '#14262e';
export const C = { tinta: TINTA, amarillo: '#ffd21f', coral: '#ff5a48', crema: '#fff6df', ciruela: '#35204d' };
const TAU = Math.PI * 2;
const TITULO = "'Bagel', 'Arial Rounded MT Bold', sans-serif";
const TEXTO = "'Figtree', system-ui, sans-serif";

const caja = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
const relleno = (c, color, linea = 3) => { c.fillStyle = color; c.fill(); if (linea) { c.lineWidth = linea; c.strokeStyle = TINTA; c.stroke(); } };
const elipse = (c, x, y, rx, ry) => { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); };

/* ---------- Objetos: cada uno se dibuja una vez, con borde de pegatina ---------- */

const ICONOS = {
  cafe(c) {
    c.beginPath(); c.arc(15, 2, 8, 0, TAU); c.lineWidth = 5; c.strokeStyle = TINTA; c.stroke();
    caja(c, -17, -11, 30, 28, [3, 3, 11, 11]); relleno(c, '#ffffff');
    elipse(c, -2, -10, 14, 5); relleno(c, '#7a4326');
    c.fillStyle = C.coral; c.fillRect(-15.5, 0, 27, 6);
  },
  correo(c) {
    caja(c, -21, -14, 42, 29, 4); relleno(c, '#ffffff');
    c.beginPath(); c.moveTo(-20, -11); c.lineTo(0, 5); c.lineTo(20, -11); c.stroke();
    elipse(c, 19, -13, 8, 8); relleno(c, C.coral);
    c.fillStyle = '#fff'; c.font = `11px ${TITULO}`; c.textAlign = 'center'; c.fillText('99', 19, -9);
  },
  cruasan(c) {
    c.beginPath(); c.moveTo(-21, 12); c.quadraticCurveTo(-22, -16, 0, -17); c.quadraticCurveTo(22, -16, 21, 12);
    c.quadraticCurveTo(13, 14, 10, 3); c.quadraticCurveTo(0, -4, -10, 3); c.quadraticCurveTo(-13, 14, -21, 12); c.closePath();
    relleno(c, '#e89a3c');
    c.beginPath(); for (const s of [-1, 1]) { c.moveTo(s * 5, -16); c.lineTo(s * 4, -1); c.moveTo(s * 15, -10); c.lineTo(s * 10, 2); }
    c.lineWidth = 2.5; c.stroke();
  },
  papel(c) {
    c.rotate(-0.12); caja(c, -12, -18, 28, 35, 3); relleno(c, '#cfe6ea');
    c.rotate(0.2); caja(c, -16, -17, 28, 35, 3); relleno(c, '#ffffff');
    c.beginPath(); for (const y of [-9, -2, 5]) { c.moveTo(-10, y); c.lineTo(6, y); } c.lineWidth = 2.5; c.stroke();
    c.fillStyle = C.coral; c.fillRect(-10, 10, 9, 4);
  },
  taper(c) {
    caja(c, -20, -5, 40, 21, [3, 3, 9, 9]); relleno(c, '#bfe9f0');
    caja(c, -15, 3, 30, 9, 4); c.fillStyle = '#f08a3c'; c.fill();
    caja(c, -23, -13, 46, 10, 4); relleno(c, '#2f8fd0');
  },
  planta(c) {
    for (const [a, l] of [[-0.75, 23], [0, 28], [0.75, 23]]) {
      c.save(); c.translate(0, 4); c.rotate(a); elipse(c, 0, -l / 2, 6.5, l / 2); relleno(c, '#4fbf67'); c.restore();
    }
    c.beginPath(); c.moveTo(-13, 2); c.lineTo(13, 2); c.lineTo(9, 19); c.lineTo(-9, 19); c.closePath(); relleno(c, '#e8743b');
  },
  disquete(c) {
    caja(c, -18, -18, 36, 36, 4); relleno(c, '#4b67d1');
    c.fillStyle = '#fff'; c.fillRect(-11, 0, 22, 15); c.fillStyle = '#c9d2dd'; c.fillRect(-9, -16, 18, 11);
    c.fillStyle = TINTA; c.fillRect(3, -14, 4, 7);
  },
  nota(c) {
    c.rotate(0.08);
    c.beginPath(); c.moveTo(-18, -18); c.lineTo(18, -18); c.lineTo(18, 8); c.lineTo(8, 18); c.lineTo(-18, 18); c.closePath(); relleno(c, '#ff9ecb');
    c.beginPath(); c.moveTo(18, 8); c.lineTo(8, 8); c.lineTo(8, 18); c.stroke();
    c.fillStyle = TINTA; c.font = `22px ${TITULO}`; c.textAlign = 'center'; c.fillText('!', -2, 6);
  },
  auriculares(c) {
    c.beginPath(); c.arc(0, 3, 16, Math.PI, 0); c.lineWidth = 10; c.strokeStyle = TINTA; c.stroke(); c.lineWidth = 4.5; c.strokeStyle = '#a9a0ff'; c.stroke(); c.strokeStyle = TINTA;
    for (const s of [-1, 1]) { caja(c, s * 16 - 6, 0, 12, 18, 5); relleno(c, '#7f6bd1'); }
  },
  reloj(c) {
    for (const s of [-1, 1]) { elipse(c, s * 12, -15, 7, 6); relleno(c, C.coral); c.beginPath(); c.moveTo(s * 9, 13); c.lineTo(s * 13, 19); c.lineWidth = 4; c.stroke(); }
    elipse(c, 0, 1, 18, 18); relleno(c, '#fff'); c.beginPath(); c.moveTo(0, -9); c.lineTo(0, 1); c.lineTo(8, 5); c.lineWidth = 3.5; c.stroke();
  },
  paraguas(c) {
    c.beginPath(); c.moveTo(0, -4); c.lineTo(0, 14); c.arc(5, 14, 5, Math.PI, 0, true); c.lineWidth = 4; c.stroke();
    c.beginPath(); c.arc(0, 0, 22, Math.PI, 0); c.quadraticCurveTo(15, -6, 7.5, 0); c.quadraticCurveTo(0, -6, -7.5, 0); c.quadraticCurveTo(-15, -6, -22, 0); c.closePath(); relleno(c, '#3fb7e8');
    c.beginPath(); c.moveTo(-7.5, 0); c.quadraticCurveTo(-7, -14, 0, -22); c.quadraticCurveTo(7, -14, 7.5, 0); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 2.5; c.stroke();
  },
  donut(c) {
    elipse(c, 0, 0, 22, 21); relleno(c, '#d9913f');
    elipse(c, 0, -2, 18, 16); c.fillStyle = '#ff6fae'; c.fill();
    ['#fff', C.amarillo, '#5fd3e0', '#fff', C.amarillo, '#5fd3e0'].forEach((k, i) => {
      c.save(); c.rotate(i * 1.05 + 0.3); c.fillStyle = k; c.fillRect(9.5, -1.5, 6, 3); c.restore();
    });
    elipse(c, 0, -1, 6.5, 6); relleno(c, '#fff', 2.5);
  },
};
const pegatinas = {};
export function pegatina(nombre) {
  if (pegatinas[nombre]) return pegatinas[nombre];
  const S = 192, base = new OffscreenCanvas(S, S), b = base.getContext('2d');
  b.translate(S / 2, S / 2); b.scale(2.5, 2.5); b.lineJoin = b.lineCap = 'round'; b.strokeStyle = TINTA; b.lineWidth = 3;
  ICONOS[nombre](b);
  const blanco = new OffscreenCanvas(S, S), w = blanco.getContext('2d');
  w.drawImage(base, 0, 0); w.globalCompositeOperation = 'source-in'; w.fillStyle = '#fff'; w.fillRect(0, 0, S, S);
  const fin = new OffscreenCanvas(S, S), f = fin.getContext('2d');
  for (let i = 0; i < 20; i++) f.drawImage(blanco, Math.cos(i / 20 * TAU) * 9, Math.sin(i / 20 * TAU) * 9);
  f.drawImage(base, 0, 0);
  return (pegatinas[nombre] = fin);
}
const icono = (c, n, x, y, s = 1, giro = 0) => {
  c.save(); c.translate(x, y); c.rotate(giro); c.scale(s, s); c.drawImage(pegatina(n), -38.4, -38.4, 76.8, 76.8); c.restore();
};

/* ---------- Personaje ---------- */

const ROPA = {
  yo: { piel: '#f7c59a', pelo: '#40281f', chaleco: C.amarillo, banda: '#ffffff', pierna: '#27404c' },
  eco: { piel: '#ffb7a4', pelo: '#7d1f2c', chaleco: C.coral, banda: '#ffd3c9', pierna: '#7d1f2c' },
  jefe: { piel: '#f0b48c', pelo: '#aab4bb', chaleco: '#3b4a66', banda: '#3b4a66', pierna: '#232d40' },
};
// Lo comprado en la tienda. Los gorros los llevan también tus otros yoes.
export const vestido = {};
const CHALECOS = { azul: '#58b4ff', verde: '#7ddc6f', morado: '#bd97ff' };
const GORROS = {
  gorra(c) {
    c.beginPath(); c.moveTo(12, -44); c.quadraticCurveTo(34, -46, 35, -38); c.quadraticCurveTo(24, -37, 12, -38); c.closePath(); relleno(c, '#1f6fd0');
    c.beginPath(); c.moveTo(-21, -39); c.quadraticCurveTo(-22, -63, 0, -63); c.quadraticCurveTo(21, -63, 20, -39); c.closePath(); relleno(c, '#2f8fe8'); elipse(c, 0, -63, 3.5, 3); relleno(c, '#fff', 2);
  },
  fiesta(c) {
    c.beginPath(); c.moveTo(-15, -47); c.lineTo(1, -84); c.lineTo(16, -47); c.quadraticCurveTo(0, -41, -15, -47); c.closePath(); relleno(c, '#ff6fae');
    c.fillStyle = C.amarillo; for (const [x, y] of [[-6, -53], [6, -56], [0, -68]]) { elipse(c, x, y, 3, 3); c.fill(); } elipse(c, 1, -85, 6, 6); relleno(c, '#5fd3e0');
  },
  cocinero(c) {
    c.beginPath(); c.moveTo(-15, -58); c.bezierCurveTo(-32, -62, -26, -84, -10, -80); c.bezierCurveTo(-6, -92, 10, -92, 12, -80); c.bezierCurveTo(28, -84, 32, -62, 15, -58); c.closePath(); relleno(c, '#fff');
    caja(c, -17, -60, 34, 15, 3); relleno(c, '#fff');
  },
  vikingo(c) {
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 17, -48); c.quadraticCurveTo(s * 34, -48, s * 32, -72); c.quadraticCurveTo(s * 24, -60, s * 14, -58); c.closePath(); relleno(c, '#fff1d0'); }
    c.beginPath(); c.moveTo(-21, -40); c.quadraticCurveTo(-21, -66, 0, -66); c.quadraticCurveTo(21, -66, 20, -40); c.closePath(); relleno(c, '#a9b7c0'); caja(c, -22, -46, 44, 8, 3); relleno(c, '#d9a63c');
  },
  corona(c) {
    c.beginPath(); c.moveTo(-18, -46); c.lineTo(-21, -72); c.lineTo(-9, -60); c.lineTo(0, -77); c.lineTo(9, -60); c.lineTo(21, -72); c.lineTo(18, -46); c.closePath(); relleno(c, '#ffc928');
    for (const [x, k] of [[-10, '#ff5a48'], [0, '#5fd3e0'], [10, '#ff5a48']]) { elipse(c, x, -52, 3, 3); relleno(c, k, 1.5); }
  },
};
export function persona(c, x, y, o = {}) {
  const { ropa = 'yo', fase = 0, anda = 0, mira = 1, hora = '', objeto, cara = 'normal', alfa = 1, escala = 1, salto = 0, mirax = 0, miray = 0 } = o;
  const chaleco = o.chaleco ?? vestido.chaleco, gorro = o.gorro ?? vestido.gorro;
  const k = ropa === 'yo' && CHALECOS[chaleco] ? { ...ROPA.yo, chaleco: CHALECOS[chaleco] } : ROPA[ropa], paso = Math.sin(fase) * anda, bote = Math.abs(Math.cos(fase)) * 3 * anda;
  c.save(); c.globalAlpha *= alfa; c.translate(x, y); c.scale(escala, escala); c.lineJoin = c.lineCap = 'round'; c.strokeStyle = TINTA;
  c.fillStyle = 'rgba(8,18,26,.32)'; elipse(c, 0, 20, 21 - Math.min(8, salto / 4), 7); c.fill();
  c.translate(0, -salto);
  for (const s of [-1, 1]) {
    const px = s * 7, py = 19 - Math.max(0, s * paso) * 7;
    c.beginPath(); c.moveTo(px, 6); c.lineTo(px + s * paso * 3, py);
    c.lineWidth = 12; c.strokeStyle = TINTA; c.stroke(); c.lineWidth = 6.5; c.strokeStyle = k.pierna; c.stroke();
  }
  c.translate(0, -bote); c.rotate(mirax * 0.09 * anda);
  const brazo = (s, sube) => {
    c.beginPath(); c.moveTo(s * 15, -8);
    c.quadraticCurveTo(s * 23, sube ? -14 : 0, s * (sube ? 25 : 20), sube ? -27 : 7 - s * paso * 5);
    c.lineWidth = 11; c.strokeStyle = TINTA; c.stroke(); c.lineWidth = 5.5; c.strokeStyle = k.piel; c.stroke();
  };
  brazo(-1, cara === 'feliz'); brazo(1, cara === 'feliz' || objeto);
  caja(c, -17, -15, 34, 28, 10); c.strokeStyle = TINTA; relleno(c, k.chaleco);
  c.fillStyle = k.banda; c.fillRect(-15.5, 2, 31, 5);
  if (hora) { c.fillStyle = TINTA; c.font = `12px ${TITULO}`; c.textAlign = 'center'; c.fillText(hora, 0, -1); }
  else { c.beginPath(); c.moveTo(-6, -14); c.lineTo(0, -5); c.lineTo(6, -14); c.lineWidth = 2.5; c.stroke(); }
  if (ropa === 'jefe') { c.beginPath(); c.moveTo(-3, -13); c.lineTo(3, -13); c.lineTo(5, 5); c.lineTo(0, 10); c.lineTo(-5, 5); c.closePath(); relleno(c, C.coral, 2); }
  // cabeza
  c.save(); c.scale(mira < 0 ? -1 : 1, 1);
  elipse(c, 0, -32, 19, 18); relleno(c, k.piel);
  c.beginPath(); c.moveTo(-19, -31); c.quadraticCurveTo(-23, -54, 0, -53); c.quadraticCurveTo(22, -53, 19, -33);
  c.quadraticCurveTo(12, -42, 2, -41); c.quadraticCurveTo(-11, -40, -12, -31); c.closePath(); relleno(c, k.pelo);
  c.beginPath(); c.moveTo(1, -52); c.quadraticCurveTo(5, -62, 13, -58); c.lineWidth = 4; c.stroke();
  const ex = Math.abs(mirax) * 3 + 3, ey = -29 + miray * 2.5;
  c.fillStyle = TINTA; c.lineWidth = 2.6;
  if (cara === 'golpe') {
    for (const s of [-6, 8]) { c.beginPath(); c.moveTo(s - 3, -33); c.lineTo(s + 3, -26); c.moveTo(s + 3, -33); c.lineTo(s - 3, -26); c.stroke(); }
    elipse(c, 1, -19, 4, 4); c.fill();
  } else if (cara === 'feliz') {
    for (const s of [-6, 8]) { c.beginPath(); c.arc(s, -28, 3.6, Math.PI, TAU); c.stroke(); }
    c.beginPath(); c.arc(1, -24, 6, 0.1, Math.PI - 0.1); c.closePath(); c.fill();
  } else {
    for (const s of [-6, 6]) { elipse(c, s + ex, ey, 2.7, 3.6); c.fill(); }
    if (cara === 'sueno') {
      c.fillStyle = k.piel; c.fillRect(-7 + ex, -35 + miray, 16, 5);
      c.beginPath(); for (const s of [-6, 6]) { c.moveTo(s + ex - 4.5, -30); c.lineTo(s + ex + 4.5, -30); } c.stroke();
      c.beginPath(); c.moveTo(ex - 4, -19); c.lineTo(ex + 4, -19); c.stroke();
    } else { c.beginPath(); c.arc(ex, -23, 4.5, 0.2, Math.PI - 0.2); c.stroke(); }
  }
  if (ropa !== 'jefe' && GORROS[gorro]) { c.strokeStyle = TINTA; GORROS[gorro](c); }
  c.restore();
  if (objeto) icono(c, objeto, 25, -36, 0.5);
  c.restore();
}

/* ---------- Sala: se pinta una vez por hora ---------- */

const CIELOS = [['#ffd9a0', '#9adcf0'], ['#c8efff', '#7fd0f2'], ['#c8efff', '#68c6f0'], ['#d5f4ff', '#57bdee'], ['#d5f4ff', '#57bdee'], ['#e4f3ee', '#74c3e6'], ['#fbe8c0', '#8ac6de'], ['#ffd08a', '#9fbfd6'], ['#ff7b54', '#7a3b8f']];
// Colores de la moqueta: fondo, cuadros, alfombra y su borde.
const SUELOS = { normal: ['#1f7a80', '#23858b', '#2b969a', '#46aeb0'], cesped: ['#3c8a4c', '#439654', '#54a862', '#76c281'], marino: ['#2c4f8f', '#31589d', '#3f6bb5', '#6089cc'] };
const salas = {};
function sala(hora, esc) {
  const tema = hora < 8 && SUELOS[vestido.sala] ? vestido.sala : 'normal', T = SUELOS[tema], clave = `${hora}@${esc}@${tema}`;
  if (salas[clave]) return salas[clave];
  const noche = hora === 8, lienzo = new OffscreenCanvas(W * esc, H * esc), c = lienzo.getContext('2d');
  c.scale(esc, esc); c.lineJoin = c.lineCap = 'round';
  // moqueta
  c.fillStyle = noche ? C.ciruela : T[0]; c.fillRect(0, 0, W, H);
  c.fillStyle = noche ? '#3e275a' : T[1];
  for (let y = 0; y < 12; y++) for (let x = 0; x < 16; x++) if ((x + y) % 2) c.fillRect(x * 80, 128 + y * 80, 80, 80);
  c.fillStyle = noche ? 'rgba(255,255,255,.05)' : 'rgba(255,255,255,.07)';
  for (let i = 0; i < 900; i++) c.fillRect((i * 397.3) % W, 130 + ((i * 211.7) % 590), 3, 3);
  // luz de las ventanas
  c.fillStyle = noche ? 'rgba(255,150,70,.2)' : 'rgba(255,248,214,.1)';
  for (const x of [330, 520, 710]) { c.beginPath(); c.moveTo(x, 128); c.lineTo(x + 150, 128); c.lineTo(x + 40, 720); c.lineTo(x - 180, 720); c.fill(); }
  // alfombra reloj
  elipse(c, 640, 397, 238, 190); c.fillStyle = noche ? '#4a2f6b' : T[2]; c.fill();
  c.lineWidth = 5; c.strokeStyle = noche ? '#5d3f80' : T[3]; c.stroke();
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, s = Math.sin(a), k = -Math.cos(a), r = i % 3 ? 0.9 : 0.84; c.beginPath(); c.moveTo(640 + s * 238 * r, 397 + k * 190 * r); c.lineTo(640 + s * 238 * 0.95, 397 + k * 190 * 0.95); c.lineWidth = i % 3 ? 4 : 8; c.stroke(); }
  // pared
  c.fillStyle = noche ? '#e88f5d' : '#f4e3bd'; c.fillRect(0, 0, W, 118);
  c.fillStyle = noche ? '#8d4260' : '#d9b98a'; c.fillRect(0, 112, W, 14); c.fillStyle = 'rgba(8,18,26,.28)'; c.fillRect(0, 126, W, 10);
  for (const x of [330, 520, 710]) {
    caja(c, x, 10, 170, 90, 6); const g = c.createLinearGradient(0, 100, 0, 10); g.addColorStop(0, CIELOS[hora][0]); g.addColorStop(1, CIELOS[hora][1]); c.strokeStyle = TINTA; relleno(c, g, 4);
    c.save(); caja(c, x + 2, 12, 166, 86, 4); c.clip();
    c.fillStyle = noche ? '#4a2450' : 'rgba(40,96,120,.55)';
    for (let i = 0; i < 8; i++) { const h = 16 + ((i * 37 + x) % 34); c.fillRect(x + i * 23 - 4, 100 - h, 20, h); }
    const sx = 260 + hora * 70, sy = noche ? 74 : 58 - Math.sin((hora + 1) / 9 * Math.PI) * 26; elipse(c, sx, sy, 15, 15); c.fillStyle = noche ? '#ffe27a' : '#fff3b0'; c.fill();
    c.restore(); c.beginPath(); c.moveTo(x + 85, 10); c.lineTo(x + 85, 100); c.lineWidth = 4; c.stroke();
  }
  // cartel de la planta y plantas
  for (const x of [22, 1258]) { c.save(); c.translate(x, 150); c.scale(1.35, 1.35); c.strokeStyle = TINTA; ICONOS.planta(c); c.restore(); }
  // mampara inferior, donde salen los textos
  c.fillStyle = 'rgba(8,18,26,.25)'; c.fillRect(0, 648, W, 8);
  c.fillStyle = noche ? '#221233' : '#123f49'; c.fillRect(0, 655, W, 65); c.fillStyle = noche ? '#5d3f80' : '#2b969a'; c.fillRect(0, 655, W, 4);
  return (salas[clave] = lienzo);
}

/* ---------- Muebles y sorpresas de cada hora ---------- */

function mueble(c, m) {
  const x = m.x - m.w / 2, y = m.y - 20;
  c.strokeStyle = TINTA; c.fillStyle = 'rgba(8,18,26,.28)'; caja(c, x - 4, y + 48, m.w + 8, 18, 9); c.fill();
  caja(c, x + 2, y + 26, m.w - 4, 33, 6); relleno(c, m.tipo === 2 ? '#8fa3ad' : '#b9743c');
  if (m.tipo === 2) { for (const k of [1, 2]) { c.beginPath(); c.moveTo(x + k * m.w / 3, y + 34); c.lineTo(x + k * m.w / 3, y + 58); c.stroke(); } for (const k of [0, 1, 2]) { caja(c, x + (k + 0.5) * m.w / 3 - 7, y + 43, 14, 5, 2); c.fillStyle = TINTA; c.fill(); } }
  caja(c, x, y - 4, m.w, 37, 8); relleno(c, m.tipo === 2 ? '#c3d0d6' : '#e6a562');
  if (m.tipo === 0) { // ordenador
    caja(c, m.x + 14, y + 6, 40, 13, 3); relleno(c, '#f4efe2', 2.5);
    caja(c, m.x - 46, y - 33, 52, 38, 5); relleno(c, '#22343c'); caja(c, m.x - 41, y - 28, 42, 26, 3); c.fillStyle = '#7fd8e0'; c.fill();
    c.fillStyle = '#fff'; c.fillRect(m.x - 36, y - 22, 22, 3); c.fillRect(m.x - 36, y - 15, 30, 3); c.fillRect(m.x - 26, y + 5, 12, 6);
  } else if (m.tipo === 1) { // papeleo
    for (let i = 0; i < 4; i++) { caja(c, m.x - 50 + (i % 2) * 4, y + 8 - i * 6, 44, 15, 3); relleno(c, i % 2 ? '#cfe6ea' : '#fff', 2.5); }
    caja(c, m.x + 20, y - 8, 20, 22, 4); relleno(c, C.coral, 2.5); c.beginPath(); for (const d of [-4, 1, 6]) { c.moveTo(m.x + 29 + d, y - 8); c.lineTo(m.x + 29 + d * 1.6, y - 20); } c.stroke();
  } else { c.save(); c.translate(m.x - 28, y - 6); ICONOS.planta(c); c.restore(); caja(c, m.x + 14, y + 2, 34, 18, 4); relleno(c, C.amarillo, 2.5); }
}
// A la hora de comer, los mismos muebles son mesas de comedor: mantel, platos, cubiertos y vasos.
const MANTELES = ['#5aa9e6', '#7cc576', '#f2b84b'];
const PLATOS = [['#f08a3c', '#7cc576'], ['#7cc576', '#d9483b'], ['#f3d27a', '#a5673f']];
function mesaComedor(c, m) {
  const x = m.x - m.w / 2, y = m.y - 24, w = m.w, k = MANTELES[m.tipo];
  c.strokeStyle = TINTA; c.fillStyle = 'rgba(8,18,26,.28)'; caja(c, x - 4, y + 52, w + 8, 18, 9); c.fill();
  for (const px of [x + 10, x + w - 20]) { caja(c, px, y + 40, 10, 23, 3); relleno(c, '#8a5632'); }
  // caída del mantel, con ondas
  c.beginPath(); c.moveTo(x, y + 30); c.lineTo(x, y + 50); for (let i = 0; i < 6; i++) c.quadraticCurveTo(x + (i + 0.5) * w / 6, y + 60, x + (i + 1) * w / 6, y + 50); c.lineTo(x + w, y + 30); c.closePath(); relleno(c, k);
  // tablero a cuadros
  caja(c, x, y - 4, w, 42, 8); c.fillStyle = '#fffaf0'; c.fill(); c.save(); c.clip(); c.globalAlpha = 0.5; c.fillStyle = k;
  for (let i = 0; i < 10; i++) for (let f = 0; f < 3; f++) if ((i + f) % 2) c.fillRect(x + i * w / 10, y - 4 + f * 14, w / 10, 14);
  c.restore(); caja(c, x, y - 4, w, 42, 8); c.lineWidth = 3; c.stroke();
  for (const [i, s] of [-1, 1].entries()) {
    const px = m.x + s * 34, py = y + 18, [a, b] = PLATOS[(m.tipo + i) % 3];
    c.lineWidth = 2.5; c.beginPath(); c.moveTo(px - 23, py - 7); c.lineTo(px - 23, py + 9); c.moveTo(px + 23, py - 7); c.lineTo(px + 23, py + 9); c.stroke();
    elipse(c, px, py, 18, 11.5); relleno(c, '#fff', 2.5); elipse(c, px, py, 12, 7); c.fillStyle = '#e3ebee'; c.fill();
    elipse(c, px - 3, py - 1, 7, 4.5); c.fillStyle = a; c.fill(); elipse(c, px + 5, py + 1, 4.5, 3.5); c.fillStyle = b; c.fill();
  }
  // dos vasos con agua y una jarra
  for (const [vx, vy] of [[m.x - 9, y + 25], [m.x + 9, y + 25]]) {
    c.beginPath(); c.moveTo(vx - 6, vy - 15); c.lineTo(vx + 6, vy - 15); c.lineTo(vx + 4.5, vy + 2); c.lineTo(vx - 4.5, vy + 2); c.closePath(); relleno(c, '#eefaff', 2.5);
    c.fillStyle = '#6cc7ea'; c.fillRect(vx - 4, vy - 8, 8, 8.5);
  }
  c.beginPath(); c.arc(m.x + 11, y - 9, 6, -1.4, 1.4); c.lineWidth = 3; c.stroke();
  caja(c, m.x - 9, y - 20, 20, 25, [3, 3, 7, 7]); relleno(c, '#eefaff', 2.5); caja(c, m.x - 6.5, y - 10, 15, 12.5, [0, 0, 5, 5]); c.fillStyle = '#6cc7ea'; c.fill();
}
// Mobiliario de las demás horas. Ocupa siempre lo mismo que un mueble normal: 134 de ancho y unos 60 de alto.
function base(c, m, tapa, frente, r = 8) {
  const x = m.x - m.w / 2, y = m.y - 20; c.strokeStyle = TINTA;
  c.fillStyle = 'rgba(8,18,26,.28)'; caja(c, x - 4, y + 48, m.w + 8, 18, 9); c.fill();
  caja(c, x + 2, y + 22, m.w - 4, 37, r); relleno(c, frente); caja(c, x, y - 4, m.w, 35, r); relleno(c, tapa);
}
const linea = (c, color, ancho, ...p) => { c.beginPath(); p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.lineWidth = ancho; c.strokeStyle = color; c.stroke(); c.strokeStyle = TINTA; };
const pieza = (c, x, y, w, h, r, color, l = 2.5) => { caja(c, x, y, w, h, r); relleno(c, color, l); };

function barraCafe(c, m) {
  base(c, m, '#f3e4c8', '#7a4a2b'); const { x, y } = m;
  for (const k of [-45, -15, 15, 45]) linea(c, '#5b3520', 3, [x + k, y + 16], [x + k, y + 34]);
  pieza(c, x - 56, y - 54, 54, 50, 7, '#c9d3d9', 3); pieza(c, x - 50, y - 48, 42, 13, 4, '#22343c');
  for (const [k, q] of [[-43, C.coral], [-33, '#7be08a'], [-23, C.amarillo]]) { elipse(c, x + k, y - 41.5, 2.6, 2.6); c.fillStyle = q; c.fill(); }
  pieza(c, x - 46, y - 31, 34, 22, 3, '#3d4f58'); linea(c, TINTA, 5, [x - 29, y - 31], [x - 29, y - 24]);
  for (const k of [0, 1, 2, 3]) pieza(c, x + 9, y - 12 - k * 7, 17, 10, [2, 2, 5, 5], k % 2 ? '#fff' : '#8fd3dc', 2);
  pieza(c, x + 35, y - 30, 23, 28, 6, '#eefaff'); caja(c, x + 37.5, y - 20, 18, 15.5, 4); c.fillStyle = '#6b3d22'; c.fill(); pieza(c, x + 37, y - 35, 19, 7, 3, C.amarillo);
}
function mesaReunion(c, m) {
  const { x, y } = m; c.strokeStyle = TINTA;
  for (const k of [-40, 0, 40]) { pieza(c, x + k - 14, y - 47, 28, 34, 9, '#3f6f8c', 3); linea(c, '#5e92b0', 3, [x + k - 6, y - 40], [x + k + 6, y - 40]); }
  base(c, m, '#d8b186', '#a87546', 17);
  for (const k of [-36, 36]) { pieza(c, x + k - 17, y - 26, 34, 21, 3, '#22343c'); caja(c, x + k - 14, y - 23, 28, 15, 2); c.fillStyle = '#dfe9ee'; c.fill(); c.fillStyle = '#3f8fd6'; [4, 8, 11].forEach((h, i) => c.fillRect(x + k - 9 + i * 7, y - 9 - h, 4, h)); pieza(c, x + k - 20, y - 5, 40, 7, 3, '#b9c6cd', 2); }
  elipse(c, x, y - 4, 9, 5.5); relleno(c, '#22343c', 2.5); elipse(c, x, y - 5, 2.4, 1.8); c.fillStyle = '#7be08a'; c.fill();
}
function carroLimpieza(c, m) {
  const { x, y } = m; c.strokeStyle = TINTA; c.fillStyle = 'rgba(8,18,26,.28)'; caja(c, x - 71, y + 28, 142, 18, 9); c.fill();
  // fregona apoyada en el cubo
  linea(c, TINTA, 9, [x - 30, y + 4], [x - 50, y - 54]); linea(c, '#e6a562', 4, [x - 30, y + 4], [x - 50, y - 54]);
  c.beginPath(); c.moveTo(x - 58, y - 8); c.lineTo(x - 8, y - 8); c.lineTo(x - 14, y + 36); c.lineTo(x - 52, y + 36); c.closePath(); relleno(c, '#3f8fd6');
  elipse(c, x - 33, y - 8, 25, 8); relleno(c, '#bfeaf6'); for (const [k, q, t] of [[-46, -11, 5], [-36, -13, 6], [-22, -10, 5]]) { elipse(c, x + k, y + q, t, t * 0.8); relleno(c, '#fff', 2); }
  // carro con productos
  pieza(c, x + 2, y - 10, 62, 40, 6, '#aebcc4', 3); pieza(c, x + 8, y + 4, 50, 19, 3, '#7f929c');
  for (const k of [14, 52]) { elipse(c, x + k, y + 34, 5.5, 5.5); relleno(c, '#22343c', 2); }
  for (const [k, q] of [[10, '#7cc576'], [27, '#ff9ecb'], [44, C.amarillo]]) { pieza(c, x + k, y - 30, 13, 23, 4, q); pieza(c, x + k + 3, y - 38, 7, 9, 2, '#fff', 2); linea(c, TINTA, 3, [x + k + 3, y - 36], [x + k - 2, y - 36]); }
  // señal de suelo mojado
  c.beginPath(); c.moveTo(x - 1, y + 2); c.lineTo(x + 15, y + 40); c.lineTo(x - 17, y + 40); c.closePath(); relleno(c, C.amarillo); linea(c, TINTA, 4, [x - 1, y + 17], [x - 1, y + 27]); elipse(c, x - 1, y + 33, 2.3, 2.3); c.fillStyle = TINTA; c.fill();
}
function fotocopiadora(c, m, reloj) {
  base(c, m, '#dfe6ea', '#93a4ae'); const { x, y } = m, t = (reloj * 0.6 + m.tipo * 0.3) % 1;
  for (const k of [-61, 3]) { pieza(c, x + k, y + 16, 58, 9, 3, '#b9c6cd', 2); pieza(c, x + k, y + 27, 58, 9, 3, '#b9c6cd', 2); linea(c, TINTA, 3, [x + k + 23, y + 21], [x + k + 35, y + 21]); linea(c, TINTA, 3, [x + k + 23, y + 32], [x + k + 35, y + 32]); }
  pieza(c, x - 58, y - 45, 72, 38, 7, '#f1f5f7', 3); pieza(c, x - 58, y - 52, 72, 12, 5, '#5d717c', 3); caja(c, x - 50, y - 22, 56, 5, 2); c.fillStyle = TINTA; c.fill();
  c.fillStyle = `rgba(150,240,160,${0.35 + 0.65 * t})`; c.fillRect(x - 50 + t * 48, y - 38, 7, 9);
  c.fillStyle = '#fff'; c.fillRect(x - 40, y - 18, 36, 5 + t * 12); c.lineWidth = 2; c.strokeRect(x - 40, y - 18, 36, 5 + t * 12);
  pieza(c, x + 24, y - 36, 34, 27, 5, '#22343c', 3); caja(c, x + 28, y - 32, 18, 11, 2); c.fillStyle = '#7fd8e0'; c.fill();
  elipse(c, x + 52, y - 27, 2.8, 2.8); c.fillStyle = Math.sin(reloj * 7 + m.tipo) > 0 ? C.coral : '#6b2b27'; c.fill(); for (const k of [30, 37, 44]) { c.fillStyle = '#b9c6cd'; c.fillRect(x + k, y - 17, 4, 4); }
}
const SOFAS = [['#7f6bd1', '#9a88e2', C.amarillo, '#ff9ecb'], ['#2f9e8f', '#45b8a8', '#ff9ecb', '#fff1d0'], ['#c97b3a', '#de9654', '#8fd3dc', '#fff1d0']];
function sofa(c, m) {
  const { x, y } = m, [oscuro, claro, k1, k2] = SOFAS[m.tipo]; c.strokeStyle = TINTA;
  c.fillStyle = 'rgba(8,18,26,.28)'; caja(c, x - 71, y + 28, 142, 18, 9); c.fill();
  for (const k of [-54, 44]) pieza(c, x + k, y + 30, 10, 10, 2, '#5b3520');
  pieza(c, x - 60, y - 48, 120, 52, 14, oscuro, 3); linea(c, TINTA, 2.5, [x, y - 45], [x, y - 8]);
  pieza(c, x - 56, y - 8, 112, 26, 9, claro, 3); linea(c, TINTA, 2.5, [x, y - 6], [x, y + 16]); pieza(c, x - 56, y + 14, 112, 19, 5, oscuro, 3);
  for (const k of [-67, 49]) pieza(c, x + k, y - 22, 18, 55, 9, claro, 3);
  for (const [k, g, q] of [[-30, -0.25, k1], [31, 0.2, k2]]) { c.save(); c.translate(x + k, y - 19); c.rotate(g); pieza(c, -14, -13, 28, 26, 7, q); elipse(c, 0, 0, 2, 2); c.fillStyle = TINTA; c.fill(); c.restore(); }
  // manta doblada que cuelga
  pieza(c, x - 11, y - 10, 25, 37, 4, '#fff6df'); for (const k of [0, 9, 18]) linea(c, C.coral, 3, [x - 9, y - 3 + k], [x + 12, y - 3 + k]);
}
function servidores(c, m, reloj) {
  const { x, y } = m; c.strokeStyle = TINTA; c.fillStyle = 'rgba(8,18,26,.28)'; caja(c, x - 71, y + 28, 142, 18, 9); c.fill();
  for (let i = 0; i < 3; i++) {
    const a = x - 66 + i * 45; pieza(c, a, y - 50, 42, 89, 5, '#2c3b52', 3); caja(c, a + 3, y - 47, 36, 7, 3); c.fillStyle = '#4a5d7c'; c.fill();
    for (let f = 0; f < 5; f++) {
      pieza(c, a + 5, y - 36 + f * 14, 32, 10, 2, '#15202f', 2); c.fillStyle = '#4a5d7c'; c.fillRect(a + 21, y - 32.5 + f * 14, 12, 3);
      const luz = Math.sin(reloj * 6 + i * 2.1 + f * 1.7 + m.tipo) > 0; for (const [k, q] of [[10, luz ? '#7be08a' : '#28583a'], [16, luz ? '#6b4a1c' : '#ffb02e']]) { elipse(c, a + k, y - 31 + f * 14, 2, 2); c.fillStyle = q; c.fill(); }
    }
  }
  c.beginPath(); c.moveTo(x - 24, y + 8); c.bezierCurveTo(x - 20, y + 30, x + 18, y + 2, x + 24, y + 22); c.lineWidth = 6; c.stroke(); c.lineWidth = 2.5; c.strokeStyle = '#5fd3e0'; c.stroke(); c.strokeStyle = TINTA;
}
function mesaJefe(c, m) {
  const { x, y } = m; c.strokeStyle = TINTA;
  pieza(c, x - 24, y - 58, 48, 50, 14, '#3a2430', 3); for (const [k, q] of [[-9, -44], [9, -44], [-9, -31], [9, -31]]) { elipse(c, x + k, y + q, 2.2, 2.2); c.fillStyle = '#d9a63c'; c.fill(); }
  base(c, m, '#8d4a2f', '#6a3222', 5); caja(c, x - 60, y - 19, 120, 25, 4); c.lineWidth = 2; c.strokeStyle = '#d9a63c'; c.stroke(); c.strokeStyle = TINTA;
  for (const k of [-58, 14]) { pieza(c, x + k, y + 17, 44, 16, 3, '#8d4a2f', 2); elipse(c, x + k + 22, y + 25, 3, 3); relleno(c, '#d9a63c', 1.5); }
  // lámpara verde, trofeo y teléfono
  linea(c, TINTA, 7, [x - 44, y - 8], [x - 44, y - 30]); linea(c, '#d9a63c', 3, [x - 44, y - 8], [x - 44, y - 30]); elipse(c, x - 44, y - 6, 11, 4.5); relleno(c, '#d9a63c', 2.5);
  c.beginPath(); c.moveTo(x - 62, y - 29); c.quadraticCurveTo(x - 60, y - 45, x - 44, y - 45); c.quadraticCurveTo(x - 28, y - 45, x - 26, y - 29); c.closePath(); relleno(c, '#2f9e63');
  pieza(c, x - 15, y - 8, 32, 11, 2, '#d9a63c'); linea(c, TINTA, 2.5, [x - 8, y - 2.5], [x + 10, y - 2.5]);
  pieza(c, x + 27, y - 15, 30, 17, 5, '#22343c'); pieza(c, x + 24, y - 23, 36, 9, 4, C.coral); for (const k of [35, 42, 49]) { c.fillStyle = '#fff'; c.fillRect(x + k - 1.5, y - 9, 3, 3); }
}
// Uno por hora. En la salida, a las 17:59, vuelve el mobiliario de oficina.
const DECORADOS = [barraCafe, mesaReunion, carroLimpieza, fotocopiadora, mesaComedor, sofa, servidores, mesaJefe];
function charcos(c, g, reloj) {
  for (const [i, h] of g.charcos.entries()) {
    elipse(c, h.x, h.y + 18, h.rx, h.ry); c.fillStyle = 'rgba(150,226,244,.42)'; c.fill(); c.lineWidth = 4; c.strokeStyle = 'rgba(224,250,255,.75)'; c.stroke();
    c.beginPath(); c.ellipse(h.x - h.rx * 0.2, h.y + 10, h.rx * 0.55, h.ry * 0.5, 0, Math.PI * 1.05, Math.PI * (1.45 + 0.08 * Math.sin(reloj * 2 + i))); c.lineWidth = 6; c.strokeStyle = 'rgba(255,255,255,.8)'; c.stroke();
  }
}
function corriente(c, reloj) {
  c.lineWidth = 4; c.strokeStyle = 'rgba(255,255,255,.3)';
  for (let i = 0; i < 9; i++) { const y = 180 + i * 50, x = (i * 331 + reloj * 420) % (W + 260) - 260; c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + 60, y - 16, x + 110, y + 16, x + 180, y); c.stroke(); }
}
// Dónde actúan los muebles: un cerco si basta con estar cerca, un rayo si hay que tocarlos y siguen sin usar.
function cercos(c, g) {
  const o = OFICIOS[g.vuelta]; if (!o.zona) return;
  const m2 = AJUSTES.zona + 10; c.fillStyle = c.strokeStyle = o.lento ? '#c9a5ff' : '#9df0b0'; c.lineWidth = 4;
  for (const m of g.muebles) { caja(c, m.x - m.w / 2 - m2, m.y - m.h / 2 - m2 + 14, m.w + 2 * m2, m.h + 2 * m2, 34); c.globalAlpha = 0.2; c.fill(); c.globalAlpha = 0.75; c.setLineDash([10, 12]); c.stroke(); c.setLineDash([]); }
  c.globalAlpha = 1;
}
function rayos(c, g, reloj) {
  if (OFICIOS[g.vuelta].zona) return;
  for (const m of g.muebles) if (!m.usado) {
    c.save(); c.translate(m.x + m.w / 2 - 4, m.y - 34 + Math.sin(reloj * 5 + m.x) * 3); c.strokeStyle = TINTA; elipse(c, 0, 0, 14, 14); relleno(c, C.amarillo, 3);
    c.beginPath(); for (const [x, y] of [[2, -9], [-6, 2], [-1, 2], [-2, 9], [6, -2], [1, -2]]) c.lineTo(x, y); c.closePath(); c.fillStyle = TINTA; c.fill(); c.restore();
  }
}
function especial(c, s, reloj) {
  elipse(c, s.x, s.y, 32, 32); c.fillStyle = 'rgba(255,255,255,.25)'; c.fill(); c.lineWidth = 5; c.strokeStyle = '#8ff0f5'; c.setLineDash([12, 8]); c.lineDashOffset = -reloj * 30; c.stroke(); c.setLineDash([]); c.lineDashOffset = 0;
  icono(c, s.tipo, s.x, s.y, 1 + Math.sin(reloj * 6) * 0.06);
}
function apagon(c, g) {
  const j = g.jug, s = c.createRadialGradient(j.x, j.y - 10, 120, j.x, j.y - 10, 330); s.addColorStop(0, 'rgba(6,12,26,0)'); s.addColorStop(1, 'rgba(6,12,26,.88)');
  c.globalAlpha = Math.min(1, g.t * 3) * (1 - Math.min(1, Math.max(0, g.luz - g.t) * 3)); c.fillStyle = s; c.fillRect(-20, 118, W + 40, 537); c.globalAlpha = 1;
}
function anuncio(c, s, t) {
  c.font = `24px ${TITULO}`; const a = c.measureText(s.nombre).width; c.font = `800 18px ${TEXTO}`; const w = a + c.measureText(s.pista).width + 56, x = 640 - w / 2, y = 138 - Math.max(0, 1 - t * 5) * 30;
  c.globalAlpha = Math.min(1, t * 5); caja(c, x, y, w, 42, 14); c.strokeStyle = TINTA; relleno(c, C.crema, 4);
  letra(c, s.nombre, x + 20, y + 29, 24, '#c4301f', 0, 'left'); c.font = `800 18px ${TEXTO}`; c.fillStyle = TINTA; c.fillText(s.pista, x + a + 36, y + 28); c.globalAlpha = 1;
}

/* ---------- Efectos ---------- */

const REDUCE = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
export const fx = { trozos: [], textos: [], estela: [], ondas: [], temblor: 0, destello: 0, bocadillo: null };
export function limpiarFx() { fx.trozos = []; fx.textos = []; fx.estela = []; fx.ondas = []; fx.bocadillo = null; }
export function confeti(x, y, n, colores, fuerza = 260) {
  for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = fuerza * (0.3 + Math.random()); fx.trozos.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, g: Math.random() * 6, w: (Math.random() - 0.5) * 18, r: 4 + Math.random() * 6, t: 0, d: 0.5 + Math.random() * 0.6, c: colores[i % colores.length] }); }
}
export function rotulo(texto, x, y, color = '#fff', tam = 26) { fx.textos.push({ texto, x: Math.min(1130, Math.max(150, x)), y: Math.max(165, y), color, tam, t: 0 }); }
export function onda(x, y, color, r = 70) { fx.ondas.push({ x, y, color, r, t: 0 }); }
export function temblar(n) { fx.temblor = Math.max(fx.temblor, REDUCE ? 0 : n); }

export function avanzarFx(dt) {
  for (const p of fx.trozos) { p.t += dt; p.vy += 620 * dt; p.vx *= 1 - 1.6 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.g += p.w * dt; }
  for (const l of [fx.textos, fx.ondas, fx.estela]) for (const p of l) p.t += dt;
  fx.trozos = fx.trozos.filter((p) => p.t < p.d); fx.textos = fx.textos.filter((p) => p.t < 0.95);
  fx.ondas = fx.ondas.filter((p) => p.t < 0.4); fx.estela = fx.estela.filter((p) => p.t < 0.22);
  fx.temblor = Math.max(0, fx.temblor - 45 * dt); fx.destello = Math.max(0, fx.destello - 3.5 * dt);
  if (fx.bocadillo && (fx.bocadillo.t += dt) > 2.2) fx.bocadillo = null;
}

function letra(c, t, x, y, tam, color, borde = 6, al = 'center') {
  c.font = `${tam}px ${TITULO}`; c.textAlign = al; c.lineJoin = 'round';
  if (borde) { c.lineWidth = borde; c.strokeStyle = TINTA; c.strokeText(t, x, y); }
  c.fillStyle = color; c.fillText(t, x, y);
}
function camino(c, e, desde, hasta) {
  c.beginPath(); for (let i = desde; i < hasta; i += 6) { const k = vaiven(i, e.x.length); i === desde ? c.moveTo(e.x[k], e.y[k] + 14) : c.lineTo(e.x[k], e.y[k] + 14); }
}

/* ---------- Escena ---------- */

export function pintar(c, g, op) {
  const { esc, reloj, tactil, demo } = op;
  const noche = !demo && (['esperaFinal', 'final'].includes(g.fase) || (g.fase === 'giro' && g.tFase > 3.6) || (g.fase === 'fin' && (g.fin.gana || g.fin.causa === 'final')));
  const espera = g.fase === 'espera' || g.fase === 'esperaFinal';
  c.setTransform(esc, 0, 0, esc, 0, 0); c.globalAlpha = 1; c.lineCap = c.lineJoin = 'round';
  c.save();
  if (fx.temblor) c.translate((Math.random() - 0.5) * fx.temblor, (Math.random() - 0.5) * fx.temblor);
  c.drawImage(sala(noche ? 8 : g.vuelta, esc), 0, 0, W, H);

  // tiempo restante sobre la alfombra
  if (!demo && (g.fase === 'juego' || g.fase === 'final' || espera)) {
    const f = Math.max(0, 1 - g.t / g.limite), prisa = f < 0.3 && !espera;
    c.beginPath(); c.moveTo(640, 397); c.ellipse(640, 397, 214, 170, 0, -Math.PI / 2, -Math.PI / 2 + TAU * f); c.closePath();
    c.globalAlpha = prisa ? 0.3 + Math.sin(reloj * 14) * 0.08 : 0.17; c.fillStyle = prisa ? C.coral : C.crema; c.fill(); c.globalAlpha = 1;
  }

  const pasa = demo ? '' : sorpresa(g);
  if (pasa === 'mojado') charcos(c, g, reloj);
  const oficina = !demo && !noche && ['espera', 'juego', 'golpe', 'rebobina'].includes(g.fase);
  if (oficina) cercos(c, g);

  const ecos = g.ecos.filter((e) => !e.reunido);
  const color = noche ? C.amarillo : C.coral;
  // caminos: enteros mientras planificas, solo lo inmediato cuando corres
  c.strokeStyle = color; c.lineWidth = 4;
  if (espera) { c.setLineDash([2, 12]); c.globalAlpha = 0.6; for (const e of ecos) { camino(c, e, 0, e.x.length); c.stroke(); } c.setLineDash([]); }
  else if (g.fase === 'juego' || g.fase === 'final') for (const e of ecos) {
    const i = pasoEco(g) + (g.fase === 'final' ? e.x.length - 1 : 0);
    for (let s = 0; s < 4; s++) { camino(c, e, i + s * 18, i + s * 18 + 19); c.globalAlpha = 0.55 - s * 0.13; c.lineWidth = 13 - s * 2.5; c.stroke(); }
  }
  c.globalAlpha = 1;

  for (const o of fx.ondas) { const k = o.t / 0.4; elipse(c, o.x, o.y + 6, 20 + o.r * k, 16 + o.r * 0.8 * k); c.globalAlpha = 1 - k; c.lineWidth = 8 * (1 - k); c.strokeStyle = o.color; c.stroke(); }
  c.globalAlpha = 1;

  if (!noche && g.fase !== 'giro' && g.fase !== 'hecha') {
    const lista = g.objetos.filter((o) => !o.cogido);
    lista.forEach((o, i) => {
      const nace = espera ? Math.min(1, Math.max(0, g.tFase * 5 - i * 0.25)) : 1, bota = Math.sin(reloj * 4 + i) * 4;
      c.fillStyle = 'rgba(8,18,26,.28)'; elipse(c, o.x, o.y + 22, 17 * nace, 5); c.fill();
      icono(c, HORAS[g.vuelta].objeto, o.x, o.y - 6 + bota, nace * (1 + Math.sin(nace * Math.PI) * 0.4));
    });
    if (g.especial && !g.especial.cogido) especial(c, g.especial, reloj);
    const d = g.donut;
    if (d && !d.cogido && g.t < AJUSTES.donutDur) {
      const f = 1 - g.t / AJUSTES.donutDur; elipse(c, d.x, d.y, 34, 34); c.fillStyle = 'rgba(255,255,255,.22)'; c.fill();
      c.beginPath(); c.arc(d.x, d.y, 34, -Math.PI / 2, -Math.PI / 2 + TAU * f); c.lineWidth = 6; c.strokeStyle = '#ff8fc2'; c.stroke();
      icono(c, 'donut', d.x, d.y, 1.05 + Math.sin(reloj * 8) * 0.07, Math.sin(reloj * 3) * 0.2);
    }
  }

  // personajes, ordenados por profundidad
  const j = g.jug, v = Math.hypot(j.vx, j.vy), gente = [];
  for (const e of ecos) {
    const p = posEco(g, e), q = posEco(g, e, g.paso + 4), dx = q.x - p.x, dy = q.y - p.y, m = Math.hypot(dx, dy), quieto = espera || g.fase === 'golpe';
    gente.push({ x: p.x, y: p.y, o: { ropa: noche ? 'yo' : 'eco', fase: reloj * 17 + e.vuelta, anda: quieto || m < 1 ? 0 : 1, mira: dx < -0.3 ? -1 : 1, mirax: m ? dx / m : 0, miray: m ? dy / m : 0, hora: HORAS[e.vuelta].h.replace(':00', 'h'), objeto: HORAS[e.vuelta].objeto, cara: noche ? 'normal' : 'sueno' } });
    if (noche && !quieto) { elipse(c, p.x, p.y + 18, 30 + Math.sin(reloj * 9 + e.vuelta) * 4, 12); c.lineWidth = 4; c.strokeStyle = C.amarillo; c.stroke(); }
  }
  const gana = g.fase === 'fin' && g.fin.gana;
  for (const e of g.ecos.filter((q) => q.reunido)) {
    const p = g.estela[Math.min(g.estela.length - 1, e.orden * 17)] ?? j;
    e.px += (p.x - e.px) * 0.2; e.py += (p.y - e.py) * 0.2;
    let { px: x, py: y } = e;
    if (gana) { x = 640 + (e.orden - (e.orden > 4 ? 0 : 1) - 4) * 72; y = 430; e.px += (x - e.px) * 0.1; e.py += (y - e.py) * 0.1; x = e.px; y = e.py; }
    gente.push({ x, y, o: { fase: reloj * 17 + e.orden, anda: v > 40 && !gana ? 1 : 0, mira: j.x > x ? 1 : -1, objeto: HORAS[e.vuelta].objeto, cara: 'feliz', salto: gana ? Math.abs(Math.sin(reloj * 7 + e.orden)) * 30 : 0 } });
  }
  if (!demo) {
    if (gana) { j.x += (640 - j.x) * 0.1; j.y += (430 - j.y) * 0.1; }
    if (g.fase !== 'fin') {
      const lista = 1 - j.recarga / AJUSTES.esprintRecarga;
      elipse(c, j.x, j.y + 20, 30, 12); c.lineWidth = 5; c.strokeStyle = 'rgba(8,18,26,.35)'; c.stroke();
      c.beginPath(); c.ellipse(j.x, j.y + 20, 30, 12, 0, -Math.PI / 2, -Math.PI / 2 + TAU * lista); c.strokeStyle = lista >= 1 ? '#fff' : '#8fd8dc'; c.stroke();
    }
    if (j.esprint > 0) fx.estela.push({ x: j.x, y: j.y, m: j.mira, t: 0 });
    if (j.esprint > 0 && vestido.estela === 'confeti' && fx.trozos.length < 250) confeti(j.x, j.y, 3, [C.amarillo, '#5fd3e0', '#ff9ecb', '#fff'], 90);
    if (vestido.estela === 'arcoiris') for (const p of fx.estela) ['#ff5a48', '#ff9a3c', '#ffd21f', '#7be08a', '#5fd3e0', '#a9a0ff'].forEach((k, i) => { c.globalAlpha = 0.75 * (1 - p.t / 0.22); c.fillStyle = k; elipse(c, p.x, p.y - 32 + i * 9, 13, 5.5); c.fill(); c.globalAlpha = 1; });
    else for (const p of fx.estela) persona(c, p.x, p.y, { mira: p.m, alfa: 0.35 * (1 - p.t / 0.22) });
    const caido = g.fase === 'golpe' || (g.fase === 'fin' && !gana);
    gente.push({ x: j.x, y: j.y, o: { fase: reloj * 20, anda: Math.min(1, v / 200) * (g.fase === 'juego' || g.fase === 'final' ? 1 : 0), mira: j.mira, mirax: v > 20 ? j.vx / v : 0, miray: v > 20 ? j.vy / v : 0, cara: caido ? 'golpe' : gana || g.fase === 'hecha' ? 'feliz' : 'normal', salto: gana ? Math.abs(Math.sin(reloj * 7)) * 40 : g.fase === 'hecha' ? Math.sin(Math.min(1, g.tFase * 2.5) * Math.PI) * 26 : 0, escala: 1.08, alfa: j.inmune > 0 && !j.esprint && Math.sin(reloj * 40) > 0.2 ? 0.55 : 1 } });
  }
  if (pasa === 'jefe' && g.fase !== 'hecha') {
    const p = posJefe(g), habla = j.parado > 0;
    gente.push({ x: p.x, y: p.y, o: { ropa: 'jefe', fase: reloj * 9, anda: g.fase === 'juego' && !habla ? 1 : 0, mira: habla ? Math.sign(j.x - p.x) || 1 : p.mira, mirax: p.mira, objeto: 'nota', escala: 1.22 } });
  }
  for (const m of g.muebles) gente.push({ y: m.y, m });
  gente.sort((a, b) => a.y - b.y);
  for (const p of gente) p.m ? (noche ? mueble : DECORADOS[g.vuelta])(c, p.m, reloj) : persona(c, p.x, p.y, p.o);
  if (oficina) rayos(c, g, reloj);
  if (oficina && g.fase === 'espera' && g.especial) { const s = g.especial; letra(c, ESPECIALES[s.tipo].pista, Math.min(1150, Math.max(130, s.x)), s.y + 55, 19, '#d6fbff', 6); }
  if (g.fase === 'juego' && g.paraguas) icono(c, 'paraguas', j.x, j.y - (vestido.gorro ? 108 : 84) + Math.sin(reloj * 5) * 2, 1.15);
  if (g.fase === 'juego' && g.parada && g.paso < g.parada.hasta) for (const e of ecos) { const p = posEco(g, e); icono(c, 'auriculares', p.x, p.y - 74, 0.75); }
  if (pasa === 'siesta') for (const e of ecos) { const p = posEco(g, e), k = (reloj * 0.7 + e.vuelta * 0.3) % 1; c.globalAlpha = 1 - k; letra(c, 'z', p.x - 16 - k * 12, p.y - 52 - k * 26, 18 + k * 10, '#fff', 5); c.globalAlpha = 1; }
  if (pasa === 'corriente' && !REDUCE) corriente(c, reloj);
  if (pasa === 'apagon' && g.fase === 'juego') apagon(c, g);
  if (pasa && g.fase === 'espera') anuncio(c, SORPRESAS[g.vuelta], g.tFase);
  if (espera && !demo) { const y = j.y - (vestido.gorro ? 100 : 78) + Math.sin(reloj * 6) * 5; c.beginPath(); c.moveTo(j.x - 13, y - 14); c.lineTo(j.x + 13, y - 14); c.lineTo(j.x, y + 3); c.closePath(); c.strokeStyle = TINTA; relleno(c, '#fff', 4); }

  // bocadillo
  const b = fx.bocadillo;
  if (b && (demo || espera || g.fase === 'juego')) {
    const e = ecos.find((q) => q.vuelta === b.v);
    if (e) {
      const p = posEco(g, e); c.font = `800 17px ${TEXTO}`; const w = c.measureText(b.texto).width + 26, x = Math.min(W - w - 14, Math.max(14, p.x - w / 2)), y = Math.max(132, p.y - 108);
      c.globalAlpha = Math.min(1, b.t * 8, (2.2 - b.t) * 5) * 0.95; caja(c, x, y, w, 34, 14); c.strokeStyle = TINTA; relleno(c, '#fff', 3);
      c.beginPath(); c.moveTo(p.x - 6, y + 33); c.lineTo(p.x, y + 43); c.lineTo(p.x + 6, y + 33); c.fill(); c.fillStyle = TINTA; c.textAlign = 'left'; c.fillText(b.texto, x + 13, y + 23); c.globalAlpha = 1;
    }
  }

  for (const p of fx.trozos) { c.save(); c.translate(p.x, p.y); c.rotate(p.g); c.globalAlpha = Math.min(1, (p.d - p.t) * 4); c.fillStyle = p.c; c.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); c.restore(); }
  for (const p of fx.textos) { const k = p.t / 0.95; c.globalAlpha = Math.min(1, (1 - k) * 3); const s = k < 0.12 ? 0.6 + k * 5 : 1.2 - Math.min(0.2, (k - 0.12) * 2); c.font = `${p.tam * 1.2}px ${TITULO}`; const m = c.measureText(p.texto).width / 2 + 14; letra(c, p.texto, Math.min(W - m, Math.max(m, p.x)), p.y - 34 - 46 * k, p.tam * s, p.color); }
  c.globalAlpha = 1;

  if (g.fase === 'golpe') {
    const s = Math.min(1, g.tFase * 9), x = Math.min(1080, Math.max(200, j.x)), y = Math.max(230, j.y - 20) - 60;
    c.save(); c.translate(x, y); c.rotate(-0.08); c.scale(s, s); c.beginPath();
    for (let i = 0; i < 28; i++) { const a = i / 28 * TAU, r = i % 2 ? 1 : 0.78; c.lineTo(Math.cos(a) * 165 * r, Math.sin(a) * 74 * r); } c.closePath(); c.strokeStyle = TINTA; relleno(c, C.amarillo, 6);
    letra(c, g.causa.causa === 'tiempo' ? '¡Tarde!' : '¡Uy, yo!', 0, 14, 46, '#fff', 9); c.restore();
  }
  if (g.fase === 'rebobina') {
    c.fillStyle = 'rgba(20,38,46,.35)'; c.fillRect(0, 118, W, 537);
    c.fillStyle = 'rgba(255,255,255,.13)'; for (let i = 0; i < 9; i++) c.fillRect(0, 118 + ((i * 71 + reloj * 900) % 530), W, 5);
    letra(c, '◀◀ La hora vuelve a empezar', 640, 400, 46, '#fff', 10);
  }
  c.restore();
  if (!demo) marcador(c, g, { noche, reloj });
  if (!demo) mampara(c, g, { espera, tactil, reloj, noche });
  if (fx.destello) { c.globalAlpha = fx.destello * 0.55; c.fillStyle = '#fff'; c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
}

function marcador(c, g, { noche, reloj }) {
  // reloj de fichar
  caja(c, 58, 12, 232, 88, 12); c.strokeStyle = TINTA; relleno(c, '#22343c', 4);
  const hora = g.fase === 'giro' ? '17:59' : noche ? (g.fin?.gana ? '18:00' : '17:59') : HORAS[g.vuelta].h;
  letra(c, hora, 72, 58, 42, C.amarillo, 0, 'left');
  c.font = `800 15px ${TEXTO}`; c.fillStyle = '#fff'; c.textAlign = 'left';
  c.fillText(noche ? `Reunidos: ${g.reunidos} de 8` : `Hora ${g.vuelta + 1} de 8`, 73, 84);
  for (let i = 0; i < (g.modo === 'extra' ? 1 : 3); i++) { c.globalAlpha = i < g.vidas ? 1 : 0.18; icono(c, 'cafe', 214 + i * 29, 38, 0.52); } c.globalAlpha = 1;
  // puntuación
  caja(c, 990, 12, 232, 88, 12); c.strokeStyle = TINTA; relleno(c, '#22343c', 4);
  letra(c, g.puntos.toLocaleString('es-ES', { useGrouping: 'always' }), 1208, 58, 38, '#fff', 0, 'right');
  c.font = `800 15px ${TEXTO}`; c.textAlign = 'right'; c.fillStyle = g.mult > 1 ? C.amarillo : '#b9cbd0';
  c.fillText(`Valor ×${g.mult.toLocaleString('es-ES')}`, 1208, 84);
  c.fillStyle = '#3d525b'; caja(c, 1004, 73, 90, 10, 5); c.fill(); if (g.mult > 1) { c.fillStyle = C.amarillo; caja(c, 1004, 73, 90 * (g.mult - 1) / 3, 10, 5); c.fill(); }
  // tiempo en cifras
  if (['juego', 'final', 'espera', 'esperaFinal'].includes(g.fase)) {
    const q = Math.max(0, g.limite - g.t), prisa = q < 3; caja(c, 900, 32, 76, 48, 12); c.strokeStyle = TINTA; relleno(c, prisa ? C.coral : '#fff', 4);
    letra(c, String(Math.ceil(q)), 938, 67, prisa ? 32 + Math.sin(reloj * 20) * 3 : 30, prisa ? '#fff' : TINTA, 0);
  }
}

function mampara(c, g, { espera, tactil, reloj, noche }) {
  const h = HORAS[g.vuelta], quedan = g.objetos.filter((o) => !o.cogido).length;
  let a = '', b = '';
  if (g.fase === 'espera') {
    a = h.titulo;
    b = [
      tactil ? `Arrastra el dedo para moverte. Recoge los ${h.varios}.` : `Muévete con WASD o las flechas. Recoge los ${h.varios}.`,
      'Ese de rojo eres tú hace una hora: repite lo que hiciste. No te toques.',
      tactil ? 'Toca con otro dedo para esprintar: atraviesas a cualquiera.' : 'ESPACIO: esprinta y atraviesa a cualquiera. El donut es opcional, pero es un donut.',
    ][g.vuelta] ?? OFICIOS[g.vuelta].pista;
  } else if (g.fase === 'esperaFinal') { a = 'Pilla a tus 8 yoes antes de las 18:00'; b = 'Ahora sí: tócalos a todos. Vuelven sobre sus pasos.'; }
  else if (g.fase === 'juego') { a = `Te ${quedan === 1 ? 'queda' : 'quedan'} ${quedan}`; }
  else if (g.fase === 'final') { a = `Te ${8 - g.reunidos === 1 ? 'falta 1 yo' : `faltan ${8 - g.reunidos} yoes`}`; }
  else if (g.fase === 'hecha') { a = ['Productividad intachable', 'Hecho. Nadie lo ha visto', 'Eso va al informe', 'Objetivo cumplido, qué raro'][g.vuelta % 4]; }
  else if (g.fase === 'golpe') { a = g.causa.causa === 'choque' ? `Te has chocado con tu yo de las ${HORAS[g.causa.eco].h}` : 'Se ha acabado la hora'; }
  if (a) { letra(c, a, b ? 24 : 640, 698, b ? 27 : 30, noche ? C.amarillo : '#fff', 0, b ? 'left' : 'center'); }
  if (b) { c.font = `800 19px ${TEXTO}`; c.textAlign = 'right'; c.fillStyle = '#d8f3f1'; c.fillText(b, 1256, 696); }

  if (g.fase === 'giro') {
    const t = g.tFase; c.fillStyle = `rgba(12,8,24,${t < 3.6 ? 0.72 : Math.max(0, 0.72 - (t - 3.6) * 2)})`; c.fillRect(0, 0, W, H);
    const dice = t < 1.5 ? ['Las 17:59. Por fin.', 'Vas a fichar la salida…'] : t < 3.6 ? ['HAN ENTRADO 9. SALE 1.', 'La máquina de fichar no abre la puerta.'] : ['Cambio de planes: píllate.', 'Os vais todos o no se va nadie.'];
    const local = t < 1.5 ? t : t < 3.6 ? t - 1.5 : t - 3.6, s = Math.min(1, local * 7);
    c.save(); c.translate(640, 340); c.scale(s, s); caja(c, -430, -105, 860, 200, 24); c.strokeStyle = TINTA; relleno(c, t < 3.6 ? '#22343c' : C.amarillo, 7);
    letra(c, dice[0], 0, -6, 56, t < 1.5 ? '#fff' : t < 3.6 ? C.coral : TINTA, 0); c.font = `800 25px ${TEXTO}`; c.fillStyle = t < 3.6 ? '#fff' : TINTA; c.fillText(dice[1], 0, 48); c.restore();
  }
}

/* ---------- Muestra de un artículo de la tienda ---------- */

export function muestra(l, a) {
  const c = l.getContext('2d'); l.width = 200; l.height = 200; c.scale(2, 2); c.lineCap = c.lineJoin = 'round';
  const T = SUELOS[a.tipo === 'sala' ? a.id : 'normal'];
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { c.fillStyle = T[(x + y) % 2]; c.fillRect(x * 25, y * 25, 25, 25); }
  if (a.tipo === 'sala') { elipse(c, 50, 50, 38, 30); c.fillStyle = T[2]; c.fill(); c.lineWidth = 3; c.strokeStyle = T[3]; c.stroke(); return; }
  if (a.id === 'arcoiris') ['#ff5a48', '#ff9a3c', '#ffd21f', '#7be08a', '#5fd3e0', '#a9a0ff'].forEach((k, i) => { c.fillStyle = k; c.fillRect(4, 30 + i * 8, 56, 8); });
  if (a.id === 'confeti') for (let i = 0; i < 26; i++) { c.save(); c.translate(4 + (i * 37) % 52, 24 + (i * 23) % 58); c.rotate(i); c.fillStyle = [C.amarillo, '#5fd3e0', '#ff9ecb', '#fff'][i % 4]; c.fillRect(-4, -2, 8, 4); c.restore(); }
  persona(c, a.tipo === 'estela' ? 68 : 50, a.tipo === 'gorro' ? 89 : 66, { gorro: a.tipo === 'gorro' ? a.id : '', chaleco: a.tipo === 'chaleco' ? a.id : '', mirax: a.tipo === 'estela' ? 1 : 0, escala: a.tipo === 'gorro' ? 0.86 : 0.95 });
}

/* ---------- Póster con el recorrido del día ---------- */

export function poster(g, texto) {
  const w = 1080, h = 1080, l = document.createElement('canvas'); l.width = w; l.height = h;
  const c = l.getContext('2d'); c.lineCap = c.lineJoin = 'round';
  c.fillStyle = C.ciruela; c.fillRect(0, 0, w, h); c.fillStyle = C.amarillo; c.fillRect(0, 0, w, 210);
  letra(c, 'Así fue mi lunes', 54, 112, 78, TINTA, 0, 'left'); c.font = `800 30px ${TEXTO}`; c.fillText(texto, 56, 168);
  const X = (x) => 60 + (x - SALA.x0) / (SALA.x1 - SALA.x0) * 960, Y = (y) => 300 + (y - SALA.y0) / (SALA.y1 - SALA.y0) * 560;
  const col = ['#ffd21f', '#ff5a48', '#5fd3e0', '#ff9ecb', '#ffffff', '#7be08a', '#ff9a3c', '#a9a0ff'];
  for (const e of g.ecos) {
    c.beginPath(); for (let i = 0; i < e.x.length; i += 3) i ? c.lineTo(X(e.x[i]), Y(e.y[i])) : c.moveTo(X(e.x[i]), Y(e.y[i]));
    c.lineWidth = 19; c.strokeStyle = C.ciruela; c.stroke(); c.lineWidth = 11; c.strokeStyle = col[e.vuelta]; c.stroke();
  }
  for (const e of g.ecos) { const x = X(e.x.at(-1)), y = Y(e.y.at(-1)); icono(c, HORAS[e.vuelta].objeto, x, y, 1.25); }
  letra(c, 'Déjà Yo', 56, 1010, 60, '#fff', 0, 'left'); c.font = `800 26px ${TEXTO}`; c.textAlign = 'right'; c.fillText(`${g.puntos.toLocaleString('es-ES', { useGrouping: 'always' })} puntos · ${MARCA.nombre}`, 1024, 1006);
  return l;
}
