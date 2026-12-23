// Reglas del juego. Sin DOM ni sonido: se puede probar entero desde Node.

export const DT = 1 / 120;
export const SALA = { x0: 44, x1: 1236, y0: 172, y1: 622 };
export const AJUSTES = {
  velocidad: 335, reaccion: 16,
  esprintVel: 900, esprintDur: 0.16, esprintRecarga: 2.2,
  radioChoque: 30, radioRoce: 60, radioCoger: 44, radioReunir: 46,
  inmuneInicio: 0.9, donutDur: 6,
  multMax: 4, vidas: 3,
  radioCuerpo: 18, resbala: 1.6,
  auriculares: 2, relojExtra: 3, paraguasInmune: 1, // objetos especiales, en segundos
  toque: 8, zona: 26, seco: 4, luz: 2.5, comido: 2.5, comidoVel: 1.3, // muebles
  jefeVel: 150, jefeRadio: 48, jefeCharla: 0.9, jefeDescanso: 2.5,
};
// Qué pasa a cada hora, además de lo de siempre. Las dos primeras enseñan a jugar.
export const SORPRESAS = [null, null,
  { id: 'mojado', nombre: 'Suelo recién fregado', pista: 'En los charcos resbalas. El carro de limpieza te seca las suelas.' },
  { id: 'corriente', nombre: 'Han abierto la ventana', pista: 'Los papeles se mueven con la corriente.' },
  { id: 'prisa', nombre: 'Hora de comer', pista: 'Con hambre, tus otros yoes van más deprisa.' },
  { id: 'siesta', nombre: 'La siesta', pista: 'Tus otros yoes van a medio gas. Aprovecha.' },
  { id: 'apagon', nombre: 'Se va la luz', pista: 'Mira bien dónde está todo: al moverte, se apaga.' },
  { id: 'jefe', nombre: 'El jefe da una vuelta', pista: 'Si te pilla, te entretiene. Esprintar te salva.' },
];
// Uno por hora desde las 12:00. Ayudan, pero hay que ir a por ellos.
export const ESPECIALES = {
  auriculares: { pista: 'Los para 2 s', aviso: '¡Auriculares! Nadie se mueve' },
  reloj: { pista: '+3 segundos', aviso: '¡Tres segundos más!' },
  paraguas: { pista: 'Aguanta un choque', aviso: '¡Paraguas! Aguanta un choque' },
};
// Qué hace el mobiliario de cada hora. Con `zona` basta estar cerca y dura mientras sigas ahí; los demás se tocan y valen una vez por hora.
export const OFICIOS = [
  { id: 'cafe', aviso: '¡Café! Esprint listo', pista: 'La barra de café recarga el esprint.' },
  { id: 'reunion', zona: true, lento: 0.6, aviso: 'Te lían en la reunión…', pista: 'Junto a una reunión vas más lento.' },
  { id: 'fregona', aviso: '¡Suelas secas!', pista: 'El carro de limpieza te seca las suelas.' },
  { id: 'copia', aviso: '¡Fotocopia!', pista: 'Toca las fotocopiadoras: puntos extra.' },
  { id: 'comida', aviso: '¡Has picado algo!', pista: 'Toca una mesa y pica algo: corres más un rato.' },
  { id: 'sofa', zona: true, lento: 0.55, aviso: 'Qué bien se está aquí…', pista: 'Los sofás dan sueño: cerca de ellos vas más lento.' },
  { id: 'luz', aviso: '¡Vuelve la luz!', pista: 'Toca un servidor y volverá la luz un momento.' },
  { id: 'escondite', zona: true, aviso: 'Aquí no te ve', pista: 'Pegado a una mesa grande, el jefe no te ve.' },
];
const RITMO = { prisa: 1.2, siesta: 0.6 };
// Distribuciones de la oficina: centro de cada mueble y tramo que recorre el jefe por el pasillo.
const PLANOS = [
  { m: [[320, 300], [960, 300], [320, 500], [960, 500]], jefe: [110, 1170] },
  { m: [[250, 397], [640, 285], [640, 515], [1030, 397]], jefe: [350, 930] },
  { m: [[250, 290], [800, 290], [480, 508], [1030, 508]], jefe: [110, 1170] },
  { m: [[640, 290], [260, 505], [1020, 505]], jefe: [110, 1170] },
];
export const HORAS = [
  { h: '9:00', objeto: 'cafe', varios: 'cafés', titulo: 'Sin café no hay persona' },
  { h: '10:00', objeto: 'correo', varios: 'correos', titulo: 'Esta reunión podía ser un correo' },
  { h: '11:00', objeto: 'cruasan', varios: 'cruasanes', titulo: 'Alguien ha traído cruasanes' },
  { h: '12:00', objeto: 'papel', varios: 'papeles', titulo: 'La impresora huele el miedo' },
  { h: '13:00', objeto: 'taper', varios: 'táperes', titulo: '¿Quién ha tocado mi táper?' },
  { h: '14:00', objeto: 'planta', varios: 'plantas', titulo: 'Toca regar las plantas de plástico' },
  { h: '15:00', objeto: 'disquete', varios: 'disquetes', titulo: 'Actualizando el sistema: 1 %' },
  { h: '16:00', objeto: 'nota', varios: 'notas', titulo: '«Una cosita rápida antes de irte»' },
];
const CUANTOS = [4, 4, 5, 5, 6, 6, 7, 7];
const LIMITE = [12, 12, 11, 11, 10, 10, 10, 10];

