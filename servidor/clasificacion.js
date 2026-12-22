// Clasificación del «Lunes del día». Guarda apodo, puntos y un código al azar del navegador; se borra sola a los 7 días.
import { diaMadrid, repetir } from '../public/src/cinta.js';
import { claveApodo, revisarApodo } from './apodo.js';

const HORA = 3600e3, MAX_CUERPO = 600000, MAX_JUGADORES = 500, MAX_POR_MINUTO = 60, DIAS = 7;
const responder = (estado, cuerpo) => new Response(JSON.stringify(cuerpo), { status: estado, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
const fallo = (estado, error) => responder(estado, { error });
const pares = (l) => { const s = []; for (let i = 0; i < l.length; i += 2) s.push([String(l[i]), String(l[i + 1])]); return s; };
const esId = (s) => typeof s === 'string' && /^[a-z0-9]{20,40}$/.test(s);
const borradoEn = (dia) => Math.floor(Date.UTC(+dia.slice(1, 5), +dia.slice(5, 7) - 1, +dia.slice(7, 9) + DIAS) / 1000);

export function crearServicio(redis, ahora = Date.now) {
  const leer = async (dia) => {
    const [puntos, nombres] = await redis([['ZREVRANGE', `dy:${dia}`, 0, -1, 'WITHSCORES'], ['HGETALL', `dy:${dia}:n`]]);
    // Upstash puede devolver el hash como lista o como objeto.
    return { puntos: pares(puntos ?? []), nombres: new Map(Array.isArray(nombres) ? pares(nombres) : Object.entries(nombres ?? {}).map(([k, v]) => [k, String(v)])) };
  };
  const tabla = async (dia, id) => {
    const { puntos, nombres } = await leer(dia);
    // Quitar el apodo en la base de datos basta para que una marca deje de verse.
    const todas = puntos.filter(([m]) => nombres.has(m)).map(([m, p], i) => ({ puesto: i + 1, apodo: nombres.get(m), puntos: +p, yo: m === id }));
    return { dia, total: todas.length, filas: todas.slice(0, 10), mia: todas.find((f) => f.yo) ?? null };
  };

  return async (req) => {
    if (!redis) return fallo(503, 'La clasificación no está disponible.');
    const id = req.headers.get('x-jugador'), hoy = diaMadrid(ahora());
    try {
      if (req.method === 'GET') return responder(200, await tabla(hoy, id));
      if (!['POST', 'DELETE'].includes(req.method)) return fallo(405, 'Eso no se puede hacer aquí.');
      if (!esId(id)) return fallo(400, 'Falta tu código de jugador.');
      const [n] = await redis([['INCR', `dy:freno:${Math.floor(ahora() / 60000)}`], ['EXPIRE', `dy:freno:${Math.floor(ahora() / 60000)}`, 120]]);
      if (n > MAX_POR_MINUTO) return fallo(429, 'Hay cola para fichar. Prueba en un minuto.');

      if (req.method === 'DELETE') {
        await redis([0, 1, 2, 3, 4, 5, 6, 7].map((d) => diaMadrid(ahora() - d * 24 * HORA)).flatMap((d) => [['ZREM', `dy:${d}`, id], ['HDEL', `dy:${d}:n`, id]]));
        return responder(200, await tabla(hoy, id));
      }

      if (+req.headers.get('content-length') > MAX_CUERPO) return fallo(413, 'La partida es demasiado larga.');
      const texto = await req.text(); if (texto.length > MAX_CUERPO) return fallo(413, 'La partida es demasiado larga.');
      let d; try { d = JSON.parse(texto); } catch { return fallo(400, 'No se entiende la partida.'); }
      const { apodo, error } = revisarApodo(d?.apodo); if (error) return fallo(400, error);
      // Una hora de margen para quien empezó antes de medianoche.
      if (d.dia !== hoy && d.dia !== diaMadrid(ahora() - HORA)) return fallo(409, 'Ese lunes ya ha terminado. Juega el de hoy.');
      const { puntos, nombres } = await leer(d.dia);
      if ([...nombres].some(([m, a]) => m !== id && claveApodo(a) === claveApodo(apodo))) return fallo(409, 'Ese apodo ya está cogido hoy.');
      if (puntos.length >= MAX_JUGADORES && !puntos.some(([m]) => m === id)) return fallo(429, 'La clasificación de hoy está llena.');
      const g = repetir(d.dia, d.cinta);
      if (!g || g.puntos <= 0) return fallo(422, 'La partida no se puede comprobar.');
      if (g.puntos !== d.puntos) return fallo(409, 'El juego se ha actualizado. Recarga la página y juega otra vez.');
      await redis([['ZADD', `dy:${d.dia}`, 'GT', g.puntos, id], ['HSET', `dy:${d.dia}:n`, id, apodo], ['EXPIREAT', `dy:${d.dia}`, borradoEn(d.dia)], ['EXPIREAT', `dy:${d.dia}:n`, borradoEn(d.dia)]]);
      return responder(200, await tabla(d.dia, id));
    } catch (e) {
      console.error('clasificacion:', e.message);
      return fallo(502, 'La clasificación no responde. Prueba más tarde.');
    }
  };
}
