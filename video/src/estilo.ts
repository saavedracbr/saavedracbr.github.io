/**
 * Colores y tipos de las láminas de LinkedIn (`src/components/marca/Carrusel.astro`),
 * con las mismas fuentes del sitio (`astro.config.mjs`): IBM Plex Sans y Mono.
 */
import { loadFont as cargarSans } from '@remotion/google-fonts/IBMPlexSans';
import { loadFont as cargarMono } from '@remotion/google-fonts/IBMPlexMono';

export const sans = cargarSans('normal', { weights: ['400', '500', '600'], subsets: ['latin'] }).fontFamily;
export const mono = cargarMono('normal', { weights: ['500'], subsets: ['latin'] }).fontFamily;

export const color = {
  fondo: '#f6f7f9',
  texto: '#151a21',
  suave: '#4a5563',
  acento: '#145c8c',
  acentoClaro: '#3f8fc4',
  borde: '#d5dbe3',
  chip: '#e3edf5',
  tarjeta: '#ffffff',
  perdida: '#b42318',
  perdidaFondo: '#fdecea',
  bien: '#1a7f4b',
  bienFondo: '#e6f4ec',
  apagado: '#11161d',
};

export const FPS = 30;
