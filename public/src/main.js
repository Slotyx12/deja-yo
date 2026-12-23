import { DT, HORAS, avanzar, continuar, crearPartida, nota, sorpresa } from './sim.js';
import { C, H, W, avanzarFx, confeti, fx, limpiarFx, muestra, onda, pintar, poster, rotulo, temblar, vestido } from './dibujo.js';
import { ambiente, encender, pausar, silenciar, son } from './audio.js';
import { MARCA } from './marca.js';
import { MAX_CINTA, afinar, diaMadrid, grabar } from './cinta.js';
import { ARTICULOS, PREMIO_MISION, PREMIO_TODAS, estadoMisiones, premiar, progresoNuevo, pulsarArticulo, rival } from './progreso.js';
import { jugador, olvidarJugador, pedir, recordarApodo } from './tabla.js';

const $ = (id) => document.getElementById(id);
const lienzo = $('lienzo'), c = lienzo.getContext('2d'), marco = $('marco');
const num = (n) => n.toLocaleString('es-ES', { useGrouping: 'always' });

/* ---------- Datos guardados en este navegador ---------- */
const CLAVE = 'deja-yo';
const datos = { record: { normal: 0, extra: 0 }, diario: {}, victorias: 0, partidas: 0, giro: false, mudo: false, ...progresoNuevo() };
try { Object.assign(datos, JSON.parse(localStorage.getItem(CLAVE) || '{}')); } catch { /* sin almacenamiento */ }
const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(datos)); } catch { /* da igual */ } };

