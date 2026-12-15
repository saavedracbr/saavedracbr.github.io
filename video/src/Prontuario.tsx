/**
 * Video del post de Prontuario (mar. 12 ene. 2027): 1080×1350 (4:5), unos 37 s, sin
 * audio y con todo el texto en pantalla. Cuenta la demo de saavedracbr.com/demos/prontuario
 * con sus mismos datos ficticios (`src/data/demos/prontuario.ts`): la placa DEMO-02 para
 * las fuentes y las alertas, y la DEMO-03 para el reporte parcial. No nombra al estudio
 * ni a los proveedores de API, y no muestra el MVP real.
 *
 * `npm run render:prontuario` lo saca a `docs/marca/video-prontuario.mp4` y
 * `npm run portada:prontuario`, la miniatura (docs/ no va a git).
 */
import { useEffect, useState, type CSSProperties } from 'react';
import { Series, continueRender, delayRender, interpolate, spring, useCurrentFrame } from 'remotion';
import { DNI_DEMO, FUENTES, PLACAS, type Estado, type Resultado } from '../../src/data/demos/prontuario.ts';
import { Escena, Marco, mezclar, texto, titulo, useEntrada } from './comunes';
import { FPS, color, mono } from './estilo';

/** Una fecha fija, para que el video salga igual cada vez que se renderiza. */
const HOY = new Date(2027, 0, 12);
const [, CON_ALERTAS, CAIDAS] = PLACAS;

/** Lo que muestra cada fuente al terminar, con la consulta asistida ya hecha. */
function resultados(placa: (typeof PLACAS)[number]): Record<string, Resultado & { asistida?: boolean }> {
  const asistidas = Object.fromEntries(Object.entries(placa.asistidas(HOY)).map(([k, v]) => [k, { ...v, asistida: true }]));
  return { ...placa.automaticas(HOY), ...placa.conductor(HOY), ...asistidas };
}
const FINAL = resultados(CON_ALERTAS);
const ALERTAS = Object.values(FINAL)
  .flatMap((r) => r.alertas ?? [])
  .sort((a, b) => (a.nivel === b.nivel ? 0 : a.nivel === 'alta' ? -1 : 1));
const NO_RESPONDEN = FUENTES.filter((f) => CAIDAS.automaticas(HOY)[f.id]?.estado === 'no_disponible');
if (ALERTAS.length < 5 || NO_RESPONDEN.length !== 2) {
  throw new Error('Prontuario: los datos de la demo ya no dan las alertas de DEMO-02 o las 2 fuentes caídas de DEMO-03.');
}

const DURACIONES = { gancho: 120, consulta: 150, fuentes: 270, alertas: 210, parcial: 180, cierre: 180 };
export const DURACION_PRONTUARIO = Object.values(DURACIONES).reduce((a, b) => a + b, 0);

function useAvance(inicio: number) {
  const frame = useCurrentFrame();
  return spring({ frame: frame - inicio, fps: FPS, config: { damping: 200 } });
}

const naranja = '#9a3412';
const naranjaFondo = '#fff7ed';
const CHIP: Record<Estado | 'consultando' | 'asistida', { texto: string; fg: string; bg: string; borde?: string }> = {
  consultando: { texto: 'Consultando…', fg: color.suave, bg: color.tarjeta, borde: color.borde },
  ok: { texto: 'Con datos', fg: color.acento, bg: color.chip },
  sin_datos: { texto: 'Sin registros', fg: color.suave, bg: color.tarjeta, borde: color.borde },
  no_disponible: { texto: 'No disponible', fg: color.perdida, bg: color.perdidaFondo },
  pendiente: { texto: 'Consulta asistida', fg: naranja, bg: naranjaFondo },
  no_aplica: { texto: 'No aplica', fg: color.suave, bg: color.tarjeta, borde: color.borde },
  asistida: { texto: 'Asistida ✓', fg: naranja, bg: naranjaFondo },
};

