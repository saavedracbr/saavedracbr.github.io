/**
 * Las 6 escenas del video del huellero (unos 40 s). Cuenta la sección 4 de la
 * demo (saavedracbr.com/demos/huellero): un apagón en el cambio de turno, con y
 * sin respaldo. Muestra el respaldo, nunca cómo se conecta el huellero.
 */
import type { CSSProperties } from 'react';
import { interpolate, spring, useCurrentFrame } from 'remotion';
import { Escena, FilaMarca, mezclar, texto, titulo, useEntrada } from './comunes';
import { apagon, marcasDelCorte } from './datos';
import { FPS, color, mono } from './estilo';

/** Cuánto lleva un resorte que arranca en `inicio`, de 0 a 1. */
function useAvance(inicio: number) {
  const frame = useCurrentFrame();
  return spring({ frame: frame - inicio, fps: FPS, config: { damping: 200 } });
}

function Rayo({ style }: { style?: CSSProperties }) {
  return (
    <svg width="88" height="88" viewBox="0 0 24 24" style={style} aria-hidden="true">
      <path d="M13.5 2 4 13.5h6.5L9.5 22 20 10h-6.6L13.5 2Z" fill={color.acento} />
    </svg>
  );
}

const lista: CSSProperties = { marginTop: 36, display: 'grid', gap: 10 };

/** 1. La pregunta, que se ve desde el cuadro 0 (sirve de portada). */
export function Gancho({ duracion }: { duracion: number }) {
  const sub = useEntrada(16);
  return (
    <Escena duracion={duracion} primera>
      <Rayo />
      <h1 style={{ ...titulo, marginTop: 28, fontSize: 88, lineHeight: 1.04, letterSpacing: '-0.02em' }}>
        ¿Qué pasa con las marcas del huellero cuando se va la luz?
      </h1>
      <p style={{ ...texto, marginTop: 40, fontSize: 40, ...sub }}>Un apagón, justo en el cambio de turno.</p>
    </Escena>
  );
}

/** 2. El cambio de turno y el apagón: el reloj del huellero se apaga a las 05:30. */
export function Contexto({ duracion }: { duracion: number }) {
  const frame = useCurrentFrame();
  const a = useEntrada(0);
  const b = useEntrada(10);
  const corte = 64;
  // Parpadea antes de apagarse del todo.
  const luz = frame < corte ? 1 : frame < 67 ? 0 : frame < 70 ? 0.8 : frame < 73 ? 0 : frame < 75 ? 0.4 : 0;
  const minutos = Math.min(30, 22 + Math.floor(frame / 8));
  const reloj = `05:${String(minutos).padStart(2, '0')}`;
  const aviso = useEntrada(corte + 16);
  return (
    <Escena duracion={duracion}>
      <h2 style={{ ...titulo, ...a }}>{apagon.dia.charAt(0).toUpperCase() + apagon.dia.slice(1)}, cambio de turno</h2>
      <p style={{ ...texto, marginTop: 20, ...b }}>A las 06:00 sale el turno de noche y entra el de mañana.</p>
      <div
        style={{
          marginTop: 44,
          height: 300,
          borderRadius: 24,
          border: `2px solid ${mezclar(color.apagado, color.borde, luz)}`,
          background: mezclar(color.apagado, color.tarjeta, luz),
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 18,
          ...b,
        }}
      >
        <span
          style={{
            fontFamily: mono,
            fontSize: 24,
            letterSpacing: '0.06em',
            textTransform: 'uppercase',
            color: mezclar('#3a4452', color.suave, luz),
          }}
        >
          El huellero
        </span>
        <span style={{ fontFamily: mono, fontSize: 150, lineHeight: 1, color: mezclar('#232b35', color.acento, luz) }}>
          {reloj}
        </span>
      </div>
      <p style={{ ...titulo, marginTop: 44, fontSize: 52, ...aviso }}>
        Se va la luz de {apagon.desde} a {apagon.hasta}.
      </p>
    </Escena>
  );
}

