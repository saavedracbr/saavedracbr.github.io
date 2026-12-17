// @ts-check
import { defineConfig, fontProviders } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

// Dónde se publica: saavedracbr.com, en la raíz. El repositorio es el sitio de
// usuario de GitHub Pages; el dominio propio se configura en los ajustes de
// Pages del repo (no hace falta un archivo CNAME, porque el deploy va por
// Actions). En el DNS, el apex apunta con registros A a las IP de GitHub Pages
// (185.199.108–111.153) y `www` es un CNAME a `saavedracbr.github.io`; tanto
// `www` como `saavedracbr.github.io` redirigen con 301 a https://saavedracbr.com.
// PUBLIC_SITE y PUBLIC_BASE permiten construir para otra URL sin tocar esto.
const SITE = process.env.PUBLIC_SITE ?? 'https://saavedracbr.com';
const BASE = process.env.PUBLIC_BASE ?? '/';

export default defineConfig({
  site: SITE,
  base: BASE,
  trailingSlash: 'ignore',
  // URLs viejas que siguen enlazadas desde LinkedIn y Symplicity.
  redirects: {
    '/casos/decisiones-con-datos': '/casos/juego-de-negocios',
  },
  // Fuentes autoalojadas: el CV en PDF y la web usan las mismas, sin pedir nada
  // a Google en runtime.
  fonts: [
    {
      provider: fontProviders.google(),
      name: 'IBM Plex Sans',
      cssVariable: '--font-body',
      weights: [400, 500, 600, 700],
      styles: ['normal', 'italic'],
      subsets: ['latin'],
      fallbacks: ['ui-sans-serif', 'system-ui', 'Segoe UI', 'sans-serif'],
    },
    {
      provider: fontProviders.google(),
      name: 'IBM Plex Mono',
      cssVariable: '--font-mono',
      weights: [500],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['ui-monospace', 'Consolas', 'monospace'],
    },
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
