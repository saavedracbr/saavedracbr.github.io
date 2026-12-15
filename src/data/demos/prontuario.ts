/**
 * Datos de la demo de Prontuario (`/demos/prontuario/`). Todo es ficticio:
 * - Las placas DEMO-01, DEMO-02 y DEMO-03 no pueden existir: una placa peruana tiene
 *   6 caracteres. No son las placas de prueba del repo ni las reales.
 * - Personas, documentos, pólizas, papeletas y certificados son inventados, y los DNI
 *   van enmascarados (****0001). Ningún número llega a 8 dígitos seguidos.
 * - No nombra al estudio para el que se hizo el MVP ni a los proveedores de API.
 *
 * Las fuentes y los estados son los del MVP (repo privado `Prontuario`): la API donde
 * la hay, y la consulta asistida donde el portal tiene captcha, que no se evade (la
 * persona consulta el portal oficial y trae el resultado). Si una fuente no responde,
 * el reporte sale parcial. Las fechas se calculan desde el día de la consulta, para
 * que "vencido" y "por vencer" sigan siendo ciertos cualquier día.
 */
export type Estado = 'ok' | 'sin_datos' | 'no_disponible' | 'pendiente' | 'no_aplica';
export type Via = 'api' | 'asistida';

export interface Fuente {
  id: string;
  titulo: string;
  entidad: string;
  via: Via;
  /** Lo que necesita para consultarse: la placa o el DNI del conductor. */
  requiere: 'placa' | 'dni';
}

export interface Alerta {
  nivel: 'alta' | 'media';
  texto: string;
}

export interface Resultado {
  estado: Estado;
  resumen: string;
  filas?: [string, string][];
  alertas?: Alerta[];
}

export interface PlacaDemo {
  placa: string;
  etiqueta: string;
  descripcion: string;
  /** Lo que devuelve cada fuente consultada por API (y las asistidas, antes de la consulta). */
  automaticas: (hoy: Date) => Record<string, Resultado>;
  /** Lo que trae la consulta asistida de cada fuente con captcha. */
  asistidas: (hoy: Date) => Record<string, Resultado>;
  /** Lo que devuelven las fuentes del conductor, si se incluye su DNI. */
  conductor: (hoy: Date) => Record<string, Resultado>;
}

export const FUENTES: Fuente[] = [
  { id: 'vehiculo', titulo: 'Datos técnicos del vehículo', entidad: 'API comercial', via: 'api', requiere: 'placa' },
  { id: 'sunarp', titulo: 'Propiedad del vehículo', entidad: 'SUNARP', via: 'api', requiere: 'placa' },
  { id: 'soat', titulo: 'SOAT', entidad: 'APESEG / SBS', via: 'api', requiere: 'placa' },
  { id: 'soat_sbs', titulo: 'Historial de SOAT y siniestros', entidad: 'SBS', via: 'asistida', requiere: 'placa' },
  { id: 'citv', titulo: 'Revisión técnica', entidad: 'MTC', via: 'api', requiere: 'placa' },
  { id: 'sat', titulo: 'Papeletas, capturas e internamiento', entidad: 'SAT Lima', via: 'asistida', requiere: 'placa' },
  { id: 'sutran', titulo: 'Infracciones en carretera', entidad: 'SUTRAN', via: 'asistida', requiere: 'placa' },
  { id: 'atu', titulo: 'Autorización de transporte urbano', entidad: 'ATU', via: 'asistida', requiere: 'placa' },
  { id: 'licencia', titulo: 'Licencia de conducir', entidad: 'MTC', via: 'api', requiere: 'dni' },
  { id: 'record', titulo: 'Récord de conductor', entidad: 'MTC', via: 'api', requiere: 'dni' },
];

export const FINALIDADES: [string, string][] = [
  ['litigio', 'Litigio o defensa'],
  ['due_diligence', 'Due diligence (compraventa)'],
  ['cobranza', 'Cobranza o ejecución'],
  ['accidente', 'Accidente de tránsito'],
];

/** El DNI ficticio del conductor, enmascarado como en el reporte del MVP. */
export const DNI_DEMO = '****0001';

/** Días antes de vencer el SOAT en que se avisa. */
export const DIAS_AVISO_SOAT = 30;

