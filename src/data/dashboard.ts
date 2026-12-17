/**
 * Dashboard de matrícula de la U. de Lima.
 *
 * Desde el 16 dic. 2026 la versión principal está en Power BI (proyecto PBIP en
 * `C:\Dev\Dashboard matricula PBI`). La primera versión, "Alumnado ULima" en
 * Data Studio (`URL_DASHBOARD` en perfil.ts), queda como enlace secundario.
 *
 * Las cifras de abajo salen del modelo de Power BI (consultas DAX del 16 dic.
 * 2026) y cuadran con la tabla "Periodo / Alumnos" de Data Studio. Si los datos
 * se actualizan, se actualizan aquí.
 *
 * La cuenta de la U. de Lima no permite "Publicar en la web", así que el informe
 * se muestra con capturas (`src/assets/dashboard/`, tomadas de Desktop) y el
 * proyecto completo va en un repo público.
 */

import capEvolucion from '../assets/dashboard/1-evolucion.png';
import capCarreras from '../assets/dashboard/2-carreras.png';
import capTendencia from '../assets/dashboard/3-tendencia.png';
import capParticipacion from '../assets/dashboard/4-participacion.png';
import capEmbudo from '../assets/dashboard/5-embudo.png';

export const HERRAMIENTA_DASHBOARD = 'Power BI';

/**
 * URL de "Publicar en la web" de Power BI (`https://app.powerbi.com/view?r=…`).
 * Con `null`, la página no lleva el informe incrustado.
 */
export const URL_POWERBI_EMBED: string | null = null;

/** Repo público con el PBIP, si el informe no se puede publicar en la web. */
export const URL_POWERBI_REPO: string | null = 'https://github.com/saavedracbr/dashboard-matricula-powerbi';

/** Alumnos matriculados por periodo, en miles. */
export const matricula = [
  { periodo: '2020-1', miles: 22.3 },
  { periodo: '2020-2', miles: 22.3 },
  { periodo: '2021-1', miles: 24.6 },
  { periodo: '2021-2', miles: 23.7 },
  { periodo: '2022-1', miles: 25.0 },
  { periodo: '2022-2', miles: 24.1 },
  { periodo: '2023-1', miles: 27.0 },
  { periodo: '2023-2', miles: 26.2 },
  { periodo: '2024-1', miles: 29.1 },
  { periodo: '2024-2', miles: 28.6 },
  { periodo: '2025-1', miles: 30.7 },
  { periodo: '2025-2', miles: 29.7 },
] as const;

const inicio = matricula[0];
const pico = matricula.reduce((max, m) => (m.miles > max.miles ? m : max));

/** Crecimiento de la matrícula del primer periodo al pico, en %. */
export const crecimientoMatricula = Math.round(((pico.miles - inicio.miles) / inicio.miles) * 100);

export const resumenMatricula = { inicio, pico, crecimiento: crecimientoMatricula };

/** Ing. Industrial: alumnos y peso en la matrícula. */
export const industrial = {
  alumnos2020: 5883,
  alumnos2025: 5176,
  /** 2020-1 contra 2025-1, en %. */
  caida: 12,
  pesoInicio: 26,
  pesoFin: 17,
  /** En 2025-2 Comunicación tuvo 4,953 alumnos e Ing. Industrial, 4,920. */
  superadaPor: { carrera: 'Comunicación', periodo: '2025-2', diferencia: 33 },
};

/** Las carreras que más crecieron, 2025-1 contra 2020-1, en %. */
export const crecimientoCarreras = [
  { carrera: 'Ing. de Sistemas', crecimiento: 134 },
  { carrera: 'Arquitectura', crecimiento: 104 },
];

/** Embudo de admisión del semestre 1. */
export const embudo = {
  postulantes: { desde: { periodo: '2020-1', valor: 6056 }, hasta: { periodo: '2025-1', valor: 8799 } },
  tasaIngreso: { desde: { periodo: '2022-1', pct: 84 }, hasta: { periodo: '2025-1', pct: 61 } },
};

export const paginasDashboard = [
  {
    titulo: 'Evolución histórica',
    detalle: 'Matriculados, postulantes e ingresantes por periodo, desde 2020.',
    captura: capEvolucion,
    alt: 'Página de Power BI con cinco tarjetas (29,678 alumnos en 2025-2, +3.8 % interanual, +33 % desde 2020, 2,391 postulantes, 52.9 % de tasa de ingreso), la línea de alumnos por periodo y las columnas de postulantes e ingresantes.',
  },
  {
    titulo: 'Visión general por carrera',
    detalle: 'Cuánto pesa cada carrera en la matrícula del periodo.',
    captura: capCarreras,
    alt: 'Página de Power BI con las barras de alumnos por carrera en 2025-2 (Comunicación e Ing. Industrial arriba, con unos 5 mil cada una), una tabla de peso y variación interanual y un gráfico de ingenierías frente al resto (27 %).',
  },
  {
    titulo: 'Evolución por carrera',
    detalle: 'La matrícula de cada carrera y su crecimiento desde 2020.',
    captura: capTendencia,
    alt: 'Página de Power BI con un segmentador de carreras, las líneas de matrícula de cada carrera desde 2020 y las barras de crecimiento contra el mismo semestre de 2020, de Ing. de Sistemas (+123 %) a Ing. Industrial (−14 %).',
  },
  {
    titulo: 'Participación por periodo',
    detalle: 'El peso de cada carrera en cada semestre.',
    captura: capParticipacion,
    alt: 'Página de Power BI con columnas apiladas al 100 % por semestre: el bloque de Ing. Industrial se achica de 26 % a 17 % de la matrícula.',
  },
  {
    titulo: 'Embudo de admisión',
    detalle: 'De postulante a ingresante y de ingresante a matriculado.',
    captura: capEmbudo,
    alt: 'Página de Power BI con las tarjetas del embudo de 2025-2 (2,391 postulantes, 1,265 ingresantes, 1,198 matriculados), la tasa de ingreso cayendo frente a una conversión estable cerca de 95 % y una tabla del embudo por carrera.',
  },
];
