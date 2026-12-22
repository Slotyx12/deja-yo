import test from 'node:test';
import assert from 'node:assert/strict';
import { avanzar, continuar, crearPartida } from '../public/src/sim.js';
import { afinar, diaMadrid, grabar, repetir } from '../public/src/cinta.js';
import { crearServicio } from '../servidor/clasificacion.js';
import { redisDeEntorno, redisEnMemoria } from '../servidor/redis.js';
import { revisarApodo } from '../servidor/apodo.js';
import { GET } from '../api/clasificacion.js';
import { crearBot } from './bot.js';

const AHORA = Date.UTC(2026, 11, 22, 12), DIA = 'd20261222', A = 'a'.repeat(32), B = 'b'.repeat(32);
function jugada(semilla, op = {}, ruido = false) {
  const g = crearPartida({ semilla }), b = crearBot(op), cinta = []; let re = true;
  for (let i = 0; i < 120000 && g.fase !== 'fin'; i++) {
    if (i % 1700 === 900) re = true; // como si se pausara
    const o = b(g), inp = afinar({ ...o, x: o.x * (ruido ? 0.9 + 0.1 * Math.sin(i / 9) : 1) });
    if (re) g.antes = true; grabar(cinta, inp, re); re = false; avanzar(g, inp); g.sucesos.length = 0;
  }
  return { g, cinta };
}
const buena = jugada(DIA), mala = jugada(DIA, { mirada: 0.2, cada: 40, cuidado: 38 });
const pide = (s, metodo, id, cuerpo) => s(new Request('http://x/api/clasificacion', { method: metodo, headers: id ? { 'x-jugador': id } : {}, body: cuerpo && JSON.stringify(cuerpo) })).then(async (r) => ({ estado: r.status, ...(await r.json()) }));
const envio = (j, apodo, mas = {}) => ({ dia: DIA, apodo, puntos: j.g.puntos, cinta: j.cinta, ...mas });

