// Mide la dificultad con jugadores automáticos de distinta habilidad.
import { crearBot, jugar } from '../tests/bot.js';
const niveles = { torpe: { mirada: 0.2, cada: 40, cuidado: 38 }, medio: { mirada: 0.35, cada: 24, cuidado: 44 }, bueno: { mirada: 0.6, cada: 10 } };
for (const modo of process.argv[2] ? [process.argv[2]] : ['normal', 'extra']) for (const [nombre, op] of Object.entries(niveles)) {
  const r = Array.from({ length: 100 }, (_, i) => jugar({ semilla: 'eq' + i, modo }, crearBot(op)));
  const med = (f) => r.map(f).sort((a, b) => a - b)[50];
  console.log(modo, nombre, { gana: r.filter((g) => g.fin?.gana).length, sinFin: r.filter((g) => !g.fin).length, vuelta: med((g) => g.vuelta + 1), puntos: med((g) => g.puntos), max: Math.max(...r.map((g) => g.puntos)), seg: med((g) => g.datos.tiempo | 0), caeFinal: r.filter((g) => g.fin?.causa === 'final').length, tiempo: r.filter((g) => g.fin?.causa === 'tiempo').length });
}
