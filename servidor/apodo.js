// Apodos: cortos, legibles y sin los insultos más evidentes. No pretende ser infalible.
const ENTEROS = ['puta', 'putas', 'puto', 'putos', 'polla', 'pollas', 'zorra', 'zorras', 'marica', 'sudaca', 'moromierda', 'panchito', 'verga', 'pene', 'tonto', 'tonta', 'idiota', 'imbecil', 'cunt', 'dick', 'fag', 'slut', 'whore', 'puton'];
const DENTRO = ['gilipoll', 'cabron', 'hijoput', 'hijodeput', 'hijadeput', 'fillput', 'filldeput', 'maricon', 'subnormal', 'retrasad', 'mierda', 'merda', 'follar', 'negrata', 'nazi', 'hitler', 'fuck', 'nigger', 'nigga', 'bitch'];
const llano = (s) => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
const LEET = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't' };

export const claveApodo = (s) => llano(s).replace(/[^\p{L}\p{N}]/gu, '');
export function revisarApodo(crudo) {
  const apodo = typeof crudo === 'string' ? crudo.normalize('NFC').trim().replace(/ +/g, ' ') : '';
  if (!/^[A-Za-zÀ-ÖØ-öø-ÿ0-9 ._·-]{2,12}$/.test(apodo) || claveApodo(apodo).length < 2) return { error: 'El apodo debe tener entre 2 y 12 letras o números.' };
  const texto = llano(apodo).replace(/[013457]/g, (n) => LEET[n]), junto = texto.replace(/[^a-z]/g, '');
  const malo = /coñ/i.test(apodo) || DENTRO.some((p) => junto.includes(p)) || ENTEROS.some((p) => junto === p || texto.split(/[^a-z]+/).includes(p));
  return malo ? { error: 'Ese apodo no. Prueba con otro.' } : { apodo };
}