test('repetir la cinta da exactamente la misma partida, también con mando y pausas', () => {
  for (let i = 0; i < 6; i++) { const { g, cinta } = jugada(`c${i}`, i % 2 ? {} : { mirada: 0.35, cada: 24, cuidado: 44 }, i > 2), r = repetir(`c${i}`, JSON.parse(JSON.stringify(cinta))); assert.ok(r); assert.deepEqual([r.puntos, r.fin, r.jug, r.datos], [g.puntos, g.fin, g.jug, g.datos]); }
});
test('una cinta trucada, cortada, alargada o de otro día no cuela', () => {
  const { cinta } = buena; assert.equal(repetir(DIA, cinta.slice(0, -8)), null); assert.equal(repetir(DIA, [...cinta, 5, 0, 0, 0]), null);
  for (const mal of [null, {}, [], [1, 2, 3], [1, 65, 0, 0], [0, 0, 0, 0], [1.5, 0, 0, 0], [1, 0, 0, 8], [1e9, 0, 0, 0], ['1', 0, 0, 0]]) assert.equal(repetir(DIA, mal), null);
  assert.notEqual(repetir('otro', cinta)?.puntos, buena.g.puntos);
});
test('publica, ordena, guarda la mejor marca y no enseña códigos', async () => {
  const s = crearServicio(redisEnMemoria(() => AHORA), () => AHORA);
  assert.equal((await pide(s, 'POST', A, envio(buena, 'Marta'))).mia.puesto, 1);
  const r = await pide(s, 'POST', B, envio(mala, 'Quim')); assert.deepEqual([r.estado, r.total, r.mia.puesto], [200, 2, 2]);
  assert.equal((await pide(s, 'POST', A, envio(mala, 'Marta'))).mia.puntos, buena.g.puntos);
  const v = await pide(s, 'GET'); assert.deepEqual(v.filas.map((f) => [f.apodo, f.yo]), [['Marta', false], ['Quim', false]]); assert.ok(!JSON.stringify(v).includes(A));
  assert.equal((await pide(s, 'DELETE', A)).total, 1); assert.equal((await pide(s, 'GET', B)).mia.puesto, 1);
});
test('rechaza puntos inventados, días que no tocan, apodos repetidos y peticiones raras', async () => {
  const s = crearServicio(redisEnMemoria(() => AHORA), () => AHORA); await pide(s, 'POST', A, envio(mala, 'Íñigo'));
  const est = async (...a) => (await pide(s, ...a)).estado;
  assert.equal(await est('POST', B, envio(mala, 'Ana', { puntos: 99990 })), 409); assert.equal(await est('POST', B, envio(mala, 'Ana', { dia: 'd20261223' })), 409);
  assert.equal(await est('POST', B, envio(mala, 'inigo')), 409); assert.equal(await est('POST', B, envio(mala, '<b>x</b>')), 400);
  assert.equal(await est('POST', B, envio(mala, 'Ana', { cinta: [1, 0, 0, 0] })), 422); assert.equal(await est('POST', 'corto', envio(mala, 'Ana')), 400);
  assert.equal(await est('POST', B, null), 400); assert.equal(await est('PUT', B, {}), 405); assert.equal((await pide(s, 'GET')).total, 1);
});
test('día de Madrid, margen de medianoche, borrado a los 7 días y freno', async () => {
  assert.equal(diaMadrid(Date.UTC(2026, 11, 22, 23, 30)), 'd20261223'); assert.equal(diaMadrid(Date.UTC(2026, 6, 1, 21, 59)), 'd20260701');
  let t = Date.UTC(2026, 11, 22, 23, 30); const m = redisEnMemoria(() => t), s = crearServicio(m, () => t);
  assert.equal((await pide(s, 'POST', A, envio(mala, 'Ana'))).dia, DIA); assert.equal((await pide(s, 'GET')).total, 0);
  t += 40 * 60e3; assert.equal((await pide(s, 'POST', A, envio(mala, 'Ana'))).estado, 409);
  t = Date.UTC(2026, 11, 29, 1); assert.deepEqual(m.claves().filter((k) => !k.includes('freno')), []);
  let ult; for (let i = 0; i < 61; i++) ult = await pide(s, 'DELETE', A); assert.equal(ult.estado, 429);
});
test('apodos: deja pasar los normales y para los insultos evidentes', () => {
  for (const a of ['Marta', 'J. Lluís', 'diputado', 'Computer', 'Ñoño 7', 'l·l', 'Dickens']) assert.ok(revisarApodo(a).apodo, a);
  for (const a of ['a', '....', 'demasiado largo', 'put4', 'G1lipollas', 'ca.bron', 'coñazo', 'p u t a', 7, null, 'a\u202eb']) assert.ok(revisarApodo(a).error, String(a));
});
test('sin base de datos responde 503, y con Redis habla su idioma', async () => {
  assert.equal(redisDeEntorno({}), null); assert.equal((await crearServicio(null)(new Request('http://x'))).status, 503); assert.equal(typeof GET, 'function');
  const real = globalThis.fetch, visto = [];
  globalThis.fetch = async (u, o) => { visto.push([u, o.headers.authorization, JSON.parse(o.body)]); return Response.json([{ result: [A, '120'] }, { result: { [A]: 'Marta' } }]); };
  try { const r = await pide(crearServicio(redisDeEntorno({ KV_REST_API_URL: 'https://r.test/', KV_REST_API_TOKEN: 't' }), () => AHORA), 'GET', A); assert.deepEqual(r.mia, { puesto: 1, apodo: 'Marta', puntos: 120, yo: true }); assert.deepEqual(visto[0].slice(0, 2), ['https://r.test/pipeline', 'Bearer t']); assert.equal(visto[0][2][0][0], 'ZREVRANGE');
    globalThis.fetch = async () => Response.json([{ error: 'x' }]); console.error = () => {}; assert.equal((await pide(crearServicio(redisDeEntorno({ KV_REST_API_URL: 'https://r.test', KV_REST_API_TOKEN: 't' })), 'GET')).estado, 502); } finally { globalThis.fetch = real; }
});
test('seguir con cafés de más no se puede colar', () => {
  const { g, cinta } = mala; if (g.fin.gana) return; const p = structuredClone(g); continuar(p); assert.equal(p.ayuda, true); assert.equal(repetir(DIA, [...cinta, 50, 0, 0, 0, 200, 64, 0, 0]), null);
});
