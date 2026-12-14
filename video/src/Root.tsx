import { Composition } from 'remotion';
import { FPS } from './estilo';
import { DURACION, Huellero } from './Huellero';

export function Raiz() {
  return (
    <Composition id="Huellero" component={Huellero} durationInFrames={DURACION} fps={FPS} width={1080} height={1350} />
  );
}