/** 3. Las marcas de esa hora, una a una, como en la demo. */
export function Marcas({ duracion }: { duracion: number }) {
  const frame = useCurrentFrame();
  const a = useEntrada(0);
  const b = useEntrada(8);
  return (
    <Escena duracion={duracion}>
      <h2 style={{ ...titulo, ...a }}>En esa hora marcan {apagon.marcas} personas</h2>
      <p style={{ ...texto, marginTop: 20, ...b }}>El huellero solo anota el código y la hora.</p>
      <div style={lista}>
        {marcasDelCorte.map((m, i) => {
          const p = spring({ frame: frame - (26 + i * 14), fps: FPS, config: { damping: 200 } });
          return (
            <FilaMarca
              key={`${m.codigo}-${m.hora}`}
              marca={m}
              style={{ opacity: p, transform: `translateX(${interpolate(p, [0, 1], [40, 0])}px)` }}
            />
          );
        })}
      </div>
    </Escena>
  );
}

function Contador({ cifra, etiqueta, style }: { cifra: number; etiqueta: string; style?: CSSProperties }) {
  return (
    <div
      style={{
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        gap: 18,
        padding: '16px 26px',
        borderRadius: 18,
        background: color.perdidaFondo,
        border: '2px solid #f1b5ae',
        ...style,
      }}
    >
      <span style={{ fontSize: 72, lineHeight: 1, fontWeight: 600, color: color.perdida }}>{cifra}</span>
      <span style={{ fontSize: 30, lineHeight: 1.15, fontWeight: 500 }}>{etiqueta}</span>
    </div>
  );
}

/** 4. Sin respaldo: el huellero está apagado y esas marcas nunca existen. */
export function SinRespaldo({ duracion }: { duracion: number }) {
  const frame = useCurrentFrame();
  const a = useEntrada(0);
  const c1 = useEntrada(118);
  const c2 = useEntrada(128);
  const cierre = useEntrada(150);
  return (
    <Escena duracion={duracion}>
      <h2 style={{ ...titulo, fontSize: 58, ...a }}>
        <span style={{ color: color.perdida }}>Sin respaldo,</span> el huellero se apaga
      </h2>
      <div style={{ ...lista, marginTop: 28, gap: 8 }}>
        {marcasDelCorte.map((m, i) => (
          <FilaMarca
            key={`${m.codigo}-${m.hora}`}
            marca={m}
            estado="perdida"
            progreso={spring({ frame: frame - (30 + i * 9), fps: FPS, config: { damping: 200 } })}
          />
        ))}
      </div>
      <div style={{ marginTop: 24, display: 'flex', gap: 20 }}>
        <Contador cifra={apagon.marcas} etiqueta="marcas perdidas" style={c1} />
        <Contador cifra={apagon.turnosIncompletos} etiqueta="turnos incompletos" style={c2} />
      </div>
      <p style={{ ...texto, marginTop: 18, fontSize: 32, ...cierre }}>Recursos Humanos tiene que completarlos a mano.</p>
    </Escena>
  );
}

function Pieza({
  titulo: nombre,
  detalle,
  tono,
  style,
}: {
  titulo: string;
  detalle: string;
  tono: { fondo: string; borde: string; texto: string };
  style?: CSSProperties;
}) {
  return (
    <div
      style={{
        flex: 1,
        padding: '20px 22px',
        borderRadius: 18,
        background: tono.fondo,
        border: `2px solid ${tono.borde}`,
        ...style,
      }}
    >
      <span style={{ display: 'block', fontSize: 28, fontWeight: 600, color: tono.texto }}>{nombre}</span>
      <span style={{ display: 'block', marginTop: 6, fontSize: 24, color: color.suave }}>{detalle}</span>
    </div>
  );
}

