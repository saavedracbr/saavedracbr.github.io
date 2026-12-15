import { Composition } from 'remotion';
import { FPS } from './estilo';
import { DURACION, Huellero } from './Huellero';
import { DURACION_PRONTUARIO, Prontuario } from './Prontuario';

export function Raiz() {
  return (
    <>
      <Composition id="Huellero" component={Huellero} durationInFrames={DURACION} fps={FPS} width={1080} height={1350} />
      <Composition
        id="Prontuario"
        component={Prontuario}
        durationInFrames={DURACION_PRONTUARIO}
        fps={FPS}
        width={1080}
        height={1350}
      />
    </>
  );
}
