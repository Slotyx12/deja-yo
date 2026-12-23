// Tickets, misiones y tienda. Todo es estético y se guarda en el navegador: aquí no se toca ninguna regla del juego.
import { azar } from './sim.js';

export const ARTICULOS = [
  { id: 'gorra', tipo: 'gorro', nombre: 'Gorra', precio: 15 },
  { id: 'fiesta', tipo: 'gorro', nombre: 'Gorro de fiesta', precio: 25 },
  { id: 'cocinero', tipo: 'gorro', nombre: 'Gorro de chef', precio: 40 },
  { id: 'vikingo', tipo: 'gorro', nombre: 'Casco vikingo', precio: 80 },
  { id: 'corona', tipo: 'gorro', nombre: 'Corona', precio: 150 },
  { id: 'azul', tipo: 'chaleco', nombre: 'Chaleco azul', precio: 15 },
  { id: 'verde', tipo: 'chaleco', nombre: 'Chaleco verde', precio: 20 },
  { id: 'morado', tipo: 'chaleco', nombre: 'Chaleco morado', precio: 30 },
  { id: 'confeti', tipo: 'estela', nombre: 'Estela confeti', precio: 35 },
  { id: 'arcoiris', tipo: 'estela', nombre: 'Estela arcoíris', precio: 60 },
  { id: 'cesped', tipo: 'sala', nombre: 'Suelo de césped', precio: 50 },
  { id: 'marino', tipo: 'sala', nombre: 'Moqueta marina', precio: 50 },
];

// `cuenta` dice cuánto aporta una partida terminada; se acumula durante el día.
export const MISIONES = [
  { id: 'donuts', texto: 'Coge 3 donuts', meta: 3, cuenta: (g) => g.datos.donuts },
  { id: 'roces', texto: 'Pasa rozando 12 veces', meta: 12, cuenta: (g) => g.datos.roces },
  { id: 'atraviesa', texto: 'Atraviesa a 5 yoes esprintando', meta: 5, cuenta: (g) => g.datos.atravesados },
  { id: 'gana', texto: 'Sal a tu hora una vez', meta: 1, cuenta: (g) => +g.fin.gana },
  { id: 'siesta', texto: 'Llega a la siesta (14:00)', meta: 1, cuenta: (g) => +(g.vuelta >= 5) },
  { id: 'puntos', texto: 'Suma 20.000 puntos hoy', meta: 20000, cuenta: (g) => g.puntos },
  { id: 'partidas', texto: 'Termina 3 partidas', meta: 3, cuenta: () => 1 },
  { id: 'lunes', texto: 'Juega el Lunes del día', meta: 1, cuenta: (g, op) => +(op.tipo === 'diario') },
];
export const PREMIO_MISION = 10;
export const PREMIO_TODAS = 15;

export const progresoNuevo = () => ({ tickets: 0, compras: [], puesto: {}, misiones: { dia: '', avance: {} } });

// Las mismas tres para todo el mundo cada día.
export function misionesDe(dia) {
  const r = azar(`misiones-${dia}`), quedan = [...MISIONES];
  return [0, 1, 2].map(() => quedan.splice(Math.floor(r() * quedan.length), 1)[0]);
}
export function estadoMisiones(p, dia) {
  if (p.misiones.dia !== dia) p.misiones = { dia, avance: {} };
  return misionesDe(dia).map((m) => ({ ...m, va: Math.min(m.meta, p.misiones.avance[m.id] || 0), hecha: (p.misiones.avance[m.id] || 0) >= m.meta }));
}

// Reparte los premios de una partida terminada. Se llama una sola vez por partida.
export function premiar(p, g, op, esRecord, dia) {
  const lineas = [[Math.floor(g.puntos / 1000), 'por tus puntos']];
  if (g.fin.gana) lineas.push([5, 'por salir a tu hora']);
  if (esRecord) lineas.push([3, 'por batir tu marca']);
  const antes = estadoMisiones(p, dia);
  for (const m of antes) p.misiones.avance[m.id] = (p.misiones.avance[m.id] || 0) + m.cuenta(g, op);
  const luego = estadoMisiones(p, dia);
  luego.forEach((m, i) => { if (m.hecha && !antes[i].hecha) lineas.push([PREMIO_MISION, `misión: ${m.texto}`]); });
  if (luego.every((m) => m.hecha) && !antes.every((m) => m.hecha)) lineas.push([PREMIO_TODAS, 'por las tres misiones']);
  const total = lineas.reduce((s, [n]) => s + n, 0); p.tickets += total;
  return { total, lineas: lineas.filter(([n]) => n > 0) };
}

// Comprar lo pone; volver a pulsar lo quita o lo pone. Devuelve qué ha pasado.
export function pulsarArticulo(p, id) {
  const a = ARTICULOS.find((x) => x.id === id); if (!a) return 'nada';
  if (!p.compras.includes(id)) {
    if (p.tickets < a.precio) return 'faltan';
    p.tickets -= a.precio; p.compras.push(id); p.puesto[a.tipo] = id; return 'comprado';
  }
  if (p.puesto[a.tipo] === id) { delete p.puesto[a.tipo]; return 'quitado'; }
  p.puesto[a.tipo] = id; return 'puesto';
}

// A quién tienes justo delante en la clasificación, y por cuánto.
export function rival(tabla, puntos) {
  const delante = (tabla?.filas ?? []).filter((f) => !f.yo && f.puntos >= puntos).at(-1);
  if (delante) return `¡Por ${(delante.puntos - puntos + 10).toLocaleString('es-ES', { useGrouping: 'always' })} puntos! Tienes delante a ${delante.apodo}.`;
  return tabla?.filas.some((f) => !f.yo) ? '¡Con esto vas en cabeza hoy!' : '';
}
