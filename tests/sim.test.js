import assert from 'node:assert/strict';
import test from 'node:test';
import { DT, HORAS, SALA, avanzar, continuar, crearPartida, limiteFinal, posEco, vaiven } from '../public/src/sim.js';
import { crearBot, jugar } from './bot.js';

const QUIETO = { x: 0, y: 0 };
const pasos = (g, inp, s) => { for (let i = 0; i < s / DT; i++) avanzar(g, inp); };
const hasta = (g, inp, cond, max = 60) => { for (let i = 0; i < max / DT && !cond(g); i++) avanzar(g, typeof inp === 'function' ? inp(g) : inp); assert.ok(cond(g), `no se llega: ${g.fase}`); };
const arrancar = (g) => { pasos(g, QUIETO, 0.5); avanzar(g, { x: 1, y: 0 }); assert.equal(g.fase, 'juego'); };

test('el tiempo espera al primer movimiento', () => {
  const g = crearPartida({ semilla: 'a' });
  pasos(g, QUIETO, 5); assert.equal(g.fase, 'espera'); assert.equal(g.t, 0);
  avanzar(g, { x: 1, y: 0 }); assert.equal(g.fase, 'juego');
});
test('las cuatro direcciones mueven y las paredes paran', () => {
  for (const [x, y, eje, borde] of [[1, 0, 'x', SALA.x1], [-1, 0, 'x', SALA.x0], [0, 1, 'y', SALA.y1], [0, -1, 'y', SALA.y0]]) {
    const g = crearPartida({ semilla: 'b' }); pasos(g, QUIETO, 0.5); pasos(g, { x, y }, 4); assert.equal(g.jug[eje], borde);
  }
});
test('el esprint corre más, recarga y no se puede encadenar', () => {
  const g = crearPartida({ semilla: 'c' }); arrancar(g); const x = g.jug.x;
  avanzar(g, { x: 1, y: 0, esprint: true }); pasos(g, { x: 1, y: 0 }, 0.16);
  assert.ok(g.jug.x - x > 120); assert.ok(g.jug.recarga > 1.5);
  g.sucesos.length = 0; avanzar(g, { x: 1, y: 0, esprint: true }); assert.ok(!g.sucesos.some((s) => s.tipo === 'esprint'));
});
test('quedarse sin tiempo tres veces es una derrota', () => {
  const g = crearPartida({ semilla: 'd' }); g.objetos = [{ x: SALA.x0, y: SALA.y0 }]; g.mapa[0].puntos = [{ x: SALA.x0, y: SALA.y0 }];
  let vivo = false;
  hasta(g, () => (g.fase === 'espera' ? { x: (vivo = !vivo) ? 0.3 : 0, y: 0 } : QUIETO), (q) => q.fase === 'fin');
  assert.equal(g.vidas, 0); assert.equal(g.fin.gana, false); assert.equal(g.fin.causa, 'tiempo');
});
function conEcoDelante() {
  const g = crearPartida({ semilla: 'e' }); g.mapa[0].puntos = g.objetos = [{ x: 1200, y: 200 }];
  g.ecos.push({ x: Array(300).fill(1000), y: Array(300).fill(400), e: [], vuelta: 0, roce: 0 }); arrancar(g); return g;
}
test('chocar contigo quita un café, rebobina y devuelve al punto de salida', () => {
  const g = conEcoDelante(); hasta(g, { x: 1, y: 0 }, (q) => q.fase === 'golpe');
  assert.equal(g.vidas, 2); assert.equal(g.causa.causa, 'choque');
  hasta(g, QUIETO, (q) => q.fase === 'espera'); assert.deepEqual([g.jug.x, g.jug.y, g.t, g.puntos], [640, 400, 0, 0]);
});
test('esprintar atraviesa sin daño y da puntos', () => {
  const g = conEcoDelante(); hasta(g, { x: 1, y: 0 }, (q) => q.jug.x > 925);
  avanzar(g, { x: 1, y: 0, esprint: true }); pasos(g, { x: 1, y: 0 }, 0.4);
  assert.equal(g.vidas, 3); assert.equal(g.datos.atravesados, 1); assert.ok(g.puntos > 0);
});
test('cada hora deja un yo que repite el recorrido exacto', () => {
  const g = crearPartida({ semilla: 'f' }), bot = crearBot(); hasta(g, bot, (q) => q.vuelta === 1 && q.fase === 'espera');
  assert.equal(g.ecos.length, 1); const e = g.ecos[0]; assert.deepEqual([posEco(g, e).x, posEco(g, e).y], [e.x[0], e.y[0]]);
  assert.deepEqual([0, 1, 2, 3, 4, 5].map((i) => vaiven(i, 4)), [0, 1, 2, 3, 2, 1]);
});
test('ocho horas, giro final y victoria', () => {
  const g = crearPartida({ semilla: 'eq1' }), bot = crearBot(), fases = new Set();
  hasta(g, (q) => { fases.add(q.fase); return bot(q); }, (q) => q.fase === 'fin', 300);
  assert.ok(g.fin.gana); assert.equal(g.reunidos, HORAS.length); assert.ok(fases.has('giro') && fases.has('final'));
});
test('no reunir a todos a tiempo es una derrota, y se puede continuar', () => {
  const g = crearPartida({ semilla: 'eq1' }), bot = crearBot(); hasta(g, bot, (q) => q.fase === 'esperaFinal', 300);
  let v = false; hasta(g, () => (g.fase === 'esperaFinal' ? { x: (v = !v) ? 0.3 : 0, y: 0 } : QUIETO), (q) => q.fase === 'fin');
  assert.equal(g.fin.causa, 'final'); continuar(g); assert.equal(g.fase, 'esperaFinal'); assert.equal(g.reunidos, 0); assert.equal(g.limite, limiteFinal(g));
  hasta(g, bot, (q) => q.fase === 'fin'); assert.ok(g.fin.gana && g.ayuda);
});
test('la misma semilla da la misma oficina; los objetos caben y no se amontonan', () => {
  assert.deepEqual(crearPartida({ semilla: 'z' }).mapa, crearPartida({ semilla: 'z' }).mapa);
  assert.notDeepEqual(crearPartida({ semilla: 'z' }).mapa, crearPartida({ semilla: 'y' }).mapa);
  for (let s = 0; s < 200; s++) for (const m of crearPartida({ semilla: s, modo: 'extra' }).mapa) m.puntos.forEach((p, i) => {
    assert.ok(p.x > SALA.x0 && p.x < SALA.x1 && p.y > SALA.y0 && p.y < SALA.y1);
    for (const q of m.puntos.slice(i + 1)) assert.ok(Math.hypot(p.x - q.x, p.y - q.y) > 90);
  });
});
test('muchas partidas seguidas acaban siempre', () => { for (let i = 0; i < 25; i++) assert.ok(jugar({ semilla: `m${i}` }, crearBot({ mirada: 0.25, cada: 30, cuidado: 40 })).fin); });