const dosDigitos = (n: number) => String(n).padStart(2, '0');
/** La fecha de hoy movida `dias` días, en dd/mm/aaaa. */
export function fecha(hoy: Date, dias: number): string {
  const f = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() + dias);
  return `${dosDigitos(f.getDate())}/${dosDigitos(f.getMonth() + 1)}/${f.getFullYear()}`;
}
const soles = (n: number) => `S/ ${n.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const PENDIENTE: Resultado = {
  estado: 'pendiente',
  resumen: 'El portal tiene captcha: se completa con una consulta asistida.',
};
const asistidasPendientes = (): Record<string, Resultado> =>
  Object.fromEntries(FUENTES.filter((f) => f.via === 'asistida').map((f) => [f.id, PENDIENTE]));

/** SOAT con su alerta: vencido, por vencer en 30 días o vigente. */
function soat(hoy: Date, diasParaVencer: number, aseguradora: string, poliza: string): Resultado {
  const fin = fecha(hoy, diasParaVencer);
  const filas: [string, string][] = [
    ['Aseguradora', aseguradora],
    ['Póliza', poliza],
    ['Vigencia', `${fecha(hoy, diasParaVencer - 365)} al ${fin}`],
    ['Uso', 'Particular'],
  ];
  if (diasParaVencer < 0) {
    return {
      estado: 'ok',
      resumen: `Vencido desde el ${fin}.`,
      filas,
      alertas: [{ nivel: 'alta', texto: `SOAT vencido hace ${-diasParaVencer} días` }],
    };
  }
  if (diasParaVencer <= DIAS_AVISO_SOAT) {
    return {
      estado: 'ok',
      resumen: `Vigente, pero vence el ${fin}.`,
      filas,
      alertas: [{ nivel: 'media', texto: `SOAT por vencer en ${diasParaVencer} días` }],
    };
  }
  return { estado: 'ok', resumen: `Vigente hasta el ${fin}.`, filas };
}

const NO_RESPONDIO: Resultado = {
  estado: 'no_disponible',
  resumen: 'La fuente no respondió a tiempo. El reporte sale sin esta sección.',
};

export const PLACAS: PlacaDemo[] = [
  {
    placa: 'DEMO-01',
    etiqueta: 'Al día',
    descripcion: 'Un sedán con todo en regla.',
    automaticas: (hoy) => ({
      vehiculo: {
        estado: 'ok',
        resumen: 'Automóvil sedán, 2022.',
        filas: [
          ['Marca y modelo', 'Marca A · Modelo 1'],
          ['Año', '2022'],
          ['Color', 'Blanco'],
          ['N.° de motor', 'MOTDEMO001'],
        ],
      },
      sunarp: {
        estado: 'ok',
        resumen: '1 propietario, sin anotaciones.',
        filas: [
          ['Estado', 'En circulación'],
          ['Propietario', `Persona ficticia 1 · DNI ${DNI_DEMO}`],
          ['Anotaciones', 'Ninguna'],
        ],
      },
      soat: soat(hoy, 214, 'Aseguradora A', 'POL-DEMO-0101'),
      citv: { estado: 'sin_datos', resumen: 'Vehículo nuevo: todavía no le toca la revisión técnica.' },
      ...asistidasPendientes(),
    }),
    asistidas: (hoy) => ({
      soat_sbs: {
        estado: 'ok',
        resumen: '3 pólizas en 5 años, sin siniestros.',
        filas: [['Última póliza', `Aseguradora A · desde el ${fecha(hoy, -151)}`]],
      },
      sat: { estado: 'sin_datos', resumen: 'Sin papeletas pendientes, capturas ni internamientos.' },
      sutran: { estado: 'sin_datos', resumen: 'Sin infracciones registradas.' },
      atu: { estado: 'sin_datos', resumen: 'No figura en el registro de transporte urbano.' },
    }),
    conductor: (hoy) => ({
      licencia: {
        estado: 'ok',
        resumen: `Clase A-I, vigente hasta el ${fecha(hoy, 2310)}.`,
        filas: [
          ['Conductor', `Persona ficticia 1 · DNI ${DNI_DEMO}`],
          ['Restricciones', 'Ninguna'],
        ],
      },
      record: { estado: 'ok', resumen: '0 puntos acumulados, sin infracciones.' },
    }),
  },
  {
    placa: 'DEMO-02',
    etiqueta: 'Con alertas',
    descripcion: 'SOAT vencido, revisión técnica desaprobada y papeletas en cobranza coactiva.',
    automaticas: (hoy) => ({
      vehiculo: {
        estado: 'ok',
        resumen: 'Automóvil sedán, 2014.',
        filas: [
          ['Marca y modelo', 'Marca B · Modelo 2'],
          ['Año', '2014'],
          ['Color', 'Gris plata'],
          ['N.° de motor', 'MOTDEMO002'],
        ],
      },
      sunarp: {
        estado: 'ok',
        resumen: '2 propietarios y una transferencia en trámite.',
        filas: [
          ['Estado', 'En circulación'],
          ['Propietarios', 'Persona ficticia 2 y Persona ficticia 3'],
          ['Anotaciones', 'Transferencia en trámite (título pendiente)'],
        ],
        alertas: [{ nivel: 'media', texto: 'SUNARP: título pendiente de inscripción' }],
      },
      soat: soat(hoy, -41, 'Aseguradora B', 'POL-DEMO-0202'),
      citv: {
        estado: 'ok',
        resumen: `Desaprobada el ${fecha(hoy, -63)}.`,
        filas: [
          ['Resultado', 'Desaprobado'],
          ['Planta', 'Planta de revisión ficticia'],
          ['Certificado', 'CITV-DEMO-0202'],
        ],
        alertas: [{ nivel: 'alta', texto: 'Revisión técnica desaprobada' }],
      },
      ...asistidasPendientes(),
    }),
    asistidas: (hoy) => ({
      soat_sbs: {
        estado: 'ok',
        resumen: '1 siniestro en los últimos 5 años.',
        filas: [['Siniestro', `Choque · ${fecha(hoy, -402)}`]],
        alertas: [{ nivel: 'media', texto: 'SBS: 1 siniestro registrado' }],
      },
      sat: {
        estado: 'ok',
        resumen: `3 papeletas por ${soles(1980)}, 2 en cobranza coactiva, y una orden de captura.`,
        filas: [
          ['P-DEMO-01 · G28', `Estacionar en zona prohibida · ${soles(440)} · pendiente`],
          ['P-DEMO-02 · M20', `Exceso de velocidad · ${soles(990)} · en cobranza coactiva`],
          ['P-DEMO-03 · G58', `No respetar las señales · ${soles(550)} · en cobranza coactiva`],
          ['Captura', `Orden vigente desde el ${fecha(hoy, -37)}`],
        ],
        alertas: [
          { nivel: 'alta', texto: 'SAT Lima: 2 papeletas en cobranza coactiva' },
          { nivel: 'alta', texto: 'SAT Lima: orden de captura vigente' },
        ],
      },
      sutran: {
        estado: 'ok',
        resumen: '1 infracción pendiente de pago.',
        filas: [['Acta A-DEMO-02 · M20', `Exceso de velocidad en carretera · ${soles(990)}`]],
        alertas: [{ nivel: 'media', texto: 'SUTRAN: 1 infracción pendiente' }],
      },
      atu: { estado: 'sin_datos', resumen: 'No figura en el registro de transporte urbano.' },
    }),
    conductor: (hoy) => ({
      licencia: {
        estado: 'ok',
        resumen: `Clase A-I, vigente hasta el ${fecha(hoy, 905)}.`,
        filas: [
          ['Conductor', `Persona ficticia 2 · DNI ${DNI_DEMO}`],
          ['Restricciones', 'Uso de lentes'],
        ],
      },
      record: {
        estado: 'ok',
        resumen: '45 puntos acumulados.',
        alertas: [{ nivel: 'media', texto: 'Conductor con 45 puntos acumulados' }],
      },
    }),
  },
  {
    placa: 'DEMO-03',
    etiqueta: 'Fuentes caídas',
    descripcion: 'Dos fuentes no responden: el reporte sale parcial, y el SOAT está por vencer.',
    automaticas: (hoy) => ({
      vehiculo: {
        estado: 'ok',
        resumen: 'Automóvil hatchback, 2018.',
        filas: [
          ['Marca y modelo', 'Marca C · Modelo 3'],
          ['Año', '2018'],
          ['Color', 'Rojo'],
          ['N.° de motor', 'MOTDEMO003'],
        ],
      },
      sunarp: NO_RESPONDIO,
      soat: soat(hoy, 12, 'Aseguradora C', 'POL-DEMO-0303'),
      citv: NO_RESPONDIO,
      ...asistidasPendientes(),
    }),
    asistidas: (hoy) => ({
      soat_sbs: {
        estado: 'ok',
        resumen: '5 pólizas en 5 años, sin siniestros.',
        filas: [['Última póliza', `Aseguradora C · desde el ${fecha(hoy, -353)}`]],
      },
      sat: { estado: 'sin_datos', resumen: 'Sin papeletas pendientes, capturas ni internamientos.' },
      sutran: { estado: 'sin_datos', resumen: 'Sin infracciones registradas.' },
      atu: {
        estado: 'ok',
        resumen: `Habilitado como taxi independiente hasta el ${fecha(hoy, 280)}.`,
        filas: [['Modalidad', 'Taxi independiente']],
      },
    }),
    conductor: (hoy) => ({
      licencia: {
        estado: 'ok',
        resumen: `Clase A-IIa, vigente hasta el ${fecha(hoy, 1460)}.`,
        filas: [
          ['Conductor', `Persona ficticia 4 · DNI ${DNI_DEMO}`],
          ['Restricciones', 'Ninguna'],
        ],
      },
      record: { estado: 'ok', resumen: '0 puntos acumulados, sin infracciones.' },
    }),
  },
];
