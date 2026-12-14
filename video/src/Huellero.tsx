/**
 * Video del post del huellero (mar. 15 dic. 2026): 1080×1350 (4:5), unos 40 s,
 * sin audio y con todo el texto en pantalla, porque LinkedIn lo reproduce en silencio.
 *
 * `npm run studio` lo abre para recorrerlo; `npm run render` lo saca a
 * `docs/marca/video-huellero.mp4` y `npm run portada`, la miniatura, a
 * `docs/marca/video-huellero-portada.png` (docs/ no va a git).
 */
import { Series } from 'remotion';
import { Marco } from './comunes';
import { Cierre, ConRespaldo, Contexto, Gancho, Marcas, SinRespaldo } from './escenas';

/** Cuadros de cada escena, a 30 por segundo. */
const DURACIONES = {
  gancho: 120,
  contexto: 180,
  marcas: 210,
  sinRespaldo: 240,
  conRespaldo: 250,
  cierre: 200,
};

export const DURACION = Object.values(DURACIONES).reduce((a, b) => a + b, 0);

export function Huellero() {
  const d = DURACIONES;
  return (
    <Marco>
      <Series>
        <Series.Sequence durationInFrames={d.gancho}>
          <Gancho duracion={d.gancho} />
        </Series.Sequence>
        <Series.Sequence durationInFrames={d.contexto}>
          <Contexto duracion={d.contexto} />
        </Series.Sequence>
        <Series.Sequence durationInFrames={d.marcas}>
          <Marcas duracion={d.marcas} />
        </Series.Sequence>
        <Series.Sequence durationInFrames={d.sinRespaldo}>
          <SinRespaldo duracion={d.sinRespaldo} />
        </Series.Sequence>
        <Series.Sequence durationInFrames={d.conRespaldo}>
          <ConRespaldo duracion={d.conRespaldo} />
        </Series.Sequence>
        <Series.Sequence durationInFrames={d.cierre}>
          <Cierre duracion={d.cierre} />
        </Series.Sequence>
      </Series>
    </Marco>
  );
}