const hoy = () => diaMadrid();
const semillaNueva = () => Math.random().toString(36).slice(2, 8);
const leerReto = () => { const m = /^#reto-([a-z0-9]{1,12})-(\d{1,6})(-extra)?$/.exec(location.hash); return m && { semilla: m[1], meta: +m[2], modo: m[3] ? 'extra' : 'normal' }; };
let reto = leerReto();

/* ---------- Estado ---------- */
let cinta = [], reanuda = false, publicable = null, tabla = null, vuelveA = 'titulo';
let g, op, pantalla = 'titulo', reloj = 0, ultimo = 0, resto = 0, esc = 1, tFin = 0, sigCharla = 1, ultPrisa = 0, tactil = matchMedia('(pointer: coarse)').matches;
export const partida = () => g; // para las pruebas en navegador

function demo() {
  g = crearPartida({ semilla: 'portada' });
  g.objetos = []; g.muebles = []; g.donut = g.especial = null; g.fase = 'juego'; g.vuelta = 1;
  g.ecos = HORAS.map((_, v) => {
    const x = [], y = [], a = v * 0.8, n = 900;
    for (let i = 0; i < n; i++) { const t = i / n * Math.PI * 2; x.push(640 + Math.sin(t + a) * (300 + v * 38)); y.push(410 + Math.sin(t * 2 + a * 1.7) * (90 + v * 14)); }
    return { x, y, e: [], vuelta: v, roce: 0, reunido: false };
  });
}

function empezar(opciones) {
  op = opciones; encender(); limpiarFx();
  g = crearPartida(op); cinta = []; reanuda = true; publicable = null;
  datos.partidas++; guardar(); mostrar('juego'); musicar(); resto = 0; tFin = 0;
}
const otraVez = () => empezar({ ...op, semilla: op.tipo === 'libre' ? semillaNueva() : op.semilla });
const jugarLibre = (modo = 'normal') => empezar({ tipo: 'libre', modo, semilla: semillaNueva() });

function mostrar(p) {
  pantalla = p;
  for (const s of document.querySelectorAll('[data-pantalla]')) s.hidden = s.dataset.pantalla !== p;
  $('b-pausa').hidden = p !== 'juego';
  marco.classList.toggle('jugando', p === 'juego');
  const foco = document.querySelector(`[data-pantalla="${p}"] .principal`);
  // Un respiro antes de enfocar: nadie quiere reiniciar por ir aporreando el espacio.
  if (foco) setTimeout(() => pantalla === p && foco.focus({ preventScroll: true }), p === 'fin' ? 450 : 0);
}
function titulo() {
  demo(); limpiarFx(); ambiente('calma', 2); reto = leerReto();
  $('b-reto').hidden = !reto; if (reto) $('b-reto').textContent = `Aceptar el reto${reto.modo === 'extra' ? ' en Horas extra' : ''}: ${num(reto.meta)} puntos`;
  $('b-jugar').classList.toggle('principal', !reto); $('b-reto').classList.toggle('principal', !!reto);
  const x = $('b-extra'); x.disabled = !datos.victorias;
  x.querySelector('small').textContent = datos.victorias ? 'Un solo café y menos tiempo' : 'Se desbloquea al salir a tu hora';
  $('b-diario').querySelector('small').textContent = datos.diario[hoy()] ? `Tu marca de hoy: ${num(datos.diario[hoy()])}` : 'La misma oficina para todos';
  $('record').textContent = datos.record.normal ? `Tu récord: ${num(datos.record.normal)}` : '';
  pintarMisiones(); mostrar('titulo'); if (tabla?.dia !== hoy()) consultar(); else $('b-tabla').hidden = false;
}
function pausa(v) {
  if (v && pantalla === 'juego' && g.fase !== 'fin') { mostrar('pausa'); teclas.clear(); pausar(true); }
  else if (!v && pantalla === 'pausa') { pausar(false); reanuda = true; mostrar('juego'); }
}
function mudo(v = !datos.mudo) { datos.mudo = v; silenciar(v); guardar(); for (const b of document.querySelectorAll('.b-sonido')) { b.setAttribute('aria-pressed', String(!v)); b.querySelector('span').textContent = v ? 'Sonido: no' : 'Sonido: sí'; } }

/* ---------- Sucesos de la simulación a imagen y sonido ---------- */
const CHARLA = ['¿Tienes un minuto?', 'Se me oye, ¿no?', 'Lo hablamos offline', 'Te lo reenvío', 'Según mi último correo…', '¿Ya es viernes?', 'Estabas en silencio', 'Yo ya he desayunado', 'Eso no es de mi área', 'Lo miro y te digo', 'Me suena tu cara', '¿Has probado a reiniciar?', 'Sin prisa, para ayer', 'A ver si comemos un día', 'No era urgente, pero sí', '¿Esto se puede en Excel?'];
const COLORES = [C.amarillo, C.coral, '#ffffff', '#5fd3e0', '#ff9ecb'];

function musicar() {
  if (['espera', 'juego', 'hecha', 'golpe', 'rebobina'].includes(g.fase)) ambiente('trabajo', g.vuelta + 1);
  else if (g.fase === 'esperaFinal' || g.fase === 'final' || (g.fase === 'fin' && g.fin.gana)) ambiente('fiesta');
  else ambiente('nada');
}
function reaccionar(s) {
  switch (s.tipo) {
    case 'arranca': sorpresa(g) === 'apagon' ? son.apagon() : son.arranca(); break;
    case 'jefe': son.jefe(); rotulo('¿Tienes un minuto?', s.x, s.y - 30, '#fff', 30); break;
    case 'coge': son.coge(s.n); confeti(s.x, s.y, 14, COLORES); onda(s.x, s.y, '#fff'); rotulo(`+${s.puntos}`, s.x, s.y); break;
    case 'donut': son.donut(); confeti(s.x, s.y, 40, ['#ff6fae', '#fff', C.amarillo], 380); onda(s.x, s.y, '#ff6fae', 130); rotulo(`¡El último donut! +${num(s.puntos)}`, s.x, s.y, '#ff9ecb', 32); break;
    case 'especial': son.especial(); confeti(s.x, s.y, 30, ['#8ff0f5', '#fff', '#a9a0ff'], 340); onda(s.x, s.y, '#8ff0f5', 120); rotulo(`${s.texto} +${s.puntos}`, s.x, s.y, '#8ff0f5', 28); break;
    case 'paraguas': son.paraguas(); temblar(10); onda(s.x, s.y, '#3fb7e8', 110); confeti(s.x, s.y, 20, ['#3fb7e8', '#fff'], 320); rotulo('¡Menos mal!', s.x, s.y, '#8ff0f5', 32); break;
    case 'mueble': s.id === 'luz' ? son.arranca() : son.mueble(); onda(s.x, s.y, C.amarillo, 90); rotulo(s.puntos ? `${s.texto} +${s.puntos}` : s.texto, s.x, s.y - 20, C.amarillo, 26); break;
    case 'zona': s.bueno ? son.mueble() : son.lento(); rotulo(s.texto, s.x, s.y - 20, s.bueno ? '#9df0b0' : '#d9c2ff', 26); break;
    case 'esprint': son.esprint(); onda(s.x, s.y, C.amarillo, 46); break;
    case 'roce': son.roce(); rotulo(`¡Casi! +${s.puntos}`, s.x, s.y, '#8ff0f5', 24); break;
    case 'atraviesa': son.atraviesa(); temblar(6); confeti(s.x, s.y, 12, [C.coral, '#fff']); rotulo(`¡Con permiso! +${s.puntos}`, s.x, s.y, C.amarillo, 28); break;
    case 'vuelta': son.vuelta(); confeti(s.x, s.y, 26, COLORES, 340); if (s.puntos) rotulo(`Tiempo +${s.puntos}`, s.x, s.y - 40, C.amarillo, 28); break;
    case 'choque': son.choque(); temblar(26); fx.destello = 0.8; confeti(s.x, s.y, 30, ['#fff', '#cfe6ea', C.coral], 420); break;
    case 'reune': son.reune(s.n); temblar(7); confeti(s.x, s.y, 30, COLORES, 380); onda(s.x, s.y, C.amarillo, 120); rotulo(`${s.n} de 8`, s.x, s.y, '#fff', 40); break;
    case 'fin': s.gana ? son.gana() : son.pierde(); if (s.gana) { datos.victorias += 1; guardar(); } break;
    case 'fase':
      musicar(); if (s.fase === 'rebobina') son.rebobina();
      if (s.fase === 'giro') { son.apagon(); marcas = [1.5, 3.6]; }
      if (s.fase === 'esperaFinal') { datos.giro = true; guardar(); }
  }
}
let marcas = [];

/* ---------- Resultados ---------- */
const NOTAS = { S: 'Leyenda de la planta 3', A: 'Alto rendimiento y mucha cafeína', B: 'Sales a tu hora, que ya es raro', C: 'Casi hueles la calle', D: 'En periodo de prueba' };
let ultimoPoster = null;
function resultados() {
  const f = g.fin, clave = op.modo, cuenta = !g.ayuda, letra = nota(g);
  const antes = op.tipo === 'diario' ? datos.diario[op.semilla] || 0 : datos.record[clave] || 0, esRecord = cuenta && g.puntos > antes && g.puntos > 0;
  if (esRecord) { if (op.tipo === 'diario') datos.diario = { [op.semilla]: g.puntos }; if (g.puntos > (datos.record[clave] || 0)) datos.record[clave] = g.puntos; guardar(); }
  $('fin-titulo').textContent = f.gana ? '¡Salís a vuestra hora!' : f.causa === 'final' ? 'La puerta sigue cerrada' : f.causa === 'choque' ? 'Encuentro incómodo' : 'Se te ha echado la hora encima';
  $('fin-texto').textContent = f.gana ? 'Han entrado 9 y han salido 9. Recursos Humanos no quiere saber cómo.'
    : f.causa === 'final' ? `Han entrado 9 y han salido ${g.reunidos + 1}. La máquina de fichar tiene preguntas.`
      : f.causa === 'choque' ? `Te has chocado con tu yo de las ${HORAS[f.eco].h}. Nadie sabía quién tenía que apartarse.`
        : `${HORAS[g.vuelta].varios[0].toUpperCase()}${HORAS[g.vuelta].varios.slice(1)} pendientes: ${f.faltan}. Se deja para mañana, como todo.`;
  $('fin-puntos').textContent = num(g.puntos); $('fin-letra').textContent = letra; $('fin-nota').textContent = NOTAS[letra];
  // Con cafés de más no se gana un reto ni se puede lanzar otro.
  const vsReto = op.meta && cuenta ? (g.puntos > op.meta ? `¡Reto superado! Eran ${num(op.meta)}.` : `Para ganar el reto te faltan ${num(op.meta - g.puntos + 10)}.`) : '';
  $('fin-record').textContent = vsReto || (!cuenta ? op.meta ? 'Con cafés de más: no cuenta para el reto.' : 'Con cafés de más: no cuenta para el récord.' : esRecord ? (antes ? `¡Nuevo récord! Antes: ${num(antes)}` : '¡Primera marca!') : `¡Por ${num(antes - g.puntos + 10)} puntos! Tu récord es ${num(antes)}.`);
  // Al seguir con cafés de más, esta partida ya cobró al perder.
  pintarPremios(cuenta ? premiar(datos, g, op, esRecord, hoy()) : null); guardar();
  $('fin-datos').innerHTML = [['Hora', g.fase === 'fin' && g.vuelta === 7 && (f.gana || f.causa === 'final') ? '17:59' : HORAS[g.vuelta].h], ['Por los pelos', g.datos.roces], ['Atravesados', g.datos.atravesados], ['Donuts', `${g.datos.donuts} de 6`], ['Choques', g.datos.choques]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
  $('b-continuar').hidden = f.gana; $('b-continuar').textContent = `Seguir desde las ${f.causa === 'final' ? '17:59' : HORAS[g.vuelta].h}`;
  ultimoPoster = g.ecos.length ? poster(g, f.gana ? '9 entradas, 9 salidas. Todo en orden.' : 'No he llegado a la salida.') : null;
  $('fin-poster').hidden = !ultimoPoster; if (ultimoPoster) $('fin-poster').src = ultimoPoster.toDataURL('image/jpeg', 0.85);
  const incrustado = window.self !== window.top;
  $('b-poster').hidden = !ultimoPoster || incrustado; $('b-enlace').hidden = incrustado || !cuenta; $('b-enlace').textContent = 'Retar a alguien';
  publicable = op.tipo === 'diario' && cuenta && g.puntos > 0 && cinta.length <= MAX_CINTA ? { dia: op.semilla, puntos: g.puntos, cinta } : null;
  $('b-publicar').hidden = !tabla || !publicable; decirRival();
  mostrar('fin');
}

/* ---------- Tickets, misiones y tienda ---------- */
const crear = (etiqueta, texto, clase) => { const e = document.createElement(etiqueta); if (texto !== undefined) e.textContent = texto; if (clase) e.className = clase; return e; };
const tickets = (n) => `${num(n)} ticket${n === 1 ? '' : 's'}`;
function pintarMisiones() {
  const lista = estadoMisiones(datos, hoy());
  $('misiones-lista').replaceChildren(...lista.map((m) => { const li = crear('li', undefined, m.hecha ? 'hecha' : ''); li.append(crear('span', m.texto), crear('b', m.hecha ? 'Hecha' : m.meta > 1 ? `${num(m.va)}/${num(m.meta)}` : `+${PREMIO_MISION}`)); return li; }));
  $('misiones-nota').textContent = lista.every((m) => m.hecha) ? 'Las tres hechas. Mañana, más.' : `+${PREMIO_MISION} tickets cada una y +${PREMIO_TODAS} por las tres.`;
  $('b-tienda').textContent = `Tienda · ${tickets(datos.tickets)}`;
}
function pintarPremios(p) {
  $('fin-tickets').hidden = !p; $('fin-poster').classList.remove('chico'); if (!p) return;
  const dice = ([n, t]) => `+${n} ${t}`, base = p.lineas.filter(([, t]) => !t.includes('misi')).map(dice).join(', ');
  const premios = [...(base ? [base] : []), ...p.lineas.filter(([, t]) => t.includes('misi')).map(dice)];
  $('fin-tickets').replaceChildren(crear('b', `+${tickets(p.total)}`), ...premios.map((t) => crear('span', t)));
  $('fin-poster').classList.toggle('chico', premios.length > 2);
}
// La tabla se vuelve a pedir: alguien puede haberte adelantado mientras jugabas.
function decirRival() {
  $('fin-rival').textContent = ''; if (!publicable) return;
  const { puntos } = publicable, di = () => { $('fin-rival').textContent = rival(tabla, puntos); };
  di(); const esta = g; consultar().then(() => { if (g === esta) { $('b-publicar').hidden = !tabla || !publicable; di(); } });
}
const vestir = () => { for (const t of ['gorro', 'chaleco', 'estela', 'sala']) vestido[t] = datos.puesto[t]; };
function pintarTienda(aviso = '') {
  $('tienda-tickets').textContent = `Tienes ${tickets(datos.tickets)}`; $('tienda-aviso').textContent = aviso;
  for (const a of ARTICULOS) {
    const b = $(`art-${a.id}`), mio = datos.compras.includes(a.id), puesto = datos.puesto[a.tipo] === a.id;
    b.classList.toggle('puesto', puesto); b.classList.toggle('caro', !mio && datos.tickets < a.precio); b.setAttribute('aria-pressed', String(puesto));
    b.querySelector('small').textContent = puesto ? 'Puesto' : mio ? 'Tuyo · ponértelo' : tickets(a.precio);
  }
}
function montarTienda() {
  $('tienda-lista').replaceChildren(...ARTICULOS.map((a) => {
    const b = crear('button'), l = crear('canvas'); b.type = 'button'; b.id = `art-${a.id}`; muestra(l, a); b.append(l, crear('span', a.nombre), crear('small'));
    b.addEventListener('click', () => {
      const r = pulsarArticulo(datos, a.id); vestir(); guardar();
      if (r === 'comprado') son.donut(); else if (r === 'faltan') son.error(); else son.boton();
      pintarTienda(r === 'comprado' ? `${a.nombre}: tuyo y puesto.` : r === 'faltan' ? `Te faltan ${tickets(a.precio - datos.tickets)} para ${a.nombre}.` : r === 'puesto' ? `${a.nombre}: puesto.` : `${a.nombre}: quitado.`);
    });
    return b;
  }));
}
function verTienda(desde) { vuelveA = desde; pintarTienda(); mostrar('tienda'); }

/* ---------- Clasificación del día ---------- */
async function consultar() { const t = await pedir(); if (!t.error) tabla = t; $('b-tabla').hidden = !!t.error; return t; }
function verTabla(desde) {
  vuelveA = desde; pintarTabla(); mostrar('tabla'); decir('');
  if (!publicable || desde !== 'fin') { decir('Un momento…'); consultar().then((t) => { if (pantalla === 'tabla') { pintarTabla(); decir(t.error || ''); } }); }
}
const decir = (t) => { $('tabla-aviso').textContent = t; };
function pintarTabla() {
  const d = tabla?.dia ?? hoy(), fila = (f) => {
    const li = document.createElement('li'); li.classList.toggle('yo', f.yo);
    for (const t of [`${f.puesto}.`, f.apodo, num(f.puntos)]) { const s = document.createElement('span'); s.textContent = t; li.append(s); }
    return li;
  };
  $('tabla-dia').textContent = new Date(Date.UTC(+d.slice(1, 5), +d.slice(5, 7) - 1, +d.slice(7))).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', timeZone: 'UTC' });
  const filas = (tabla?.filas ?? []).map(fila); if (tabla?.mia && tabla.mia.puesto > 10) filas.push(fila(tabla.mia));
  $('tabla-lista').replaceChildren(...filas); $('tabla-vacia').hidden = filas.length > 0;
  const publica = !!publicable && vuelveA === 'fin'; $('tabla-form').hidden = !publica;
  if (publica) { $('b-enviar').textContent = `Publicar ${num(publicable.puntos)}`; $('apodo').value ||= jugador().apodo || ''; }
  $('b-borrar').hidden = !jugador().id;
}
async function publicar() {
  const apodo = $('apodo').value.trim(), envio = publicable; if (!envio) return;
  if (apodo.length < 2) { decir('Escribe un apodo de 2 a 12 letras.'); $('apodo').focus(); return; }
  $('b-enviar').disabled = true; decir('Comprobando tu partida…');
  const t = await pedir('POST', { ...envio, apodo }, recordarApodo(apodo));
  $('b-enviar').disabled = false;
  if (t.error) { decir(t.error); return; }
  tabla = t; if (publicable === envio) publicable = null; $('b-publicar').hidden = true;
  pintarTabla(); decir(t.mia ? `Estás en el puesto ${t.mia.puesto} de ${t.total}.` : 'Publicado.'); son.reune(8);
}
async function borrarMarca() {
  decir('Borrando…'); const t = await pedir('DELETE'); if (t.error) { decir(t.error); return; }
  olvidarJugador(); $('apodo').value = ''; tabla = t; pintarTabla(); decir('Tus marcas ya no están en la clasificación.');
}
const cerrarPanel = () => (vuelveA === 'fin' ? mostrar('fin') : titulo());
async function copiarReto() {
  // El modo va en el enlace: en Horas extra la oficina es otra.
  const clave = `reto-${op.semilla}-${g.puntos}${op.modo === 'extra' ? '-extra' : ''}`, url = `${location.href.split('#')[0]}#${clave}`, texto = `He hecho ${num(g.puntos)} puntos en Déjà Yo. ¿Me superas en la misma oficina? ${url}`;
  try { await navigator.clipboard.writeText(texto); $('b-enlace').textContent = 'Enlace copiado'; }
  catch { location.hash = clave; $('b-enlace').textContent = 'Copia la dirección de arriba'; }
}
function guardarPoster() {
  ultimoPoster?.toBlob((b) => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'mi-lunes.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); });
}

/* ---------- Controles ---------- */
const teclas = new Set(); let pideEsprint = 0, dedo = null, botonMando = false;
const MAPA = { ArrowLeft: 'i', KeyA: 'i', ArrowRight: 'd', KeyD: 'd', ArrowUp: 'a', KeyW: 'a', ArrowDown: 'b', KeyS: 'b' };
addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.target instanceof HTMLInputElement && e.code !== 'Escape') return;
  if (e.code === 'KeyM') { if (!e.repeat) mudo(); return; }
  if (e.code === 'KeyR' && !e.repeat && ['juego', 'pausa', 'fin'].includes(pantalla)) { pausar(false); otraVez(); return; }
  if ((e.code === 'Escape' || e.code === 'KeyP') && !e.repeat) { if (pantalla === 'tabla' || pantalla === 'tienda') cerrarPanel(); else if (pantalla === 'fin') titulo(); else pausa(pantalla === 'juego'); return; }
  if (pantalla !== 'juego') return;
  tactil = false;
  if (MAPA[e.code]) { teclas.add(e.code); e.preventDefault(); }
  if (e.code === 'Space' || e.code.startsWith('Shift')) { e.preventDefault(); if (!e.repeat) pideEsprint = 0.12; }
});
addEventListener('keyup', (e) => teclas.delete(e.code));
addEventListener('blur', () => { teclas.clear(); pausa(true); });
document.addEventListener('visibilitychange', () => document.hidden && pausa(true));
lienzo.addEventListener('pointerdown', (e) => {
  if (pantalla !== 'juego' || (e.pointerType === 'mouse')) return;
  e.preventDefault(); tactil = true;
  if (dedo) pideEsprint = 0.12; else dedo = { id: e.pointerId, x0: e.clientX, y0: e.clientY, x: 0, y: 0 };
});
addEventListener('pointermove', (e) => {
  if (dedo?.id !== e.pointerId) return;
  const r = 46, dx = e.clientX - dedo.x0, dy = e.clientY - dedo.y0, m = Math.hypot(dx, dy);
  if (m > r) { dedo.x0 = e.clientX - dx / m * r; dedo.y0 = e.clientY - dy / m * r; }
  dedo.x = m < 8 ? 0 : dx / Math.max(m, r * 0.6); dedo.y = m < 8 ? 0 : dy / Math.max(m, r * 0.6);
});
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, (e) => { if (dedo?.id === e.pointerId) dedo = null; });