/** 5. Con respaldo: la batería entra sola y las mismas marcas se registran. */
export function ConRespaldo({ duracion }: { duracion: number }) {
  const frame = useCurrentFrame();
  const a = useEntrada(0);
  const piezas = useEntrada(10);
  const corte = useAvance(40);
  const bateria = useAvance(56);
  const resumen = useEntrada(178);
  const normal = { fondo: color.tarjeta, borde: color.borde, texto: color.texto };
  const red = {
    fondo: mezclar(color.tarjeta, '#eceef1', corte),
    borde: color.borde,
    texto: mezclar(color.texto, '#8a94a3', corte),
  };
  const enciende = {
    fondo: mezclar(color.tarjeta, color.bienFondo, bateria),
    borde: mezclar(color.borde, '#9fd3b5', bateria),
    texto: mezclar(color.texto, color.bien, bateria),
  };
  const flecha: CSSProperties = { alignSelf: 'center', fontSize: 34, color: color.acentoClaro };
  return (
    <Escena duracion={duracion}>
      <h2 style={{ ...titulo, ...a }}>
        <span style={{ color: color.bien }}>Con respaldo,</span> sigue marcando
      </h2>
      <div style={{ marginTop: 40, display: 'flex', gap: 14, ...piezas }}>
        <Pieza titulo={'Red de 220\u00a0V'} detalle={corte > 0.5 ? 'Se corta' : 'Alimenta todo'} tono={corte > 0 ? red : normal} />
        <span style={flecha}>→</span>
        <Pieza titulo={'Batería de 12\u00a0V'} detalle={bateria > 0.5 ? 'Entra sola' : 'Se carga'} tono={enciende} />
        <span style={flecha}>→</span>
        <Pieza titulo="Huellero" detalle="Sigue encendido" tono={enciende} />
      </div>
      <div style={{ marginTop: 44, display: 'flex', flexWrap: 'wrap', gap: 14 }}>
        {marcasDelCorte.map((m, i) => {
          const p = spring({ frame: frame - (92 + i * 10), fps: FPS, config: { damping: 200 } });
          return (
            <span
              key={`${m.codigo}-${m.hora}`}
              style={{
                padding: '12px 22px',
                borderRadius: 999,
                background: color.bienFondo,
                border: '2px solid #9fd3b5',
                fontFamily: mono,
                fontSize: 30,
                color: color.bien,
                opacity: p,
                transform: `scale(${interpolate(p, [0, 1], [0.85, 1])})`,
              }}
            >
              {m.hora} ✓
            </span>
          );
        })}
      </div>
      <p style={{ ...titulo, marginTop: 40, fontSize: 44, lineHeight: 1.2, ...resumen }}>
        Las {apagon.marcas} marcas se registran. Ningún turno queda incompleto.
      </p>
    </Escena>
  );
}

/** 6. El cierre: quién lo diseñó, en qué estado está y dónde probarlo. Se queda en pantalla. */
export function Cierre({ duracion }: { duracion: number }) {
  const a = useEntrada(0);
  const b = useEntrada(14);
  const c = useEntrada(34);
  return (
    <Escena duracion={duracion} ultima>
      <h2 style={{ ...titulo, ...a }}>Diseñé este respaldo para el ERP de una planta.</h2>
      <p style={{ ...texto, marginTop: 28, ...b }}>
        Es parte del sistema que lleva las marcas del huellero a la planilla, en piloto con más de 100 colaboradores.
      </p>
      <div
        style={{
          marginTop: 56,
          padding: '30px 34px',
          borderRadius: 22,
          background: color.tarjeta,
          border: `2px solid ${color.acentoClaro}`,
          ...c,
        }}
      >
        <span style={{ display: 'block', fontSize: 32, fontWeight: 600 }}>Prueba el apagón con y sin respaldo en la demo:</span>
        <span style={{ display: 'block', marginTop: 14, fontFamily: mono, fontSize: 40, color: color.acento }}>
          saavedracbr.com/demos/huellero
        </span>
      </div>
    </Escena>
  );
}
