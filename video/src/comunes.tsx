/**
 * Piezas que comparten las escenas: el marco de la lámina (antetítulo arriba y
 * firma abajo, como `PieLamina.astro`), el fundido de cada escena y la fila de
 * una marca, que imita las de la demo.
 */
import type { CSSProperties, ReactNode } from 'react';
import { AbsoluteFill, interpolate, interpolateColors, spring, useCurrentFrame } from 'remotion';
import type { MarcaDelCorte } from './datos';
import { FPS, color, mono, sans } from './estilo';

/** Aparece desde abajo, con un resorte sin rebote, `retraso` cuadros después del inicio de la escena. */
export function useEntrada(retraso = 0): CSSProperties {
  const frame = useCurrentFrame();
  const p = spring({ frame: frame - retraso, fps: FPS, config: { damping: 200 } });
  return { opacity: p, transform: `translateY(${interpolate(p, [0, 1], [24, 0])}px)` };
}

/** El fondo, el antetítulo con la etiqueta de datos ficticios y la firma: no cambian en todo el video. */
export function Marco({ children }: { children: ReactNode }) {
  return (
    <AbsoluteFill
      style={{
        background: color.fondo,
        color: color.texto,
        fontFamily: sans,
        padding: '88px 88px 80px',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <p
        style={{
          margin: 0,
          fontFamily: mono,
          fontSize: 26,
          fontWeight: 500,
          letterSpacing: '0.06em',
          textTransform: 'uppercase',
          color: color.acento,
        }}
      >
        Demo · datos ficticios
      </p>
      <div style={{ position: 'relative', flex: 1 }}>{children}</div>
      <p
        style={{
          margin: 0,
          paddingTop: 32,
          borderTop: `2px solid ${color.borde}`,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'baseline',
          fontSize: 26,
          color: color.suave,
        }}
      >
        <span>
          <span style={{ fontWeight: 600, color: color.texto }}>Bruno Saavedra</span> · Estudiante de Ingeniería
          Industrial
        </span>
        <span style={{ fontFamily: mono, color: color.acento }}>saavedracbr.com</span>
      </p>
    </AbsoluteFill>
  );
}

/**
 * Una escena centrada en vertical entre el antetítulo y la firma. Entra con un
 * fundido (salvo la primera, que ya se ve en el cuadro 0) y sale con otro (salvo
 * la última, que se queda en pantalla).
 */
export function Escena({
  duracion,
  primera = false,
  ultima = false,
  children,
}: {
  duracion: number;
  primera?: boolean;
  ultima?: boolean;
  children: ReactNode;
}) {
  const frame = useCurrentFrame();
  const entra = primera ? 1 : interpolate(frame, [0, 12], [0, 1], { extrapolateRight: 'clamp' });
  const sale = ultima ? 1 : interpolate(frame, [duracion - 10, duracion], [1, 0], { extrapolateLeft: 'clamp' });
  return (
    <AbsoluteFill
      style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', opacity: Math.min(entra, sale) }}
    >
      {children}
    </AbsoluteFill>
  );
}

export const titulo: CSSProperties = {
  margin: 0,
  fontSize: 64,
  lineHeight: 1.08,
  fontWeight: 600,
  letterSpacing: '-0.015em',
  textWrap: 'balance',
};

export const texto: CSSProperties = {
  margin: 0,
  fontSize: 36,
  lineHeight: 1.35,
  color: '#2f3a48',
  textWrap: 'balance',
};

export type EstadoMarca = 'normal' | 'perdida' | 'registrada';

/** Una marca del apagón: la hora, quién marcó y qué era. Con `progreso` se tacha o se confirma. */
export function FilaMarca({
  marca,
  estado = 'normal',
  progreso = 0,
  style,
}: {
  marca: MarcaDelCorte;
  estado?: EstadoMarca;
  progreso?: number;
  style?: CSSProperties;
}) {
  const perdida = estado === 'perdida';
  const fondo = perdida ? mezclar(color.tarjeta, color.perdidaFondo, progreso) : color.tarjeta;
  return (
    <div
      style={{
        position: 'relative',
        display: 'grid',
        gridTemplateColumns: '112px 230px 1fr 40px',
        alignItems: 'center',
        gap: 16,
        padding: '10px 24px',
        borderRadius: 16,
        background: fondo,
        border: `2px solid ${perdida && progreso > 0 ? mezclar(color.borde, '#f1b5ae', progreso) : color.borde}`,
        ...style,
      }}
    >
      <span style={{ fontFamily: mono, fontSize: 28, color: perdida ? color.suave : color.acento }}>{marca.hora}</span>
      <span style={{ fontSize: 28, fontWeight: 600, opacity: perdida ? 1 - 0.45 * progreso : 1 }}>{marca.quien}</span>
      <span style={{ fontSize: 24, color: color.suave, opacity: perdida ? 1 - 0.45 * progreso : 1 }}>{marca.papel}</span>
      <span
        style={{
          fontSize: 32,
          fontWeight: 600,
          textAlign: 'center',
          color: perdida ? color.perdida : color.bien,
          opacity: estado === 'normal' ? 0 : progreso,
        }}
      >
        {perdida ? '✕' : '✓'}
      </span>
      {perdida && (
        <span
          style={{
            position: 'absolute',
            left: 20,
            top: '50%',
            height: 3,
            width: `calc((100% - 80px) * ${progreso})`,
            background: color.perdida,
          }}
        />
      )}
    </div>
  );
}

/** Mezcla dos colores; `t` va de 0 (el primero) a 1 (el segundo). */
export const mezclar = (de: string, a: string, t: number) =>
  interpolateColors(Math.min(Math.max(t, 0), 1), [0, 1], [de, a]);
