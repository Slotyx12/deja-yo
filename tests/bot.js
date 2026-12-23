// Jugador automático: busca un camino corto y esquiva mirando un poco hacia el futuro.
import { AJUSTES as A, SALA, avanzar, crearPartida, posEco, posJefe, sorpresa } from '../public/src/sim.js';

// Distancia andando hasta la meta desde cada casilla, rodeando los muebles.
const L = 20, NX = Math.ceil((SALA.x1 - SALA.x0) / L) + 1, NY = Math.ceil((SALA.y1 - SALA.y0) / L) + 1;
const casilla = (p) => Math.round((p.x - SALA.x0) / L) + NX * Math.round((p.y - SALA.y0) / L);
export const libre = (g, x, y) => !g.muebles.some((m) => Math.abs(x - m.x) < m.w / 2 + A.radioCuerpo && Math.abs(y - m.y) < m.h / 2 + A.radioCuerpo);
export function campo(g, meta) {
  g.campos ??= new Map(); const c0 = casilla(meta);
  if (g.campos.has(c0)) return g.campos.get(c0);
  const d = new Float64Array(NX * NY).fill(1e6), cubos = [[c0]]; d[c0] = 0;
  for (let k = 0; k < cubos.length; k++) for (const c of cubos[k] ?? []) {
    if (Math.round(d[c] * 5) !== k) continue;
    const cx = c % NX, cy = (c / NX) | 0;
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
      const x = cx + i, y = cy + j; if (x < 0 || y < 0 || x >= NX || y >= NY || !libre(g, SALA.x0 + x * L, SALA.y0 + y * L)) continue;
      const n = d[c] + Math.hypot(i, j); if (n < d[x + NX * y] - 1e-9) { d[x + NX * y] = n; (cubos[Math.round(n * 5)] ??= []).push(x + NX * y); }
    }
  }
  g.campos.set(c0, d); return d;
}
export const andando = (g, a, b) => { const r = Math.hypot(a.x - b.x, a.y - b.y); return r < 45 ? r : campo(g, b)[casilla(a)] * L; };
const sujeta = (x, y) => ({ x: Math.min(SALA.x1, Math.max(SALA.x0, x)), y: Math.min(SALA.y1, Math.max(SALA.y0, y)) });

export function crearBot({ mirada = 0.6, cada = 10, cuidado = 52 } = {}) {
  let n = 0, ult = { x: 0, y: 0 }, vivo = false;
  return (g) => {
    if (g.fase !== 'juego' && g.fase !== 'final') { vivo = !vivo; return { x: vivo ? 1 : 0, y: 0, salta: true }; }
    if (n++ % cada) return { ...ult };
    const j = g.jug, ecos = g.ecos.filter((e) => !e.reunido);
    let meta;
    if (g.fase === 'final') {
      let mejor = 1e9;
      for (const e of ecos) for (let s = 0; s < 480; s += 12) {
        const p = posEco(g, e, g.paso + s), falta = Math.hypot(p.x - j.x, p.y - j.y) / 350 * 120;
        if (falta <= s + 14) { if (s < mejor) { mejor = s; meta = p; } break; }
      }
      meta ??= posEco(g, ecos[0]);
      let mejorV = 1e9;
      for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2, p = sujeta(j.x + Math.cos(a) * 30, j.y + Math.sin(a) * 30), v = libre(g, p.x, p.y) ? andando(g, p, meta) + Math.hypot(p.x - meta.x, p.y - meta.y) * 0.05 : 1e7; if (v < mejorV) { mejorV = v; ult = { x: Math.cos(a), y: Math.sin(a) }; } }
      return { ...ult };
    }
    const q = g.objetos.filter((o) => !o.cogido);
    // Va a por el objeto especial solo si le pilla más cerca que lo que tiene que recoger.
    if (g.especial && !g.especial.cogido) q.push(g.especial);
    meta = q.reduce((a, b) => (andando(g, j, a) <= andando(g, j, b) ? a : b));
    let mejor = -1e9;
    for (let i = 0; i <= 16; i++) {
      const a = (i / 16) * Math.PI * 2, v = i === 16 ? 0 : 1;
      let coste = 0;
      for (let s = 6; s <= mirada * 120; s += 6) {
        const x = Math.min(SALA.x1, Math.max(SALA.x0, j.x + Math.cos(a) * v * A.velocidad * s / 120));
        const y = Math.min(SALA.y1, Math.max(SALA.y0, j.y + Math.sin(a) * v * A.velocidad * s / 120));
        for (const e of ecos) {
          const p = posEco(g, e, g.paso + s), c = Math.hypot(p.x - x, p.y - y);
          if (c < cuidado && j.inmune * 120 < s) coste += (cuidado - c + 15) * 8 / (1 + s / 30);
        }
        if (sorpresa(g) === 'jefe' && !g.descansoJefe) { const p = posJefe(g, g.tJefe + s / 120), c = Math.hypot(p.x - x, p.y - y); if (c < 62) coste += (62 - c + 10) * 3 / (1 + s / 30); }
      }
      const p = sujeta(j.x + Math.cos(a) * v * 36, j.y + Math.sin(a) * v * 36);
      const val = -(libre(g, p.x, p.y) ? andando(g, p, meta) + Math.hypot(p.x - meta.x, p.y - meta.y) * 0.05 : 5000) - coste;
      if (val > mejor) { mejor = val; ult = { x: Math.cos(a) * v, y: Math.sin(a) * v }; }
    }
    return { ...ult };
  };
}

export function jugar(op, bot) {
  const g = crearPartida(op);
  for (let i = 0; i < 120 * 600 && g.fase !== 'fin'; i++) { avanzar(g, bot(g)); g.sucesos.length = 0; }
  return g;
}
