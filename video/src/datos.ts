/**
 * Las marcas del apagón, sacadas de los mismos datos ficticios de la demo
 * (`src/data/demos/huellero.ts`), para que el video y saavedracbr.com/demos/huellero
 * cuenten siempre lo mismo. La demo dice, en su sección 4:
 * - con respaldo: "Las 7 marcas del apagón se registraron. Ningún turno queda incompleto."
 * - sin respaldo: "Se perdieron 7 marcas y 6 turnos quedaron incompletos."
 * Si los datos de la demo cambian, estas cifras cambian con ellos.
 */
import { INICIO_SEMANA, colaboradores, corte, marcas } from '../../src/data/demos/huellero.ts';
import { turnos } from '../../src/data/demos/turnos.ts';

const DIAS = ['lun.', 'mar.', 'mié.', 'jue.', 'vie.', 'sáb.', 'dom.'];
/** Una marca a esta distancia o menos de la hora del turno es su entrada o su salida. */
const MARGEN = 60;

const aMinutos = (hora: string) => {
  const [h, m] = hora.split(':').map(Number);
  return h * 60 + m;
};

/** "mié. 14": el día `dia` de la semana de la demo, que empieza el lunes. */
export function fecha(dia: number): string {
  const d = new Date(`${INICIO_SEMANA}T12:00:00`);
  d.setDate(d.getDate() + dia);
  return `${DIAS[dia]} ${d.getDate()}`;
}

export interface MarcaDelCorte {
  hora: string;
  codigo: number;
  /** "101 · Ana A.", o "110 · sin ficha" si su ficha aún no tiene el código. */
  quien: string;
  /** Qué era esa marca. Sin turno, si el código no tiene ficha: queda pendiente. */
  papel: string;
  /** Si se pierde, deja un turno incompleto. */
  cierraTurno: boolean;
}

const desde = aMinutos(corte.desde);
const hasta = aMinutos(corte.hasta);

export const marcasDelCorte: MarcaDelCorte[] = colaboradores
  .flatMap((c) =>
    (marcas[c.codigo][corte.dia] ?? '')
      .split(' ')
      .filter((hora) => hora && aMinutos(hora) >= desde && aMinutos(hora) <= hasta)
      .map((hora): MarcaDelCorte => {
        const quien = `${c.codigo} · ${c.sinCodigo ? 'sin ficha' : c.nombre}`;
        if (c.sinCodigo) return { hora, codigo: c.codigo, quien, papel: 'Código sin ficha: queda pendiente', cierraTurno: false };
        const turno = turnos[c.turno];
        const t = aMinutos(hora);
        if (Math.abs(t - aMinutos(turno.entrada)) <= MARGEN) {
          return { hora, codigo: c.codigo, quien, papel: `Entrada · turno de ${turno.nombre.toLowerCase()}`, cierraTurno: true };
        }
        if (Math.abs(t - aMinutos(turno.salida)) <= MARGEN) {
          // El turno de noche termina al día siguiente: su salida es del turno de la víspera.
          const deLaVispera = aMinutos(turno.salida) < aMinutos(turno.entrada);
          const delDia = deLaVispera ? ` (${fecha(corte.dia - 1)})` : '';
          return { hora, codigo: c.codigo, quien, papel: `Salida · turno de ${turno.nombre.toLowerCase()}${delDia}`, cierraTurno: true };
        }
        throw new Error(`video/datos: la marca de las ${hora} del ${c.codigo} no es entrada ni salida de su turno.`);
      }),
  )
  .sort((a, b) => aMinutos(a.hora) - aMinutos(b.hora) || a.codigo - b.codigo);

if (marcasDelCorte.length === 0) {
  throw new Error('video/datos: no hay marcas durante el apagón de la demo.');
}

export const apagon = {
  dia: fecha(corte.dia),
  desde: corte.desde,
  hasta: corte.hasta,
  marcas: marcasDelCorte.length,
  turnosIncompletos: marcasDelCorte.filter((m) => m.cierraTurno).length,
};