function Chip({ estado }: { estado: keyof typeof CHIP }) {
  const c = CHIP[estado];
  return (
    <span
      style={{
        justifySelf: 'end',
        padding: '6px 16px',
        borderRadius: 999,
        fontSize: 22,
        fontWeight: 600,
        color: c.fg,
        background: c.bg,
        boxShadow: c.borde ? `inset 0 0 0 2px ${c.borde}` : undefined,
        whiteSpace: 'nowrap',
      }}
    >
      {c.texto}
    </span>
  );
}

function FilaFuente({
  i,
  estado,
  compacta = false,
  style,
}: {
  i: number;
  estado: keyof typeof CHIP;
  compacta?: boolean;
  style?: CSSProperties;
}) {
  const f = FUENTES[i];
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: '1fr auto',
        alignItems: 'center',
        gap: 16,
        padding: compacta ? '7px 20px' : '10px 22px',
        borderRadius: 14,
        background: color.tarjeta,
        border: `2px solid ${estado === 'no_disponible' ? '#f1b5ae' : color.borde}`,
        ...style,
      }}
    >
      <span style={{ display: 'grid' }}>
        <span style={{ fontSize: compacta ? 24 : 26, fontWeight: 600 }}>{f.titulo}</span>
        <span style={{ fontSize: compacta ? 18 : 20, color: color.suave }}>
          {f.entidad} · {f.via === 'api' ? 'API' : 'consulta asistida'}
        </span>
      </span>
      <Chip estado={estado} />
    </div>
  );
}

/** 1. La promesa, desde el cuadro 0 (sirve de portada). */
function Gancho({ duracion }: { duracion: number }) {
  const sub = useEntrada(16);
  return (
    <Escena duracion={duracion} primera>
      <p style={{ margin: 0, fontFamily: mono, fontSize: 30, color: color.acento }}>Prontuario · MVP</p>
      <h1 style={{ ...titulo, marginTop: 24, fontSize: 92, lineHeight: 1.04, letterSpacing: '-0.02em' }}>
        Una placa, 10 fuentes públicas, 1 reporte.
      </h1>
      <p style={{ ...texto, marginTop: 40, fontSize: 40, ...sub }}>Un MVP que hice para un estudio de abogados.</p>
    </Escena>
  );
}

/** 2. La consulta: la placa se escribe, la finalidad es obligatoria y se pulsa Consultar. */
function Consulta({ duracion }: { duracion: number }) {
  const frame = useCurrentFrame();
  const a = useEntrada(0);
  const placa = CON_ALERTAS.placa.slice(0, Math.max(0, Math.min(CON_ALERTAS.placa.length, Math.floor((frame - 14) / 4))));
  const finalidad = useEntrada(50);
  const pulsa = frame > 100 && frame < 112;
  const nota = useEntrada(112);
  const campo: CSSProperties = {
    display: 'grid',
    gap: 8,
    padding: '18px 26px',
    borderRadius: 16,
    background: color.tarjeta,
    border: `2px solid ${color.borde}`,
  };
  const etq: CSSProperties = { fontSize: 22, fontWeight: 500, color: color.suave };
  return (
    <Escena duracion={duracion}>
      <h2 style={{ ...titulo, ...a }}>Se escribe la placa y la finalidad</h2>
      <div style={{ marginTop: 40, display: 'grid', gap: 18 }}>
        <div style={campo}>
          <span style={etq}>Placa</span>
          <span style={{ fontFamily: mono, fontSize: 52, fontWeight: 500, minHeight: 64 }}>
            {placa}
            <span style={{ opacity: frame % 30 < 15 ? 1 : 0, color: color.acento }}>|</span>
          </span>
        </div>
        <div style={{ ...campo, ...finalidad }}>
          <span style={etq}>Finalidad (obligatoria)</span>
          <span style={{ fontSize: 34, fontWeight: 600 }}>Litigio o defensa</span>
        </div>
        <div style={{ ...campo, ...finalidad }}>
          <span style={etq}>Conductor (opcional)</span>
          <span style={{ fontSize: 34, fontWeight: 600 }}>DNI {DNI_DEMO}</span>
        </div>
        <span
          style={{
            justifySelf: 'start',
            marginTop: 8,
            padding: '16px 34px',
            borderRadius: 16,
            background: color.acento,
            color: '#fff',
            fontSize: 32,
            fontWeight: 600,
            transform: pulsa ? 'scale(0.96)' : 'scale(1)',
            ...finalidad,
          }}
        >
          Consultar las 10 fuentes
        </span>
      </div>
      <p style={{ ...texto, marginTop: 30, fontSize: 30, ...nota }}>
        La finalidad queda registrada con el usuario y la fecha (Ley 29733).
      </p>
    </Escena>
  );
}

