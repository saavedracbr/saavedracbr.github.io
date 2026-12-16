/**
 * Variantes del CV para un tipo de puesto. No cambian el CV del sitio: cada una se imprime aparte
 * (`npm run cv:datos` → `docs/cv-datos.pdf`, privado) y cambia solo el perfil, el orden y el texto
 * de los proyectos y las habilidades. La experiencia, la educación y las certificaciones son las mismas.
 *
 * Reglas de siempre: nada que él no haya hecho o usado. VS Code no va: usa Visual Studio
 * (Community 2026 Insiders, con el módulo de Python), dicho por él el 16 dic. 2026.
 */
import type { GrupoHabilidades, Proyecto } from './perfil.ts';

export interface VarianteCv {
  resumenCv: string;
  /** Slugs de `proyectos`, en el orden del CV. */
  proyectos: string[];
  /** Cambios al texto de un proyecto, solo en esta variante. */
  cambiosProyecto?: Record<string, Partial<Pick<Proyecto, 'nombreCv' | 'resumenCv' | 'herramientas'>>>;
  habilidades: GrupoHabilidades[];
}

export const variantesCv: Record<string, VarianteCv> = {
  /** Data / BI en operaciones y retail (primero: Unbranded Co., dic. 2026). */
  datos: {
    resumenCv:
      'Convierto datos de operación en decisiones: reportes, alertas y pronósticos en Python (pandas), con IA (Claude Code) como copiloto y cifras que cuadran. Desde 2023 lidero el ERP Odoo de una planta de POP y packaging: conozco el inventario, la producción y los pedidos desde el sistema.',
    proyectos: ['datathon-citrad', 'juego-de-negocios', 'tfc-gemelo-digital'],
    cambiosProyecto: {
      'datathon-citrad': {
        resumenCv:
          'App de 16 páginas y 120 pruebas: venta neta, ticket promedio, alertas, pronóstico con backtest de 5 modelos y un reporte diario listo para enviar.',
        herramientas: ['Python (pandas)', 'Streamlit', 'Gemini'],
      },
      'juego-de-negocios': {
        resumenCv:
          'Pronóstico de demanda con XGBoost e inventario objetivo de 5 días de cobertura: repone primero a las regiones sin stock y deja la tabla de traslados para SAP. La réplica del BSG reproduce 8 años con 7 % de error en ingresos netos.',
      },
    },
    habilidades: [
      {
        grupo: 'Datos y analítica',
        items: [
          'Python (pandas, Streamlit)',
          'Excel avanzado',
          'SQL',
          'Power BI (Power Query y DAX)',
          // Es el antiguo Data Studio, donde hizo el dashboard de matrícula.
          'Looker Studio',
          // Espacios duros: que el CV no parta el nombre en dos líneas.
          'Google Analytics 4',
          'Git',
          'Visual Studio',
          'IA generativa (Claude Code, Gemini API)',
        ],
        ampliado: [],
      },
      {
        grupo: 'Operaciones e inventario',
        items: [
          'Control de inventario y reposición',
          'Pronóstico de demanda',
          'Seguimiento de producción',
          'KPIs',
          'Mapeo y mejora de procesos',
        ],
        ampliado: [],
      },
      {
        grupo: 'ERP',
        items: [
          'Odoo 17–19 (módulos a medida, migración)',
          'SAP S/4HANA (simulador ERPsim)',
          'Google Apps Script',
          'APIs',
        ],
        ampliado: [],
      },
    ],
  },
};

/** La variante pedida con CV_VARIANTE, o `null` para el CV del sitio. Un nombre desconocido rompe el build. */
export function varianteCv(nombre: string | undefined): VarianteCv | null {
  if (!nombre) return null;
  const variante = variantesCv[nombre];
  if (!variante) throw new Error(`No existe la variante de CV «${nombre}». Hay: ${Object.keys(variantesCv).join(', ')}.`);
  return variante;
}
