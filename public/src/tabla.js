// Habla con la clasificación. Sin servidor (por ejemplo, en la versión de un solo archivo) no hace nada.
const CLAVE_JUGADOR = 'deja-yo-jugador';
export const hayServidor = () => location.protocol.startsWith('http');
export function jugador() { try { return JSON.parse(localStorage.getItem(CLAVE_JUGADOR)) || {}; } catch { return {}; } }
export function recordarApodo(apodo) {
  const id = jugador().id || [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, '0')).join('');
  try { localStorage.setItem(CLAVE_JUGADOR, JSON.stringify({ id, apodo })); } catch { /* sin almacenamiento, vale para esta vez */ }
  return id;
}
export function olvidarJugador() { try { localStorage.removeItem(CLAVE_JUGADOR); } catch { /* da igual */ } }
export async function pedir(metodo = 'GET', datos, id = jugador().id) {
  if (!hayServidor()) return { error: 'Sin conexión no hay clasificación.' };
  try {
    const r = await fetch('/api/clasificacion', { method: metodo, headers: { ...(id && { 'x-jugador': id }), ...(datos && { 'content-type': 'application/json' }) }, body: datos && JSON.stringify(datos), signal: AbortSignal.timeout(12000) });
    const j = await r.json(); return r.ok ? j : { error: j.error || 'La clasificación no responde.' };
  } catch { return { error: 'La clasificación no responde. Prueba más tarde.' }; }
}