/** 3. Las 10 fuentes a la vez: las API responden solas; las que tienen captcha, por consulta asistida. */
function Fuentes({ duracion }: { duracion: number }) {
  const frame = useCurrentFrame();
  const a = useEntrada(0);
  const nota = useEntrada(200);
  // Cuadro en que responde cada fuente; las asistidas quedan pendientes y se completan después.
  const responde = [30, 70, 46, 24, 86, 26, 28, 30, 56, 100];
  const asistida: Record<string, number> = { soat_sbs: 140, sat: 155, sutran: 170, atu: 185 };
  return (
    <Escena duracion={duracion}>
      <h2 style={{ ...titulo, fontSize: 52, ...a }}>Las 10 fuentes, a la vez</h2>
      <div style={{ marginTop: 22, display: 'grid', gap: 7 }}>
        {FUENTES.map((f, i) => {
          let estado: keyof typeof CHIP = 'consultando';
          if (frame >= responde[i]) estado = f.via === 'asistida' ? 'pendiente' : FINAL[f.id].estado;
          if (f.via === 'asistida' && frame >= asistida[f.id]) estado = 'asistida';
          return <FilaFuente key={f.id} i={i} estado={estado} compacta />;
        })}
      </div>
      <p style={{ ...texto, marginTop: 18, fontSize: 27, ...nota }}>
        Donde hay captcha, no se evade: la persona consulta el portal oficial y trae el resultado.
      </p>
    </Escena>
  );
}

/** 4. Las alertas, primero lo grave. */
function Alertas({ duracion }: { duracion: number }) {
  const a = useEntrada(0);
  const b = useEntrada(8);
  return (
    <Escena duracion={duracion}>
      <h2 style={{ ...titulo, ...a }}>Lo que requiere atención, arriba</h2>
      <p style={{ ...texto, marginTop: 16, ...b }}>Placa {CON_ALERTAS.placa}: {ALERTAS.length} alertas, con reglas fijas.</p>
      <div style={{ marginTop: 34, display: 'grid', gap: 12 }}>
        {ALERTAS.map((al, i) => (
          <AlertaFila key={al.texto} texto={al.texto} alta={al.nivel === 'alta'} retraso={24 + i * 12} />
        ))}
      </div>
    </Escena>
  );
}

function AlertaFila({ texto: t, alta, retraso }: { texto: string; alta: boolean; retraso: number }) {
  const e = useEntrada(retraso);
  const fg = alta ? color.perdida : naranja;
  return (
    <div
      style={{
        padding: '14px 24px',
        borderRadius: 12,
        borderLeft: `8px solid ${fg}`,
        background: alta ? color.perdidaFondo : naranjaFondo,
        color: fg,
        fontSize: 30,
        fontWeight: 600,
        ...e,
      }}
    >
      {t}
    </div>
  );
}

