// Jugador automático: busca un camino corto y esquiva mirando un poco hacia el futuro.
import { AJUSTES as A, SALA, avanzar, crearPartida, posEco } from '../public/src/sim.js';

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
      const m = Math.hypot(meta.x - j.x, meta.y - j.y) || 1;
      return (ult = { x: (meta.x - j.x) / m, y: (meta.y - j.y) / m });
    }
    const q = g.objetos.filter((o) => !o.cogido);
    meta = q.reduce((a, b) => (Math.hypot(a.x - j.x, a.y - j.y) <= Math.hypot(b.x - j.x, b.y - j.y) ? a : b));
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
      }
      const x = j.x + Math.cos(a) * v * 40, y = j.y + Math.sin(a) * v * 40;
      const val = -Math.hypot(meta.x - x, meta.y - y) - coste;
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
