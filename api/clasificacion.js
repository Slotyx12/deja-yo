// Función de Vercel. Sin base de datos conectada responde 503 y el juego oculta la clasificación.
import { crearServicio } from '../servidor/clasificacion.js';
import { redisDeEntorno } from '../servidor/redis.js';

const servir = crearServicio(redisDeEntorno());
export const GET = servir, POST = servir, DELETE = servir;