/** 5. Dos fuentes no responden (DEMO-03): el reporte sale igual, marcado como parcial. */
function Parcial({ duracion }: { duracion: number }) {
  const frame = useCurrentFrame();
  const a = useEntrada(0);
  const caen = useAvance(50);
  const nota = useEntrada(96);
  return (
    <Escena duracion={duracion}>
      <h2 style={{ ...titulo, ...a }}>Si una fuente se cae, el reporte no espera</h2>
      <div style={{ marginTop: 36, display: 'grid', gap: 12 }}>
        {NO_RESPONDEN.map((f) => (
          <FilaFuente
            key={f.id}
            i={FUENTES.indexOf(f)}
            estado={frame < 50 ? 'consultando' : 'no_disponible'}
            style={{ background: mezclar(color.tarjeta, color.perdidaFondo, caen) }}
          />
        ))}
      </div>
      <div
        style={{
          marginTop: 30,
          padding: '20px 26px',
          borderLeft: `8px solid ${color.perdida}`,
          borderRadius: 12,
          background: color.tarjeta,
          fontSize: 30,
          fontWeight: 600,
          color: color.perdida,
          ...nota,
        }}
      >
        Reporte parcial: sale con las fuentes que respondieron, y dice cuáles faltan.
      </div>
      <p style={{ ...texto, marginTop: 26, ...nota }}>Placa {CAIDAS.placa}, la de las fuentes caídas en la demo.</p>
    </Escena>
  );
}

/** El SHA-256 del reporte de DEMO-02, calculado al renderizar con la misma API que usa la demo. */
function useHuella(contenido: string) {
  const [sha, setSha] = useState('');
  const [espera] = useState(() => delayRender('SHA-256 del reporte'));
  useEffect(() => {
    crypto.subtle.digest('SHA-256', new TextEncoder().encode(contenido)).then((d) => {
      setSha([...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, '0')).join(''));
      continueRender(espera);
    });
  }, [contenido, espera]);
  return sha;
}

/** 6. El reporte con su huella y dónde probarlo. */
function Cierre({ duracion }: { duracion: number }) {
  const frame = useCurrentFrame();
  const a = useEntrada(0);
  const sha = useHuella(JSON.stringify({ placa: CON_ALERTAS.placa, fuentes: FINAL }));
  const visibles = Math.floor(interpolate(frame, [20, 80], [0, 64], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));
  const b = useEntrada(90);
  const c = useEntrada(110);
  return (
    <Escena duracion={duracion} ultima>
      <h2 style={{ ...titulo, ...a }}>Un reporte, con su huella</h2>
      <div
        style={{
          marginTop: 36,
          padding: '26px 30px',
          borderRadius: 18,
          background: color.tarjeta,
          border: `2px solid ${color.borde}`,
        }}
      >
        <p style={{ margin: 0, fontFamily: mono, fontSize: 22, color: color.acento }}>SHA-256</p>
        <p style={{ margin: '10px 0 0', fontFamily: mono, fontSize: 31, lineHeight: 1.4, overflowWrap: 'anywhere', minHeight: 88 }}>
          {sha.slice(0, visibles)}
        </p>
      </div>
      <p style={{ ...texto, marginTop: 26, ...b }}>Si alguien cambia una sola letra del reporte, la huella cambia.</p>
      <p style={{ ...texto, marginTop: 40, fontFamily: mono, fontSize: 36, fontWeight: 500, color: color.acento, ...c }}>
        Pruébalo: saavedracbr.com/demos/prontuario
      </p>
    </Escena>
  );
}

export function Prontuario() {
  const d = DURACIONES;
  return (
    <Marco>
      <Series>
        <Series.Sequence durationInFrames={d.gancho}>
          <Gancho duracion={d.gancho} />
        </Series.Sequence>
        <Series.Sequence durationInFrames={d.consulta}>
          <Consulta duracion={d.consulta} />
        </Series.Sequence>
        <Series.Sequence durationInFrames={d.fuentes}>
          <Fuentes duracion={d.fuentes} />
        </Series.Sequence>
        <Series.Sequence durationInFrames={d.alertas}>
          <Alertas duracion={d.alertas} />
        </Series.Sequence>
        <Series.Sequence durationInFrames={d.parcial}>
          <Parcial duracion={d.parcial} />
        </Series.Sequence>
        <Series.Sequence durationInFrames={d.cierre}>
          <Cierre duracion={d.cierre} />
        </Series.Sequence>
      </Series>
    </Marco>
  );
}
