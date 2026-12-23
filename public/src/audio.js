// Hilo musical y efectos, generados al vuelo. Cada hora se suma un instrumento.
let ctx, master, musica, efectos, ruido, reloj, sig = 0, n = 0, silencio = false;
let estado = { modo: 'nada', capas: 1, ritmo: 104 };
const hz = (m) => 440 * 2 ** ((m - 69) / 12);

export function encender() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain(); master.gain.value = silencio ? 0 : 0.8;
  const comp = ctx.createDynamicsCompressor(); master.connect(comp); comp.connect(ctx.destination);
  musica = ctx.createGain(); musica.gain.value = 0.42; musica.connect(master);
  efectos = ctx.createGain(); efectos.gain.value = 0.75; efectos.connect(master);
  ruido = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  reloj = setInterval(programar, 25);
}
export function silenciar(v) { silencio = v; if (master) master.gain.setTargetAtTime(v ? 0 : 0.8, ctx.currentTime, 0.02); }
export function pausar(v) { if (ctx) v ? ctx.suspend() : ctx.resume(); }

function tono({ f, a, d = 0.2, v = 0.2, tipo = 'triangle', t = ctx.currentTime, a0 = 0.005, sal = efectos }) {
  const o = ctx.createOscillator(), g = ctx.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, t);
  if (a) o.frequency.exponentialRampToValueAtTime(a, t + d);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a0); g.gain.exponentialRampToValueAtTime(0.0008, t + d);
  o.connect(g); g.connect(sal); o.start(t); o.stop(t + d + 0.02);
}
function soplo({ d = 0.08, v = 0.2, f = 6000, a, q = 1, tipo = 'bandpass', t = ctx.currentTime, sal = efectos }) {
  const s = ctx.createBufferSource(), k = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = ruido; k.type = tipo; k.frequency.setValueAtTime(f, t); if (a) k.frequency.exponentialRampToValueAtTime(a, t + d); k.Q.value = q;
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0008, t + d); s.connect(k); k.connect(g); g.connect(sal); s.start(t, Math.random() * 0.5); s.stop(t + d + 0.02);
}

// Bossa de ascensor: Dm9, G13, Cmaj9, A7
const ACORDES = [[62, 65, 69, 72, 76], [59, 65, 69, 71, 76], [60, 64, 67, 71, 74], [61, 64, 67, 70, 76]];
const BAJOS = [38, 43, 36, 45];
const MELODIA = [77, 0, 0, 76, 0, 74, 0, 72, 0, 0, 69, 0, 72, 0, 0, 0, 71, 0, 0, 72, 0, 74, 0, 76, 0, 0, 74, 0, 71, 0, 0, 0, 76, 0, 0, 74, 0, 71, 0, 67, 0, 0, 71, 0, 74, 0, 0, 0, 73, 0, 0, 76, 0, 79, 0, 76, 0, 0, 73, 0, 70, 0, 69, 0];
const CLAVE = [1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 0, 0];

function programar() {
  if (!ctx || ctx.state !== 'running' || estado.modo === 'nada') { sig = 0; return; }
  if (sig < ctx.currentTime) sig = ctx.currentTime + 0.05;
  const dur = 60 / estado.ritmo / 4;
  while (sig < ctx.currentTime + 0.12) { paso(n++, sig, dur); sig += dur; }
}
function paso(i, t, dur) {
  const s = i % 16, comp = Math.floor(i / 16) % 4, ac = ACORDES[comp], sal = musica, k = estado.capas, fiesta = estado.modo === 'fiesta';
  if (s === 0 || s === 6 || s === 8 || s === 14) tono({ f: hz(BAJOS[comp] + (s === 6 || s === 14 ? 7 : 0)), d: dur * 3, v: 0.42, tipo: 'triangle', t, sal });
  if (CLAVE[s] && s !== 13) for (const m of ac.slice(0, 4)) tono({ f: hz(m), d: dur * 2.4, v: 0.075, tipo: 'sine', t, sal });
  if (k >= 2) soplo({ d: 0.035, v: s % 4 === 2 ? 0.16 : 0.07, f: 9000, tipo: 'highpass', t, sal });
  const m = MELODIA[i % 64];
  if (k >= 3 && m) { tono({ f: hz(m), d: dur * 5, v: 0.13, tipo: 'sine', t, sal }); tono({ f: hz(m) * 4, d: dur * 1.2, v: 0.025, tipo: 'sine', t, sal }); }
  if (k >= 4 && CLAVE[(s + 8) % 16]) soplo({ d: 0.05, v: 0.3, f: 1900, q: 5, t, sal }); // máquina de escribir
  if (k >= 5 && s % 4 === 0) tono({ f: 130, a: 45, d: 0.16, v: 0.5, tipo: 'sine', t, sal });
  if (k >= 6) tono({ f: hz(ac[(i * 2) % 5] + 12), d: dur * 1.3, v: 0.045, tipo: 'square', t, sal });
  if (k >= 7 && (s === 4 || s === 12)) soplo({ d: 0.13, v: 0.25, f: 2300, q: 0.7, t, sal });
  if (k >= 8 && m) tono({ f: hz(m + (fiesta ? 12 : -12)), d: dur * 3, v: fiesta ? 0.06 : 0.05, tipo: 'sawtooth', t, sal });
}