function entrada() {
  let x = 0, y = 0;
  for (const t of teclas) { const d = MAPA[t]; if (d === 'i') x = Math.max(-1, x - 1); if (d === 'd') x = Math.min(1, x + 1); if (d === 'a') y = Math.max(-1, y - 1); if (d === 'b') y = Math.min(1, y + 1); }
  if (dedo) ({ x, y } = dedo);
  const m = navigator.getGamepads?.()[0];
  if (m) {
    if (Math.hypot(m.axes[0], m.axes[1]) > 0.25) [x, y] = m.axes;
    for (const [b, dx, dy] of [[14, -1, 0], [15, 1, 0], [12, 0, -1], [13, 0, 1]]) if (m.buttons[b]?.pressed) { x = x || dx; y = y || dy; }
    const a = m.buttons[0]?.pressed; if (a && !botonMando) pideEsprint = 0.12; botonMando = a;
  }
  return { x, y };
}

/* ---------- Bucle ---------- */
function ajustar() {
  const r = marco.getBoundingClientRect(); esc = Math.min(2.5, Math.max(0.5, r.width / W * (devicePixelRatio || 1)));
  esc = Math.round(esc * 20) / 20; lienzo.width = W * esc; lienzo.height = H * esc;
}
// La clasificación y la tienda abiertas desde la portada dejan la portada de fondo.
const enPortada = () => pantalla === 'titulo' || (['tabla', 'tienda'].includes(pantalla) && vuelveA === 'titulo');
function fotograma(ms) {
  requestAnimationFrame(fotograma);
  const dt = Math.min(0.1, (ms - ultimo) / 1000 || 0); ultimo = ms;
  if (pantalla === 'pausa') return;
  reloj += dt; resto += dt; pideEsprint = Math.max(0, pideEsprint - dt);
  const inp = entrada();
  while (resto >= DT) {
    resto -= DT;
    if (enPortada()) { g.paso++; continue; }
    const listo = pideEsprint > 0;
    const paso = afinar({ ...inp, esprint: listo, salta: listo && datos.giro });
    if (reanuda) g.antes = true;
    if (g.fase !== 'fin' && op.tipo === 'diario' && !g.ayuda) grabar(cinta, paso, reanuda);
    reanuda = false; avanzar(g, paso);
    if (listo && (g.jug.esprint > 0 || g.fase === 'giro' || g.fase === 'esperaFinal')) pideEsprint = g.jug.esprint > 0 ? 0 : pideEsprint;
    for (const s of g.sucesos.splice(0)) reaccionar(s);
  }
  avanzarFx(dt);
  if (g.fase === 'giro' && marcas.length && g.tFase >= marcas[0]) { marcas.shift() === 1.5 ? son.error() : (son.revela(), confeti(640, 300, 90, COLORES, 700), fx.destello = 1); }
  if (pantalla === 'juego' && (g.fase === 'juego' || g.fase === 'final')) {
    const q = Math.ceil(g.limite - g.t); if (q !== ultPrisa && q <= 3 && q > 0) son.prisa(); ultPrisa = q;
  }
  sigCharla -= dt;
  if (sigCharla <= 0) { sigCharla = 3 + Math.random() * 2; const l = g.ecos.filter((e) => !e.reunido); if (l.length && !fx.bocadillo) fx.bocadillo = { v: l[Math.floor(Math.random() * l.length)].vuelta, texto: CHARLA[Math.floor(Math.random() * CHARLA.length)], t: 0 }; }
  if (g.fase === 'fin' && pantalla === 'juego') { tFin += dt; if (g.fin.gana && Math.random() < dt * 9) confeti(200 + Math.random() * 880, 200, 22, COLORES, 300); if (tFin > (g.fin.gana ? 2.6 : 0.35)) resultados(); }
  pintar(c, g, { esc, reloj, tactil, demo: enPortada() });
}