export function azar(texto) {
  let h = 2166136261;
  for (const c of String(texto)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h = (h + 0x6d2b79f5) | 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

const dentro = (m, p, margen) => Math.abs(p.x - m.x) < m.w / 2 + margen && Math.abs(p.y - m.y) < m.h / 2 + margen;

function crearSala(semilla) {
  const r = azar(`sala-${semilla}`), plano = PLANOS[Math.floor(r() * PLANOS.length)], giro = Math.floor(r() * 3);
  const muebles = plano.m.map(([x, y], i) => ({ x, y, w: 134, h: 50, tipo: (i + giro) % 3 }));
  const charcos = Array.from({ length: 4 }, (_, i) => ({ x: 210 + i * 285 + (r() - 0.5) * 90, y: 270 + r() * 250, rx: 105 + r() * 35, ry: 58 + r() * 18 }));
  return { muebles, charcos, jefe: plano.jefe };
}

// Con su propio azar, para no mover lo que ya había en cada oficina.
function ponerEspeciales(semilla, mapa, muebles) {
  const r = azar(`especial-${semilla}`), tipos = Object.keys(ESPECIALES), giro = Math.floor(r() * tipos.length);
  mapa.forEach((m, v) => {
    m.especial = null; if (v < 3) return;
    for (let i = 0; i < 400; i++) {
      const p = { x: SALA.x0 + 60 + r() * (SALA.x1 - SALA.x0 - 120), y: SALA.y0 + 50 + r() * (SALA.y1 - SALA.y0 - 100) };
      if (muebles.some((q) => dentro(q, p, 50)) || [...m.puntos, m.donut].some((q) => dist(p, q) < 95 - i * 0.1)) continue;
      m.especial = { ...p, tipo: tipos[(v + giro) % tipos.length] }; break;
    }
  });
  return mapa;
}

function crearMapa(semilla, extra, muebles) {
  const r = azar(semilla);
  return ponerEspeciales(semilla, HORAS.map((_, v) => {
    const puntos = [];
    const poner = (mx, my, sep) => {
      let p;
      for (let i = 0; i < 400; i++) {
        do {
          p = {
            x: SALA.x0 + mx + r() * (SALA.x1 - SALA.x0 - 2 * mx),
            y: SALA.y0 + my + r() * (SALA.y1 - SALA.y0 - 2 * my),
          };
        } while (muebles.some((m) => dentro(m, p, 50)));
        if (puntos.every((q) => dist(p, q) > sep - i * 0.2)) break;
      }
      return p;
    };
    for (let i = 0; i < CUANTOS[v] + extra; i++) puntos.push(poner(36, 34, 175));
    return { puntos, donut: v >= 2 ? poner(330, 120, 120) : null };
  }), muebles);
}

// Recorre una grabación hacia delante y hacia atrás sin saltos.
export function vaiven(i, n) {
  if (n < 2) return 0;
  const m = 2 * (n - 1);
  const k = i % m;
  return k < n ? k : m - k;
}

export function crearPartida({ semilla, modo = 'normal' }) {
  const extra = modo === 'extra' ? 1 : 0, sala = crearSala(semilla);
  const g = {
    semilla: String(semilla), modo, ...sala,
    mapa: crearMapa(semilla, extra, sala.muebles),
    vuelta: 0, fase: 'espera', tFase: 0, t: 0, paso: 0,
    vidas: extra ? 1 : AJUSTES.vidas,
    puntos: 0, mult: 1,
    jug: { x: 640, y: 400, vx: 0, vy: 0, mira: 1, esprint: 0, recarga: 0, inmune: 0, parado: 0 },
    ecos: [], rec: null, objetos: [], donut: null, especial: null, limite: 0,
    reunidos: 0, estela: [], antes: false, exigeNueva: true,
    datos: { roces: 0, atravesados: 0, donuts: 0, especiales: 0, choques: 0, jefe: 0, mejorMult: 1, tiempo: 0 },
    fin: null, sucesos: [], copia: null,
  };
  prepararVuelta(g, true);
  return g;
}

function prepararVuelta(g, nueva) {
  const m = g.mapa[g.vuelta];
  g.objetos = m.puntos.map((p) => ({ ...p, cogido: false }));
  g.donut = m.donut && { ...m.donut, cogido: false };
  g.especial = m.especial && { ...m.especial, cogido: false };
  // Lo que dan objetos y muebles se acaba con la hora. Los tiempos son instantes de `g.t`.
  g.parada = null; g.paraguas = false; g.seco = g.comido = g.luz = 0; g.zona = null; g.avisado = false;
  for (const q of g.muebles) q.usado = false;
  g.limite = Math.max(7, LIMITE[g.vuelta] - (g.modo === 'extra' ? 1 : 0));
  if (nueva) g.copia = { x: g.jug.x, y: g.jug.y, puntos: g.puntos, roces: g.datos.roces, atr: g.datos.atravesados, donuts: g.datos.donuts, especiales: g.datos.especiales };
  Object.assign(g.jug, { x: g.copia.x, y: g.copia.y, vx: 0, vy: 0, esprint: 0, recarga: 0, inmune: 0, parado: 0 });
  g.descansoJefe = 0;
  // El jefe entra por el lado contrario al tuyo.
  g.tJefe = g.copia.x < 640 ? (g.jefe[1] - g.jefe[0]) / AJUSTES.jefeVel : 0;
  g.rec = { x: [], y: [], e: [] };
  for (const e of g.ecos) e.roce = 0;
  g.t = 0; g.paso = 0;
  g.exigeNueva = g.vuelta < 3 || !nueva;
  fase(g, 'espera');
}

function fase(g, f) { g.fase = f; g.tFase = 0; g.sucesos.push({ tipo: 'fase', fase: f }); }

// La sorpresa solo vale dentro de su hora, no en la salida.
export const sorpresa = (g) => (['espera', 'juego', 'golpe', 'rebobina', 'hecha'].includes(g.fase) && SORPRESAS[g.vuelta]?.id) || '';
// Con los auriculares, los pasos entre `desde` y `hasta` no cuentan para los otros yoes.
const sinParada = (g, paso) => (g.parada && paso > g.parada.desde ? Math.max(g.parada.desde, paso - (g.parada.hasta - g.parada.desde)) : paso);
export const pasoEco = (g, paso = g.paso) => Math.round(Math.max(0, sinParada(g, paso)) * (RITMO[sorpresa(g)] ?? 1));
export function posJefe(g, t = g.tJefe) {
  const [a, b] = g.jefe, largo = b - a, d = (t * AJUSTES.jefeVel) % (2 * largo);
  return { x: d < largo ? a + d : b - (d - largo), y: 400, mira: d < largo ? 1 : -1 };
}
export const enCharco = (g, p) => g.charcos.some((c) => ((p.x - c.x) / c.rx) ** 2 + ((p.y - c.y) / c.ry) ** 2 < 1);

export function posEco(g, e, paso = g.paso) {
  const n = e.x.length;
  const enFinal = g.fase === 'giro' || g.fase === 'final' || g.fase === 'esperaFinal';
  const i = vaiven(pasoEco(g, paso) + (enFinal ? n - 1 : 0), n);
  return { x: e.x[i], y: e.y[i], e: e.e[i] };
}

function mover(g, inp, factor = 1) {
  const j = g.jug, A = AJUSTES;
  let { x, y } = inp;
  const m = Math.hypot(x, y);
  if (m > 1) { x /= m; y /= m; }
  j.recarga = Math.max(0, j.recarga - DT);
  j.inmune = Math.max(0, j.inmune - DT);
  if (j.parado > 0) { j.parado -= DT; j.vx = j.vy = 0; return; }
  if (inp.esprint && j.recarga <= 0 && j.esprint <= 0) {
    let dx = x, dy = y;
    if (m < 0.1) { const v = Math.hypot(j.vx, j.vy); dx = v > 20 ? j.vx / v : j.mira; dy = v > 20 ? j.vy / v : 0; }
    else { const k = Math.hypot(dx, dy); dx /= k; dy /= k; }
    j.esprint = A.esprintDur; j.recarga = A.esprintRecarga;
    j.vx = dx * A.esprintVel; j.vy = dy * A.esprintVel;
    j.inmune = Math.max(j.inmune, A.esprintDur + 0.1);
    g.sucesos.push({ tipo: 'esprint', x: j.x, y: j.y });
  }
  if (j.esprint > 0) j.esprint -= DT;
  else {
    const k = 1 - Math.exp(-(sorpresa(g) === 'mojado' && g.t >= g.seco && enCharco(g, j) ? A.resbala : A.reaccion) * DT);
    j.vx += (x * A.velocidad * factor - j.vx) * k;
    j.vy += (y * A.velocidad * factor - j.vy) * k;
  }
  if (Math.abs(j.vx) > 15) j.mira = Math.sign(j.vx);
  j.x = Math.min(SALA.x1, Math.max(SALA.x0, j.x + j.vx * DT));
  j.y = Math.min(SALA.y1, Math.max(SALA.y0, j.y + j.vy * DT));
  for (const s of g.muebles) {
    const dx = j.x - s.x, dy = j.y - s.y, px = s.w / 2 + A.radioCuerpo - Math.abs(dx), py = s.h / 2 + A.radioCuerpo - Math.abs(dy);
    if (px <= 0 || py <= 0) continue;
    if (px < py) { j.x += Math.sign(dx || 1) * px; j.vx = 0; } else { j.y += Math.sign(dy || 1) * py; j.vy = 0; }
  }
}

function usarMuebles(g) {
  const j = g.jug, A = AJUSTES, o = OFICIOS[g.vuelta];
  g.zona = null;
  for (const m of g.muebles) {
    if (!dentro(m, j, A.radioCuerpo + (o.zona ? A.zona : A.toque))) continue;
    if (o.zona) {
      g.zona = o.id;
      if (!g.avisado) { g.avisado = true; g.sucesos.push({ tipo: 'zona', texto: o.aviso, bueno: !o.lento, x: m.x, y: m.y }); }
      continue;
    }
    // El café no se gasta si no te hace falta.
    if (m.usado || (o.id === 'cafe' && j.recarga <= 0)) continue;
    m.usado = true;
    let puntos = 0;
    if (o.id === 'cafe') j.recarga = 0;
    else if (o.id === 'fregona') g.seco = g.t + A.seco;
    else if (o.id === 'copia') puntos = sumar(g, 100);
    else if (o.id === 'comida') g.comido = g.t + A.comido;
    else if (o.id === 'luz') g.luz = g.t + A.luz;
    g.sucesos.push({ tipo: 'mueble', id: o.id, texto: o.aviso, puntos, x: m.x, y: m.y });
  }
}
const ritmoPropio = (g) => (g.zona ? OFICIOS[g.vuelta].lento ?? 1 : g.t < g.comido ? AJUSTES.comidoVel : 1);

function usarEspecial(g) {
  const s = g.especial, A = AJUSTES;
  s.cogido = true; g.datos.especiales++;
  if (s.tipo === 'auriculares') g.parada = { desde: g.paso, hasta: g.paso + Math.round(A.auriculares / DT) };
  else if (s.tipo === 'reloj') g.limite += A.relojExtra;
  else g.paraguas = true;
  g.sucesos.push({ tipo: 'especial', id: s.tipo, texto: ESPECIALES[s.tipo].aviso, x: s.x, y: s.y, puntos: sumar(g, 100) });
}

function subirMult(g) {
  g.mult = Math.min(AJUSTES.multMax, g.mult + 0.25);
  g.datos.mejorMult = Math.max(g.datos.mejorMult, g.mult);
}
function sumar(g, base) { const n = Math.round((base * g.mult) / 10) * 10; g.puntos += n; return n; }

function perderVida(g, causa, eco) {
  g.vidas--; g.mult = 1; g.datos.choques++;
  g.causa = { causa, eco, faltan: g.objetos.filter((o) => !o.cogido).length };
  g.sucesos.push({ tipo: 'choque', causa, eco, x: g.jug.x, y: g.jug.y });
  fase(g, 'golpe');
}

function acabar(g, gana, causa) {
  g.fin = { gana, ...causa };
  fase(g, 'fin');
  g.sucesos.push({ tipo: 'fin', gana });
}

export const limiteFinal = (g) => 14 + 2 * g.vidas;

export function avanzar(g, inp) {
  const A = AJUSTES, j = g.jug;
  g.tFase += DT;
  const mueve = Math.hypot(inp.x, inp.y) > 0.25 || !!inp.esprint;
  if (!mueve) g.antes = false;

  switch (g.fase) {
    case 'espera':
    case 'esperaFinal': {
      const nueva = !g.antes || (!g.exigeNueva && g.tFase > 0.75);
      if (g.tFase > 0.35 && mueve && nueva) {
        fase(g, g.fase === 'espera' ? 'juego' : 'final');
        j.inmune = A.inmuneInicio;
        g.sucesos.push({ tipo: 'arranca' });
      }
      break;
    }
    case 'juego': {
      mover(g, inp, ritmoPropio(g));
      g.rec.x.push(j.x); g.rec.y.push(j.y); g.rec.e.push(j.esprint > 0 ? 1 : 0);
      g.paso++; g.t += DT; g.datos.tiempo += DT;
      if (sorpresa(g) === 'corriente') g.objetos.forEach((o, i) => {
        o.x = Math.min(SALA.x1 - 20, Math.max(SALA.x0 + 20, g.mapa[g.vuelta].puntos[i].x + Math.sin(g.t * 1.7 + i) * 62 - Math.sin(i) * 62));
      });
      for (const o of g.objetos) {
        if (o.cogido || dist(o, j) > A.radioCoger) continue;
        o.cogido = true;
        const n = g.objetos.filter((q) => q.cogido).length;
        g.sucesos.push({ tipo: 'coge', x: o.x, y: o.y, n, puntos: sumar(g, 100) });
      }
      const d = g.donut;
      if (d && !d.cogido && g.t < A.donutDur && dist(d, j) < A.radioCoger) {
        d.cogido = true; g.datos.donuts++; j.recarga = 0;
        g.sucesos.push({ tipo: 'donut', x: d.x, y: d.y, puntos: sumar(g, 500) });
      }
      if (g.especial && !g.especial.cogido && dist(g.especial, j) < A.radioCoger) usarEspecial(g);
      usarMuebles(g);
      // Acabar la hora va antes que chocar: el empate favorece a quien juega.
      if (g.objetos.every((o) => o.cogido)) {
        const bonus = sumar(g, Math.round(Math.max(0, g.limite - g.t)) * 20);
        g.sucesos.push({ tipo: 'vuelta', puntos: bonus, x: j.x, y: j.y });
        g.ecos.push({ ...g.rec, vuelta: g.vuelta, roce: 0, reunido: false });
        fase(g, 'hecha');
        break;
      }
      g.descansoJefe = Math.max(0, g.descansoJefe - DT);
      if (j.parado <= 0) g.tJefe += DT;
      if (sorpresa(g) === 'jefe' && g.zona !== 'escondite' && !g.descansoJefe && j.inmune <= 0 && dist(posJefe(g), j) < A.jefeRadio) {
        // Entretiene, pero no hace daño: mientras habla nadie te toca.
        j.parado = A.jefeCharla; j.inmune = A.jefeCharla + 0.6; g.descansoJefe = A.jefeCharla + A.jefeDescanso; g.datos.jefe++;
        g.sucesos.push({ tipo: 'jefe', x: j.x, y: j.y });
      }
      for (const e of g.ecos) {
        e.roce = Math.max(0, e.roce - DT);
        const p = posEco(g, e), c = dist(p, j);
        if (c < A.radioChoque) {
          if (j.inmune <= 0 && g.paraguas) {
            g.paraguas = false; j.inmune = A.paraguasInmune; e.roce = 1.2;
            g.sucesos.push({ tipo: 'paraguas', x: j.x, y: j.y });
          }
          if (j.inmune <= 0) { perderVida(g, 'choque', e.vuelta); break; }
          if (j.esprint > 0 && e.roce <= 0) {
            e.roce = 1.2; g.datos.atravesados++; subirMult(g);
            g.sucesos.push({ tipo: 'atraviesa', x: p.x, y: p.y, puntos: sumar(g, 150) });
          }
        } else if (c < A.radioRoce && e.roce <= 0 && j.inmune <= 0) {
          e.roce = 1.2; g.datos.roces++; subirMult(g);
          g.sucesos.push({ tipo: 'roce', x: (p.x + j.x) / 2, y: (p.y + j.y) / 2, puntos: sumar(g, 50) });
        }
      }
      if (g.fase === 'juego' && g.t >= g.limite) perderVida(g, 'tiempo');
      break;
    }
    case 'golpe':
      if (g.tFase > 0.55) {
        if (g.vidas <= 0) acabar(g, false, g.causa);
        else { g.pasoGolpe = g.paso; fase(g, 'rebobina'); }
      }
      break;
    case 'rebobina': {
      const k = Math.min(1, g.tFase / 0.65);
      g.paso = Math.round(g.pasoGolpe * (1 - k) ** 1.5);
      if (g.rec.x.length) { const i = Math.min(g.paso, g.rec.x.length - 1); j.x = g.rec.x[i]; j.y = g.rec.y[i]; }
      if (k >= 1) {
        Object.assign(g, { puntos: g.copia.puntos });
        Object.assign(g.datos, { roces: g.copia.roces, atravesados: g.copia.atr, donuts: g.copia.donuts, especiales: g.copia.especiales });
        g.antes = true;
        prepararVuelta(g, false);
      }
      break;
    }
    case 'hecha':
      if (g.tFase > 0.5) {
        g.antes = mueve;
        if (g.vuelta === HORAS.length - 1) { g.paso = 0; g.t = 0; fase(g, 'giro'); g.jug.vx = g.jug.vy = 0; }
        else { g.vuelta++; prepararVuelta(g, true); }
      }
      break;
    case 'giro':
      if (g.tFase > 6.2 || (g.tFase > 1.2 && inp.salta)) {
        g.limite = limiteFinal(g); g.antes = mueve; g.exigeNueva = true; j.recarga = 0;
        fase(g, 'esperaFinal');
      }
      break;
    case 'final': {
      mover(g, inp, 1.08);
      g.paso++; g.t += DT; g.datos.tiempo += DT;
      g.estela.unshift({ x: j.x, y: j.y });
      if (g.estela.length > 400) g.estela.pop();
      for (const e of g.ecos) {
        if (e.reunido) continue;
        const p = posEco(g, e);
        if (dist(p, j) > A.radioReunir) continue;
        e.reunido = true; e.orden = ++g.reunidos; e.px = p.x; e.py = p.y;
        g.sucesos.push({ tipo: 'reune', x: p.x, y: p.y, n: g.reunidos, puntos: 200 * g.reunidos });
        g.puntos += 200 * g.reunidos;
      }
      if (g.reunidos === g.ecos.length) {
        g.puntos += g.vidas * 1000 + Math.round(g.limite - g.t) * 100;
        acabar(g, true, {});
      } else if (g.t >= g.limite) acabar(g, false, { causa: 'final' });
      break;
    }
  }
}

export function nota(g) {
  if (!g.fin?.gana) return g.vuelta >= 5 ? 'C' : 'D';
  if (g.ayuda) return 'B';
  if (g.puntos >= 29000) return 'S';
  return g.puntos >= 21500 ? 'A' : 'B';
}

// Tras una derrota: tres cafés más en la misma hora, a cambio de no puntuar para el récord.
export function continuar(g) {
  if (g.fase !== 'fin' || g.fin.gana) return;
  const enFinal = g.fin.causa === 'final';
  g.fin = null; g.ayuda = true; g.vidas = AJUSTES.vidas; g.mult = 1;
  if (!enFinal) { g.puntos = g.copia.puntos; prepararVuelta(g, false); return; }
  for (const e of g.ecos) e.reunido = false;
  g.reunidos = 0; g.estela = []; g.paso = 0; g.t = 0;
  g.jug.vx = g.jug.vy = 0; g.limite = limiteFinal(g); g.exigeNueva = true;
  fase(g, 'esperaFinal');
}
