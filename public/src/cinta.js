// La cinta guarda los movimientos de una partida para que el servidor pueda repetirla y contar él los puntos.
// Formato: grupos de cuatro números [pasos seguidos, x, y, marcas]. Marcas: 1 esprint, 2 salta, 4 tecla ya pulsada.
import { avanzar, crearPartida } from './sim.js';

export const FINURA = 64;
export const MAX_CINTA = 80000;
export const MAX_PASOS = 400000;

// Se redondea antes de jugar, no solo al grabar: así la repetición es exacta también con dedo o palanca.
export function afinar(inp) {
  const f = (v) => Math.max(-FINURA, Math.min(FINURA, Math.round((v || 0) * FINURA))) / FINURA;
  return { x: f(inp.x), y: f(inp.y), esprint: !!inp.esprint, salta: !!inp.salta };
}

export function grabar(cinta, inp, antes = false) {
  const x = Math.round(inp.x * FINURA), y = Math.round(inp.y * FINURA), m = (inp.esprint ? 1 : 0) + (inp.salta ? 2 : 0) + (antes ? 4 : 0), k = cinta.length - 4;
  if (k >= 0 && !antes && cinta[k + 1] === x && cinta[k + 2] === y && cinta[k + 3] === m) cinta[k]++;
  else if (cinta.length < MAX_CINTA + 4) cinta.push(1, x, y, m);
}

// Devuelve la partida terminada, o null si la cinta no es válida o no llega al final.
export function repetir(semilla, cinta) {
  if (!Array.isArray(cinta) || !cinta.length || cinta.length % 4 || cinta.length > MAX_CINTA) return null;
  let pasos = 0;
  for (let i = 0; i < cinta.length; i += 4) {
    const [n, x, y, m] = [cinta[i], cinta[i + 1], cinta[i + 2], cinta[i + 3]];
    if (![n, x, y, m].every(Number.isInteger) || n < 1 || Math.abs(x) > FINURA || Math.abs(y) > FINURA || m < 0 || m > 7) return null;
    if ((pasos += n) > MAX_PASOS) return null;
  }
  const g = crearPartida({ semilla });
  for (let i = 0; i < cinta.length; i += 4) {
    const m = cinta[i + 3], inp = { x: cinta[i + 1] / FINURA, y: cinta[i + 2] / FINURA, esprint: !!(m & 1), salta: !!(m & 2) };
    for (let n = 0; n < cinta[i]; n++) {
      if (g.fase === 'fin') return null;
      if (m & 4) g.antes = true;
      avanzar(g, inp); g.sucesos.length = 0;
    }
  }
  return g.fase === 'fin' ? g : null;
}

// El día cambia a la vez para todos, a medianoche en Madrid.
export const diaMadrid = (ms = Date.now()) => `d${new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit' }).format(ms).replaceAll('-', '')}`;