/* ---------- Arranque ---------- */
const clic = (id, f) => $(id).addEventListener('click', () => { encender(); son.boton(); f(); });
clic('b-jugar', () => jugarLibre()); clic('b-extra', () => jugarLibre('extra'));
clic('b-diario', () => empezar({ tipo: 'diario', modo: 'normal', semilla: hoy() }));
clic('b-reto', () => empezar({ tipo: 'reto', modo: reto.modo, semilla: reto.semilla, meta: reto.meta }));
clic('b-otra', otraVez); clic('b-menu', titulo); clic('b-enlace', copiarReto); clic('b-poster', guardarPoster);
clic('b-continuar', () => { continuar(g); reanuda = true; tFin = 0; limpiarFx(); mostrar('juego'); musicar(); });
clic('b-tabla', () => verTabla('titulo')); clic('b-publicar', () => verTabla('fin')); clic('b-cerrar', cerrarPanel); clic('b-tienda', () => verTienda('titulo')); clic('b-tienda-fin', () => verTienda('fin')); clic('b-tienda-cerrar', cerrarPanel); clic('b-borrar', borrarMarca);
$('tabla-form').addEventListener('submit', (e) => { e.preventDefault(); publicar(); });
clic('b-seguir', () => pausa(false)); clic('b-reiniciar', () => { pausar(false); otraVez(); }); clic('b-salir', () => { pausar(false); titulo(); });
$('b-pausa').addEventListener('click', () => pausa(true));
for (const b of document.querySelectorAll('.b-sonido')) b.addEventListener('click', () => { encender(); mudo(); });
addEventListener('hashchange', () => pantalla === 'titulo' && titulo());
// El navegador solo deja sonar tras un gesto: la portada arranca el hilo musical con el primero.
for (const t of ['pointerdown', 'keydown']) addEventListener(t, () => encender(), { once: true });
new ResizeObserver(ajustar).observe(marco);
$('aviso').textContent = MARCA.aviso;
if (MARCA.logo) { const i = $('logo'); i.src = MARCA.logo; i.alt = MARCA.nombre; i.hidden = false; $('marca').hidden = true; } else $('marca').textContent = MARCA.nombre;
mudo(datos.mudo); ajustar(); vestir(); montarTienda(); titulo();
Promise.allSettled([document.fonts.load("40px 'Bagel'"), document.fonts.load("800 20px 'Figtree'")]).then(() => requestAnimationFrame(fotograma));
