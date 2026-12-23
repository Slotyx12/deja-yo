# Déjà Yo

Un arcade de oficina en el que tu peor compañero eres tú hace una hora. Partidas de unos dos minutos, en el navegador.

## Jugar

- **Sin instalar nada:** abre `offline/deja-yo.html` con doble clic. Funciona sin conexión.
- **En local, desde el código:** `npm start` y abre <http://localhost:5173>. Hace falta Node 20 o superior; no hay dependencias.

| Acción | Teclado | Mando | Táctil |
| --- | --- | --- | --- |
| Moverse | WASD o flechas | Palanca o cruceta | Arrastrar un dedo |
| Esprintar y atravesar | Espacio o Mayús | Botón inferior | Tocar con otro dedo |
| Pausa, reiniciar, silenciar | Esc, R, M | | Botón de pausa |

Recoge todo lo de cada hora antes de que se agote el tiempo. Tus recorridos anteriores se repiten: no te toques. El reloj no corre hasta que te mueves.

La oficina tiene muebles, distintos según la partida, y desde las 11:00 cada hora trae una sorpresa: suelo mojado, corriente, prisas para comer, siesta, apagón y el jefe de paseo.

Los muebles también cuentan. Con un rayo amarillo se tocan y valen una vez por hora: la barra de café (9:00) recarga el esprint, el carro de limpieza (11:00) seca las suelas, las fotocopiadoras (12:00) dan puntos, las mesas de comedor (13:00) te hacen correr más y los servidores (15:00) devuelven la luz un momento. Con un cerco basta estar cerca: las mesas de reunión (10:00) y los sofás (14:00) te frenan, y las mesas grandes de las 16:00 te esconden del jefe.

Desde las 12:00 hay además un objeto especial por hora: auriculares (tus otros yoes se paran 2 segundos), reloj (3 segundos más) o paraguas (aguanta un choque). Lo que no uses se pierde al acabar la hora.

Si sigues una partida perdida con cafés de más, no cuenta para récords ni para retos.

## Publicar en Vercel

Importa el repositorio en <https://vercel.com/new> y pulsa *Deploy*. `vercel.json` ya indica que se sirve la carpeta `public/`, sin compilación.

## Código

- `public/src/sim.js`: reglas, sin gráficos ni sonido. Los ajustes de dificultad están arriba del todo.
- `public/src/dibujo.js`: sala, personajes y efectos en canvas.
- `public/src/audio.js`: música y efectos generados con Web Audio.
- `public/src/main.js`: controles, pantallas, récords y retos.
- `public/src/progreso.js`: tickets, misiones del día y tienda. Solo estética; no afecta a las reglas.
- `public/src/marca.js`: nombre y logotipo de la empresa.
- `npm test` prueba las reglas; `node tools/equilibrio.js` mide la dificultad con jugadores automáticos; `npm run offline` regenera la versión de un solo archivo.

Los récords se guardan solo en el navegador de cada persona. No hay cuentas ni analítica.

## Clasificación del «Lunes del día»

Publicar la marca es voluntario. El navegador envía los movimientos y el servidor repite la partida con las mismas reglas para contar los puntos. Se guardan el apodo, los puntos y un código al azar del navegador, y se borran a los 7 días.

- `api/clasificacion.js` es la función de Vercel; la lógica está en `servidor/` y la cinta de movimientos en `public/src/cinta.js`.
- **Conectar la base de datos:** en el proyecto de Vercel, *Storage*, crea una base de datos Upstash Redis y conéctala. Se leen `KV_REST_API_URL` y `KV_REST_API_TOKEN` (o `UPSTASH_REDIS_REST_URL` y `UPSTASH_REDIS_REST_TOKEN`). Después hay que volver a desplegar. Sin base de datos, el juego oculta la clasificación.
- **Quitar un apodo:** en el explorador de datos de Upstash, abre `dy:dAAAAMMDD:n` y borra su línea. Esa marca deja de verse.
- En local, `npm start` usa una clasificación en memoria que se vacía al parar.

Tipografías: Bagel Fat One y Figtree, con licencia SIL Open Font (en `public/fuentes/`).
