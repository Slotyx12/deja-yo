// Junta todo en un solo HTML que se abre con doble clic, sin servidor ni conexión.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
const P = new URL('../public/', import.meta.url), lee = (f) => readFile(new URL(f, P), 'utf8');
let html = await lee('index.html'), css = await lee('estilo.css');
for (const f of ['bagel', 'figtree-500', 'figtree-800']) css = css.replace(`fuentes/${f}.woff2`, `data:font/woff2;base64,${(await readFile(new URL(`fuentes/${f}.woff2`, P))).toString('base64')}`);
const modulos = [], exporta = {};
for (const m of ['sim', 'cinta', 'progreso', 'tabla', 'marca', 'dibujo', 'audio', 'main']) {
  const js = await lee(`src/${m}.js`), nombres = [...js.matchAll(/^export (?:async )?(?:const|let|function) (\w+)/gm)].map((x) => x[1]);
  exporta[m] = nombres;
  for (const [, lista, de] of js.matchAll(/^import \{(.+?)\} from '\.\/(\w+)\.js';$/gm)) for (const n of lista.split(',').map((x) => x.trim())) if (!exporta[de]?.includes(n)) throw new Error(`${m}.js pide ${n}, que ${de}.js no exporta en su propia línea`);
  const cuerpo = js.replace(/^import \{(.+?)\} from '\.\/(\w+)\.js';$/gm, 'const {$1} = $2;').replace(/^export /gm, '');
  modulos.push(`const ${m} = (() => {\n${cuerpo}\nreturn { ${nombres.join(', ')} };\n})();`);
}
html = html.replace('<link rel="stylesheet" href="estilo.css">', () => `<style>${css}</style>`)
  .replace('<script type="module" src="src/main.js"></script>', () => `<script>\n${modulos.join('\n')}\n</script>`);
await mkdir(new URL('../offline/', import.meta.url), { recursive: true });
await writeFile(new URL('../offline/deja-yo.html', import.meta.url), html);
console.log('offline/deja-yo.html', (html.length / 1024).toFixed(0), 'KB');
