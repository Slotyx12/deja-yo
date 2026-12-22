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

La oficina tiene muebles, distintos según la partida, y desde las 11:00 cada hora trae una sorpresa: suelo mojado, corriente, prisas para comer, siesta, apagón y el jefe de paseo. Si sigues una partida perdida con cafés de más, no cuenta para récords ni para retos.

## Publicar en Vercel

Importa el repositorio en <https://vercel.com/new> y pulsa *Deploy*. `vercel.json` ya indica que se sirve la carpeta `public/`, sin compilación.

## Código

- `public/src/sim.js`: reglas, sin gráficos ni sonido. Los ajustes de dificultad están arriba del todo.
- `public/src/dibujo.js`: sala, personajes y efectos en canvas.
- `public/src/audio.js`: música y efectos generados con Web Audio.
- `public/src/main.js`: controles, pantallas, récords y retos.
- `public/src/marca.js`: nombre y logotipo de la empresa.
- `npm test` prueba las reglas; `node tools/equilibrio.js` mide la dificultad con jugadores automáticos; `npm run offline` regenera la versión de un solo archivo.

Los récords se guardan solo en el navegador de cada persona. No hay servidor, cuentas ni analítica.

Tipografías: Bagel Fat One y Figtree, con licencia SIL Open Font (en `public/fuentes/`).
