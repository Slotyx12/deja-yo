import assert from 'node:assert/strict';
import test from 'node:test';
import { AJUSTES, ESPECIALES, DT, HORAS, SALA, SORPRESAS, avanzar, continuar, crearPartida, limiteFinal, pasoEco, posEco, posJefe, vaiven } from '../public/src/sim.js';
import { andando, crearBot, jugar, libre } from './bot.js';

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
    const g = crearPartida({ semilla: 'b' }); g.muebles = []; pasos(g, QUIETO, 0.5); pasos(g, { x, y }, 4); assert.equal(g.jug[eje], borde);
  }
});
test('el esprint corre más, recarga y no se puede encadenar', () => {
  const g = crearPartida({ semilla: 'c' }); g.muebles = []; arrancar(g); const x = g.jug.x;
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
  const g = crearPartida({ semilla: 'e' }); g.muebles = []; g.mapa[0].puntos = g.objetos = [{ x: 1200, y: 200 }];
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
const enHora = (id, semilla = 'h') => { const g = crearPartida({ semilla }); g.muebles = []; g.vuelta = SORPRESAS.findIndex((s) => s?.id === id); g.objetos = g.mapa[g.vuelta].puntos.map((p) => ({ ...p })); g.donut = null; g.limite = 99; return g; };
test('los muebles paran, no atrapan, y dejan llegar a todos los objetos', () => {
  for (let s = 0; s < 80; s++) { const g = crearPartida({ semilla: `mu${s}`, modo: 'extra' }); assert.ok(libre(g, 640, 400));
    for (const m of g.mapa) for (const p of [...m.puntos, ...(m.donut ? [m.donut] : [])]) { assert.ok(libre(g, p.x, p.y)); assert.ok(andando(g, { x: 640, y: 400 }, p) < 3000); } }
  for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1]]) for (const esprint of [false, true]) {
    const g = crearPartida({ semilla: 'x' }); g.objetos = [{ x: 60, y: 600 }]; g.muebles = [{ x: 640 + x * 160, y: 400 + y * 110, w: 134, h: 50 }]; pasos(g, QUIETO, 0.5);
    for (let i = 0; i < 240; i++) { avanzar(g, { x, y, esprint }); const m = g.muebles[0]; assert.ok(Math.abs(g.jug.x - m.x) >= m.w / 2 + AJUSTES.radioCuerpo - 1e-6 || Math.abs(g.jug.y - m.y) >= m.h / 2 + AJUSTES.radioCuerpo - 1e-6); }
  }
});
test('en los charcos se resbala; fuera, no', () => {
  const frena = (charcos) => { const g = enHora('mojado'); g.objetos = [{ x: 60, y: 600 }]; g.charcos = charcos; pasos(g, QUIETO, 0.5); pasos(g, { x: 1, y: 0 }, 0.6); const x = g.jug.x, v = g.jug.vx; pasos(g, QUIETO, 0.5); return (g.jug.x - x) / v; };
  assert.ok(frena([{ x: 640, y: 400, rx: 900, ry: 900 }]) > 4 * frena([]));
});
test('la corriente mueve los papeles sin sacarlos de la sala', () => {
  const g = enHora('corriente'); pasos(g, QUIETO, 0.5); avanzar(g, { x: 1, y: 0 }); const x = g.objetos.map((o) => o.x); let mueve = false;
  for (let i = 0; i < 1200; i++) { avanzar(g, QUIETO); g.objetos.forEach((o, k) => { mueve ||= Math.abs(o.x - x[k]) > 40; assert.ok(o.x > SALA.x0 && o.x < SALA.x1); }); } assert.ok(mueve);
});
test('los otros yoes corren a la hora de comer y se duermen en la siesta', () => {
  for (const [id, n] of [['prisa', 120], ['siesta', 60], ['jefe', 100]]) assert.equal(pasoEco(enHora(id), 100), n);
});
test('el jefe entretiene sin quitar vidas y hay que volver a cruzárselo', () => {
  const g = enHora('jefe'); g.objetos = [{ x: 60, y: 600 }]; pasos(g, QUIETO, 0.5); avanzar(g, { x: 1, y: 0 });
  hasta(g, QUIETO, (q) => q.datos.jefe === 1, 20); const { x, y } = g.jug; pasos(g, { x: 1, y: 0 }, AJUSTES.jefeCharla - 0.05); assert.deepEqual([g.jug.x, g.jug.y, g.vidas], [x, y, 3]);
  pasos(g, { x: 0, y: 1 }, 0.4); assert.ok(g.jug.y > y); assert.equal(g.datos.jefe, 1); assert.ok(posJefe(g).x >= g.jefe[0] && posJefe(g).x <= g.jefe[1]);
});
test('el jefe nunca empieza encima de ti', () => {
  let vistas = 0;
  for (let i = 0; i < 12; i++) { const g = crearPartida({ semilla: `je${i}` }), b = crearBot({}); for (let k = 0; k < 60000 && g.fase !== 'fin' && !(g.vuelta === 7 && g.fase === 'espera'); k++) avanzar(g, b(g)); if (g.vuelta !== 7) continue; vistas++; assert.ok(Math.hypot(posJefe(g).x - g.jug.x, posJefe(g).y - g.jug.y) > 150); }
  assert.ok(vistas > 5);
});