export function ambiente(modo, capas = 1) {
  if (modo !== estado.modo) n = 0;
  estado = { modo, capas: modo === 'fiesta' ? 8 : capas, ritmo: modo === 'fiesta' ? 148 : modo === 'calma' ? 98 : 102 + capas * 4 };
}

const ESCALA = [72, 74, 76, 79, 81, 84, 86, 88, 91, 93];
export const son = new Proxy({
  coge(k = 1) { const m = ESCALA[Math.min(k, 9)]; tono({ f: hz(m), d: 0.22, v: 0.24 }); tono({ f: hz(m + 7), d: 0.3, v: 0.14, t: ctx.currentTime + 0.05 }); },
  esprint() { soplo({ d: 0.22, v: 0.5, f: 700, a: 5200, q: 1.2 }); tono({ f: 260, a: 720, d: 0.14, v: 0.12 }); },
  roce() { soplo({ d: 0.1, v: 0.35, f: 4000, a: 1500 }); tono({ f: 1250, a: 1700, d: 0.09, v: 0.12, tipo: 'sine' }); },
  atraviesa() { [79, 83, 88].forEach((m, i) => tono({ f: hz(m), d: 0.16, v: 0.17, t: ctx.currentTime + i * 0.035 })); },
  donut() { [72, 76, 79, 84, 88].forEach((m, i) => tono({ f: hz(m), d: 0.25, v: 0.18, tipo: 'square', t: ctx.currentTime + i * 0.05 })); },
  especial() { [76, 81, 85, 88].forEach((m, i) => tono({ f: hz(m), d: 0.28, v: 0.18, t: ctx.currentTime + i * 0.06 })); },
  paraguas() { soplo({ d: 0.18, v: 0.5, f: 500, a: 2200 }); tono({ f: 330, a: 660, d: 0.2, v: 0.22 }); },
  mueble() { [79, 86].forEach((m, i) => tono({ f: hz(m), d: 0.18, v: 0.18, t: ctx.currentTime + i * 0.06 })); },
  lento() { tono({ f: 330, a: 165, d: 0.4, v: 0.16, tipo: 'sine' }); },
  vuelta() { [72, 79, 84].forEach((m, i) => tono({ f: hz(m), d: 0.3, v: 0.2, t: ctx.currentTime + i * 0.07 })); },
  choque() { tono({ f: 190, a: 48, d: 0.4, v: 0.5, tipo: 'sawtooth' }); soplo({ d: 0.25, v: 0.6, f: 900, a: 200 }); tono({ f: 520, a: 210, d: 0.35, v: 0.2, t: ctx.currentTime + 0.12 }); },
  rebobina() { tono({ f: 180, a: 1500, d: 0.6, v: 0.13, tipo: 'sawtooth' }); soplo({ d: 0.6, v: 0.25, f: 600, a: 4500, q: 4 }); },
  jefe() { [0, 0.13, 0.26, 0.45].forEach((d, i) => tono({ f: [150, 175, 140, 120][i], a: [130, 160, 125, 95][i], d: 0.11, v: 0.32, tipo: 'sawtooth', t: ctx.currentTime + d })); },
  arranca() { tono({ f: 420, a: 640, d: 0.08, v: 0.14 }); },
  prisa() { tono({ f: 990, d: 0.07, v: 0.13, tipo: 'square' }); },
  apagon() { tono({ f: 300, a: 38, d: 1.1, v: 0.35, tipo: 'sawtooth' }); },
  error() { for (const d of [0, 0.22]) tono({ f: 150, d: 0.18, v: 0.4, tipo: 'square', t: ctx.currentTime + d }); },
  revela() { [60, 67, 72, 76, 79, 84].forEach((m, i) => tono({ f: hz(m), d: 1.1 - i * 0.08, v: 0.16, t: ctx.currentTime + i * 0.06 })); },
  reune(k = 1) { const b = [60, 62, 64, 65, 67, 69, 71, 72][k - 1] ?? 72; for (const m of [0, 4, 7, 12]) tono({ f: hz(b + m + 7), d: 0.4, v: 0.13 }); },
  gana() { [72, 76, 79, 84, 79, 84, 88, 96].forEach((m, i) => { tono({ f: hz(m), d: 0.35, v: 0.2, t: ctx.currentTime + i * 0.1 }); tono({ f: hz(m - 12), d: 0.3, v: 0.12, tipo: 'square', t: ctx.currentTime + i * 0.1 }); }); },
  pierde() { [67, 66, 65, 60].forEach((m, i) => tono({ f: hz(m), a: i === 3 ? hz(55) : 0, d: i === 3 ? 0.8 : 0.24, v: 0.22, tipo: 'sawtooth', t: ctx.currentTime + i * 0.23 })); },
  boton() { tono({ f: 660, a: 880, d: 0.07, v: 0.14 }); },
}, { get: (o, k) => (...a) => { if (ctx?.state === 'running') o[k](...a); } });
