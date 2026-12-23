import test from 'node:test';
import assert from 'node:assert/strict';
import { ARTICULOS, MISIONES, estadoMisiones, misionesDe, premiar, progresoNuevo, pulsarArticulo, rival } from '../public/src/progreso.js';
const juego = (mas = {}) => ({ puntos: 12340, vuelta: 7, fin: { gana: true }, datos: { donuts: 9, roces: 20, atravesados: 9 }, ...mas });
const DIA = 'd20261223';

test('misiones: tres distintas, las mismas para todos, y con el tiempo salen todas', () => {
  const vistas = new Set();
  for (let i = 0; i < 60; i++) { const m = misionesDe(`d${i}`).map((x) => x.id); assert.equal(new Set(m).size, 3); assert.deepEqual(m, misionesDe(`d${i}`).map((x) => x.id)); m.forEach((x) => vistas.add(x)); }
  assert.equal(vistas.size, MISIONES.length);
});
test('los premios suman, cada misión paga una vez y al día siguiente se renuevan', () => {
  const p = progresoNuevo(); let pagadas = 0, todas = 0;
  for (let i = 0; i < 6; i++) { const r = premiar(p, juego(), { tipo: 'diario' }, i === 0, DIA); assert.equal(r.total, r.lineas.reduce((s, [n]) => s + n, 0)); pagadas += r.lineas.filter(([, t]) => t.startsWith('misión')).length; todas += r.lineas.filter(([, t]) => t.includes('tres')).length; }
  assert.deepEqual([pagadas, todas], [3, 1]); assert.equal(p.tickets, 6 * 17 + 3 + 30 + 15);
  assert.ok(estadoMisiones(p, DIA).every((m) => m.hecha)); assert.ok(estadoMisiones(p, 'd20261224').every((m) => !m.hecha && m.va === 0));
});
test('la tienda cobra una vez, no deja a deber y solo se lleva uno de cada tipo', () => {
  const p = progresoNuevo(); assert.equal(pulsarArticulo(p, 'gorra'), 'faltan'); assert.deepEqual(p, progresoNuevo());
  p.tickets = 45; assert.equal(pulsarArticulo(p, 'gorra'), 'comprado'); assert.equal(pulsarArticulo(p, 'fiesta'), 'comprado'); assert.deepEqual([p.tickets, p.puesto.gorro], [5, 'fiesta']);
  assert.equal(pulsarArticulo(p, 'gorra'), 'puesto'); assert.equal(pulsarArticulo(p, 'gorra'), 'quitado'); assert.deepEqual([p.tickets, p.puesto.gorro], [5, undefined]); assert.equal(pulsarArticulo(p, 'nada'), 'nada');
  assert.equal(ARTICULOS.length, 12); assert.equal(new Set(ARTICULOS.map((a) => a.id)).size, 12);
});
test('el rival es quien va justo delante, sin contarte a ti', () => {
  const filas = [{ apodo: 'Ana', puntos: 9000 }, { apodo: 'Tú', puntos: 5000, yo: true }, { apodo: 'Quim', puntos: 4500 }];
  assert.match(rival({ filas }, 4380), /130 puntos.*Quim/); assert.match(rival({ filas }, 5000), /4\.010 puntos.*Ana/); assert.match(rival({ filas }, 9500), /en cabeza/);
  assert.equal(rival(null, 10), ''); assert.equal(rival({ filas: [filas[1]] }, 10), '');
});