// Partida parada en una hora concreta, ya en marcha, sin objetos cerca y con un solo mueble (o ninguno).
const enVuelta = (v, muebles = []) => { const g = crearPartida({ semilla: 'h' }); g.vuelta = v; g.muebles = muebles; g.objetos = [{ x: 60, y: 600 }]; g.donut = g.especial = null; g.charcos = []; g.limite = 99; pasos(g, QUIETO, 0.5); avanzar(g, { x: 0.3, y: 0 }); g.jug.inmune = 0; return g; };
const pegado = () => [{ x: 640 + 67 + AJUSTES.radioCuerpo + 6, y: 400, w: 134, h: 50 }];
const ecoEn = (x, y, vx = 0) => ({ x: Array.from({ length: 600 }, (_, i) => x + i * vx), y: Array(600).fill(y), e: [], vuelta: 0, roce: 0, reunido: false });
const dar = (g, tipo) => { g.especial = { x: g.jug.x, y: g.jug.y, tipo, cogido: false }; avanzar(g, QUIETO); };

test('hay un objeto especial por hora desde las 12:00, alcanzable y sin tapar nada', () => {
  const tipos = new Set();
  for (let s = 0; s < 150; s++) { const g = crearPartida({ semilla: `es${s}`, modo: 'extra' });
    g.mapa.forEach((m, v) => { if (v < 3) return assert.equal(m.especial, null); assert.ok(m.especial, `es${s} ${v}`); tipos.add(m.especial.tipo); assert.ok(libre(g, m.especial.x, m.especial.y)); for (const p of [...m.puntos, m.donut]) assert.ok(Math.hypot(p.x - m.especial.x, p.y - m.especial.y) > 54); }); }
  assert.deepEqual([...tipos].sort(), Object.keys(ESPECIALES).sort());
});
test('los auriculares paran a los otros yoes dos segundos y luego siguen donde estaban', () => {
  const g = enVuelta(3); g.ecos = [ecoEn(100, 200, 1)]; dar(g, 'auriculares'); const x = posEco(g, g.ecos[0]).x, previsto = posEco(g, g.ecos[0], g.paso + 300).x;
  pasos(g, QUIETO, 1.9); assert.equal(posEco(g, g.ecos[0]).x, x); while (g.paso < g.parada.desde + 301) avanzar(g, QUIETO);
  assert.ok(Math.abs(posEco(g, g.ecos[0]).x - x - 61) <= 1); assert.ok(Math.abs(posEco(g, g.ecos[0]).x - previsto) <= 1);
});
test('el reloj alarga la hora y el paraguas aguanta un choque, solo uno', () => {
  const r = enVuelta(3); dar(r, 'reloj'); assert.equal(r.limite, 99 + AJUSTES.relojExtra);
  const g = enVuelta(3); dar(g, 'paraguas'); g.ecos = [ecoEn(g.jug.x, g.jug.y)]; avanzar(g, QUIETO); assert.deepEqual([g.vidas, g.fase, g.paraguas], [3, 'juego', false]);
  pasos(g, QUIETO, AJUSTES.paraguasInmune + 0.1); assert.equal(g.vidas, 2);
});
test('al repetir la hora vuelven el objeto especial y los muebles, y no se quedan sus puntos', () => {
  const g = enVuelta(3, pegado()); const antes = g.puntos; g.mapa[3].especial = { x: 900, y: 200, tipo: 'paraguas' }; dar(g, 'reloj'); pasos(g, { x: 1, y: 0 }, 0.1);
  assert.ok(g.muebles[0].usado && g.puntos > antes); g.limite = g.t; hasta(g, QUIETO, (q) => q.fase === 'espera');
  assert.deepEqual([g.puntos, g.datos.especiales, g.muebles[0].usado, g.especial.cogido, g.parada, g.paraguas, g.limite], [antes, 0, false, false, null, false, 11]);
});
test('cada mueble hace lo suyo, y una vez por hora', () => {
  const toca = (v, prepara = () => {}) => { const g = enVuelta(v, pegado()); prepara(g); pasos(g, { x: 1, y: 0 }, 0.15); return g; };
  assert.ok(!toca(0).muebles[0].usado, 'el café no se gasta con el esprint listo');
  const c = toca(0, (g) => { g.jug.recarga = 2; }); assert.ok(c.muebles[0].usado && c.jug.recarga === 0);
  assert.ok(toca(2).seco > 3); assert.ok(toca(6).luz > 2);
  const f = toca(3), n = f.puntos; assert.equal(n, 100); pasos(f, { x: 1, y: 0 }, 1); assert.equal(f.puntos, n);
  const vel = (v, muebles) => { const g = enVuelta(v, muebles); pasos(g, { x: 0, y: -1 }, 0.12); return -g.jug.vy; };
  assert.ok(vel(1, pegado()) < 0.7 * vel(1)); assert.ok(vel(5, pegado()) < 0.7 * vel(5)); assert.ok(vel(4, pegado()) > 1.2 * vel(4));
});
test('en el carro de limpieza se secan las suelas', () => {
  const desliza = (seco) => { const g = enVuelta(2); g.charcos = [{ x: 640, y: 400, rx: 900, ry: 900 }]; g.seco = seco; pasos(g, { x: 1, y: 0 }, 0.6); const x = g.jug.x, v = g.jug.vx; pasos(g, QUIETO, 0.5); return (g.jug.x - x) / v; };
  assert.ok(desliza(0) > 4 * desliza(9));
});
test('pegado a una mesa grande el jefe no te pilla', () => {
  for (const [muebles, veces] of [[[{ x: 640, y: 455, w: 134, h: 50 }], 0], [[], 1]]) { const g = enVuelta(7, muebles); pasos(g, QUIETO, 9); assert.equal(g.datos.jefe > 0 ? 1 : 0, veces); }
});
