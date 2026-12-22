// Servidor mínimo para jugar en local: node tools/servidor.js
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, posix } from 'node:path';
import { fileURLToPath } from 'node:url';
const raiz = fileURLToPath(new URL('../public/', import.meta.url));
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.png': 'image/png', '.txt': 'text/plain' };
const puerto = process.env.PORT || 5173;
createServer(async (req, res) => {
  try {
    const ruta = posix.normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname).replaceAll('\\', '/')); // posix: en Windows, normalize cambiaría / por \
    const fichero = join(raiz, ruta.endsWith('/') ? `${ruta}index.html` : ruta);
    const cuerpo = await readFile(fichero);
    res.writeHead(200, { 'content-type': TIPOS[extname(fichero)] ?? 'application/octet-stream' }).end(cuerpo);
  } catch { res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' }).end('No está. Será cosa de otro departamento.'); }
}).listen(puerto, '127.0.0.1', () => console.log(`Déjà Yo en http://localhost:${puerto}`));
