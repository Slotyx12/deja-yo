// Dos almacenes con la misma forma: Redis de verdad (Upstash, por HTTP) y uno en memoria para jugar en local y probar.
export function redisDeEntorno(env = process.env) {
  const url = env.KV_REST_API_URL || env.UPSTASH_REDIS_REST_URL, clave = env.KV_REST_API_TOKEN || env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !clave) return null;
  return async (ordenes) => {
    const r = await fetch(`${url.replace(/\/$/, '')}/pipeline`, { method: 'POST', headers: { authorization: `Bearer ${clave}`, 'content-type': 'application/json' }, body: JSON.stringify(ordenes), signal: AbortSignal.timeout(5000) });
    if (!r.ok) throw new Error(`La base de datos responde ${r.status}`);
    return (await r.json()).map((x) => { if (x.error) throw new Error(x.error); return x.result; });
  };
}

export function redisEnMemoria(ahora = Date.now) {
  const datos = new Map(), fin = new Map();
  const de = (k) => { if (fin.has(k) && fin.get(k) <= ahora()) { datos.delete(k); fin.delete(k); } return datos.get(k); };
  const mapa = (k) => { if (!de(k)) datos.set(k, new Map()); return datos.get(k); };
  const O = {
    ZADD: (k, gt, p, m) => { if (gt !== 'GT') throw new Error('Solo ZADD GT'); const z = mapa(k); if (!z.has(m)) { z.set(m, +p); return 1; } z.set(m, Math.max(z.get(m), +p)); return 0; },
    ZREVRANGE: (k) => [...(de(k) ?? [])].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? 1 : -1)).flatMap(([m, p]) => [m, String(p)]),
    ZREM: (k, m) => +!!de(k)?.delete(m), HDEL: (k, m) => +!!de(k)?.delete(m),
    HSET: (k, m, v) => { mapa(k).set(m, v); return 1; }, HGETALL: (k) => [...(de(k) ?? [])].flat(),
    INCR: (k) => { const n = (de(k) ?? 0) + 1; datos.set(k, n); return n; },
    EXPIRE: (k, s) => { fin.set(k, ahora() + s * 1000); return 1; }, EXPIREAT: (k, s) => { fin.set(k, s * 1000); return 1; },
  };
  const r = async (ordenes) => ordenes.map(([o, ...a]) => O[o](...a));
  r.claves = () => [...datos.keys()].filter((k) => de(k) !== undefined);
  return r;
}
