import { useState, type ReactNode } from 'react';
import { PERIODO } from '../data/mock';
import { useModuleUser } from './ModuleUser';
import type { CompaniaSesion } from '../types';
import BotChat from './BotChat';
import FortunerSidebar, { FortunerMobileBar, useCollapsedPreference, type NavEntry } from './FortunerSidebar';
import { RanuraTitulo } from './TituloPantalla';

export type NavPage =
  | 'dashboard'
  | 'movimientos/captura'
  | 'movimientos/lotes'
  | 'movimientos/anulacion'
  | 'movimientos/importaciones'
  | 'movimientos/nomina'
  | 'movimientos/reembolsos'
  | 'consultas/documentos'
  | 'consultas/mensual'
  | 'consultas/saldos-anuales'
  | 'consultas/anual-cuenta'
  | 'consultas/anual-tercero'
  | 'consultas/anual-centro'
  | 'consultas/saldos-cuenta-centro'
  | 'consultas/documento-especifico'
  | 'consultas/comparativos'
  | 'informes/documentos'
  | 'informes/libros'
  | 'informes/estados'
  | 'informes/terceros'
  | 'informes/centros'
  | 'informes/flujo-caja'
  | 'informes/nic-niif'
  | 'informes/generador'
  | 'medios/formatos'
  | 'medios/conceptos'
  | 'medios/cuentas-manual'
  | 'medios/cuentas-copiar'
  | 'medios/generar'
  | 'medios/revision'
  | 'medios/detalle-tercero'
  | 'medios/totales-tercero'
  | 'medios/formato-tercero'
  | 'medios/documento'
  | 'medios/depurar-topes'
  | 'medios/depurar-cruce'
  | 'reprocesos'
  | 'cierres'
  | 'consolidacion'
  | 'config/parametros'
  | 'config/plan-cuentas'
  | 'config/terceros'
  | 'config/comprobantes'
  | 'config/centros'
  | 'config/renglones'
  | 'config/tipos-doc'
  | 'config/retenciones'
  | 'config/iva'
  | 'config/plantillas'
  | 'config/companias'
  | 'config/formatos'
  | 'config/especiales'
  | 'config/reclasificaciones'
  | 'admin/usuarios'
  | 'admin/bitacora'
  | 'admin/integraciones'
  | 'admin/reorganizacion';

interface NavItem {
  id: NavPage;
  label: string;
  icon: string;
}

interface NavSubgroup {
  label: string;
  icon: string;
  children: NavItem[];
}

interface NavGroup {
  id: string;
  label: string;
  icon: string;
  items: (NavItem | NavSubgroup)[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    id: 'movimientos',
    label: 'Movimientos',
    icon: '⊕',
    items: [
      { id: 'movimientos/captura', label: 'Captura directa', icon: '✎' },
      { id: 'movimientos/lotes', label: 'Lotes', icon: '⊞' },
      { id: 'movimientos/anulacion', label: 'Anulación', icon: '⊘' },
      { id: 'movimientos/importaciones', label: 'Importaciones', icon: '↓' },
      { id: 'movimientos/reembolsos', label: 'Reembolsos', icon: '$' },
    ],
  },
  {
    id: 'consultas',
    label: 'Consultas',
    icon: '⌕',
    items: [
      { id: 'consultas/documentos', label: 'Documentos', icon: '◻' },
      { id: 'consultas/mensual', label: 'Movimiento mensual', icon: '◻' },
      { id: 'consultas/saldos-anuales', label: 'Saldos anuales', icon: '◻' },
      { id: 'consultas/anual-cuenta', label: 'Anual por cuenta', icon: '◻' },
      { id: 'consultas/anual-tercero', label: 'Anual por tercero', icon: '◻' },
      { id: 'consultas/anual-centro', label: 'Anual por centro', icon: '◻' },
      { id: 'consultas/saldos-cuenta-centro', label: 'Saldos cuenta/centro', icon: '◻' },
      { id: 'consultas/documento-especifico', label: 'Documento específico', icon: '◻' },
      { id: 'consultas/comparativos', label: 'Comparativos', icon: '◻' },
    ],
  },
  {
    id: 'informes',
    label: 'Informes',
    icon: '⎙',
    items: [
      { id: 'informes/documentos', label: 'Informes 1–R', icon: '◻' },
    ],
  },
  {
    id: 'medios',
    label: 'Medios magnéticos',
    icon: '▤',
    items: [
      { id: 'medios/formatos', label: '1. Mantenimiento de formatos', icon: '◻' },
      { id: 'medios/conceptos', label: '2. Mantenimiento de conceptos', icon: '◻' },
      {
        label: '3. Asignación de cuentas', icon: '▸',
        children: [
          { id: 'medios/cuentas-manual', label: 'Manual por plan de cuentas', icon: '◻' },
          { id: 'medios/cuentas-copiar', label: 'Traer definiciones de otra compañía', icon: '◻' },
        ],
      },
      { id: 'medios/generar', label: '4. Generar medios', icon: '◻' },
      { id: 'medios/revision', label: '5. Revisión de medios', icon: '◻' },
      { id: 'medios/detalle-tercero', label: '6. Detalle por tercero', icon: '◻' },
      { id: 'medios/totales-tercero', label: '7. Totales por tercero', icon: '◻' },
      { id: 'medios/formato-tercero', label: '8. Formato por tercero', icon: '◻' },
      { id: 'medios/documento', label: '9. Medios por documento', icon: '◻' },
      { id: 'medios/depurar-topes', label: 'A. Depuración por topes', icon: '◻' },
      { id: 'medios/depurar-cruce', label: 'B. Cruce de terceros entre formatos', icon: '◻' },
    ],
  },
  {
    id: 'config',
    label: 'Configuración',
    icon: '⚙',
    items: [
      { id: 'config/parametros', label: 'Parámetros', icon: '◻' },
      { id: 'config/plan-cuentas', label: 'Plan de cuentas', icon: '◻' },
      { id: 'config/terceros', label: 'Terceros', icon: '◻' },
      { id: 'config/comprobantes', label: 'Comprobantes', icon: '◻' },
      { id: 'config/centros', label: 'Centros de costo', icon: '◻' },
      { id: 'config/renglones', label: 'Renglones de renta', icon: '◻' },
      { id: 'config/tipos-doc', label: 'Tipos de documento', icon: '◻' },
      { id: 'config/retenciones', label: 'Retenciones', icon: '◻' },
      { id: 'config/iva', label: 'IVA', icon: '◻' },
      { id: 'config/plantillas', label: 'Plantillas contables', icon: '◻' },
      { id: 'config/companias', label: 'Compañías', icon: '◻' },
      { id: 'config/formatos', label: 'Formatos documentales', icon: '◻' },
      { id: 'config/especiales', label: 'Especiales', icon: '◻' },
      { id: 'config/reclasificaciones', label: 'Reclasificaciones', icon: '◻' },
    ],
  },
  {
    id: 'admin',
    label: 'Administración',
    icon: '⊛',
    items: [
      { id: 'admin/usuarios', label: 'Usuarios y permisos', icon: '◻' },
      { id: 'admin/bitacora', label: 'Bitácora', icon: '◻' },
      { id: 'admin/integraciones', label: 'Integraciones', icon: '◻' },
      { id: 'admin/reorganizacion', label: 'Reorganización de datos', icon: '◻' },
    ],
  },
];

/** Trazos de los iconos de las opciones de primer nivel. */
const ICONOS: Record<string, string> = {
  dashboard: 'M3 11 12 3l9 8M5 10v10h5v-6h4v6h5V10',
  movimientos: 'M7 4 3 8l4 4M3 8h14M17 12l4 4-4 4M21 16H7',
  consultas: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14ZM21 21l-5-5',
  informes: 'M6 3h8l4 4v14H6V3ZM14 3v4h4M9 12h6M9 16h6',
  medios: 'M4 5h16v14H4V5ZM4 10h16M8 15h3',
  config: 'M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1M15 4v4M9 10v4M17 16v4',
  reprocesos: 'M4 12a8 8 0 0 1 14-5l2 2M20 4v5h-5M20 12a8 8 0 0 1-14 5l-2-2M4 20v-5h5',
  admin: 'M12 3 5 6v5c0 5 3 8 7 10 4-2 7-5 7-10V6l-7-3ZM9 12l2 2 4-4',
  cierres: 'M6 11h12v10H6V11ZM8 11V7a4 4 0 0 1 8 0v4',
  consolidacion: 'M12 3 3 8l9 5 9-5-9-5ZM3 13l9 5 9-5',
};

function Icono({ id }: { id: string }) {
  return (
    <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={ICONOS[id]} />
    </svg>
  );
}

function grupo(group: NavGroup): NavEntry {
  const sections: { title?: string; items: { id: string; label: string }[] }[] = [];
  let sueltas: { id: string; label: string }[] | null = null;
  for (const item of group.items) {
    if ('children' in item) {
      sections.push({ title: item.label, items: item.children });
      sueltas = null;
    } else {
      // Las opciones que siguen a un subgrupo van en un bloque nuevo sin subtítulo.
      if (!sueltas) sections.push({ items: (sueltas = []) });
      sueltas.push(item);
    }
  }
  return { type: 'group', id: group.id, label: group.label, icon: <Icono id={group.id} />, sections };
}

function opcion(id: NavPage, label: string): NavEntry {
  return { type: 'item', id, label, icon: <Icono id={id} /> };
}

/** Mismo orden del menú anterior. */
const ENTRADAS: NavEntry[] = [
  opcion('dashboard', 'Inicio'),
  ...NAV_GROUPS.filter(group => group.id !== 'admin').map(grupo),
  opcion('reprocesos', 'Reprocesos y auditoría'),
  ...NAV_GROUPS.filter(group => group.id === 'admin').map(grupo),
  opcion('cierres', 'Cierres'),
  opcion('consolidacion', 'Consolidación'),
];

/** Título de respaldo para las pantallas que no declaran el suyo. */
const ETIQUETAS = new Map<string, string>(
  ENTRADAS.flatMap(entry =>
    entry.type === 'group'
      ? entry.sections.flatMap(section => section.items.map(item => [item.id, item.label] as [string, string]))
      : entry.type === 'item' ? [[entry.id, entry.label] as [string, string]] : [],
  ),
);

interface ShellProps {
  currentPage: NavPage;
  onNavigate: (page: NavPage) => void;
  compania: CompaniaSesion;
  onChangeCompany: () => void;
  children: ReactNode;
  badgeAlerts?: number;
}

export default function Shell({ currentPage, onNavigate, compania, onChangeCompany, children, badgeAlerts = 0 }: ShellProps) {
  const moduleUser = useModuleUser();
  const [collapsed, toggleCollapsed] = useCollapsedPreference();
  const [menuOpen, setMenuOpen] = useState(false);
  const [showNotif, setShowNotif] = useState(false);
  const [ranura, setRanura] = useState<HTMLDivElement | null>(null);

  const periodoLabel = `${PERIODO.nombre}`;
  // Los informes comparten una sola opción de menú.
  const activeId = currentPage.startsWith('informes/') ? 'informes/documentos' : currentPage;

  return (
    <div className="flex h-screen overflow-hidden bg-[#F7F7F7] font-sans">
      <FortunerSidebar
        moduleName="Contabilidad"
        areaMarkerSrc={`${import.meta.env.BASE_URL}areas/financiera.svg`}
        context={[
          { label: 'Compañía', value: `${compania.codigo} · ${compania.nombre}` },
          { label: 'Periodo', value: `${periodoLabel} · ${PERIODO.estado}` },
        ]}
        contextTitle={`NIT: ${compania.nit || 'No registrado'}\nCambiar compañía`}
        onContextClick={onChangeCompany}
        entries={ENTRADAS}
        activeId={activeId}
        onNavigate={id => onNavigate(id as NavPage)}
        user={{ name: moduleUser.name, detail: `${moduleUser.code}${moduleUser.administrator ? ' · Administrador' : ''}` }}
        userTitle={moduleUser.name}
        collapsed={collapsed}
        onToggleCollapsed={toggleCollapsed}
        mobileOpen={menuOpen}
        onCloseMobile={() => setMenuOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <FortunerMobileBar onOpenMenu={() => setMenuOpen(true)} />

        {/* Cabecera de contenido: título de la pantalla y sus acciones */}
        <header className="relative z-20 flex shrink-0 items-center justify-between gap-3 border-b border-[#E6E9EC] px-4 py-3 md:px-9">
          <div className="min-w-0 flex-1">
            <div ref={setRanura} className="peer" />
            <p className="hidden text-[22px] font-semibold leading-tight text-[#002D49] peer-empty:block sm:text-[26px]">
              {ETIQUETAS.get(activeId)}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2.5">
            {/* Buscador existente */}
            <div className="relative hidden w-80 xl:block">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8A97A3]">⌕</span>
              <input
                type="text"
                aria-label="Buscar cuenta, documento, tercero"
                placeholder="Buscar cuenta, documento, tercero..."
                className="h-12 w-full rounded-[14px] border-[1.5px] border-[#DFE2E5] bg-white pl-10 pr-3 text-[13px] text-[#002D49] placeholder:text-[#8A97A3]"
              />
            </div>

            {/* Notificaciones */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowNotif(v => !v)}
                aria-label="Notificaciones"
                aria-expanded={showNotif}
                className="relative flex h-11 w-11 items-center justify-center rounded-xl border border-[#E6E9EC] bg-white transition-colors hover:bg-[#F7F7F7]"
              >
                <span className="text-base">🔔</span>
                {badgeAlerts > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-600 text-[10px] font-bold text-white">
                    {badgeAlerts}
                  </span>
                )}
              </button>
              {showNotif && (
              <div className="absolute right-0 top-14 z-50 w-80 max-w-[calc(100vw-2rem)] rounded-[14px] border border-[#E6E9EC] bg-white text-[#002D49] shadow-[0_20px_40px_-16px_rgba(0,45,73,.45)]">
                <div className="border-b border-gray-100 px-4 py-3">
                  <span className="text-sm font-semibold text-gray-800">Notificaciones</span>
                </div>
                <div className="max-h-60 overflow-y-auto py-1">
                  <div className="border-b border-gray-50 px-4 py-2.5 hover:bg-gray-50">
                    <div className="text-xs font-medium text-red-600">Lote NOM2 tiene 2 errores</div>
                    <div className="mt-0.5 text-xs text-gray-400">Hace 2 horas</div>
                  </div>
                  <div className="border-b border-gray-50 px-4 py-2.5 hover:bg-gray-50">
                    <div className="text-xs font-medium text-amber-600">Lote DEP-01 pendiente de aprobación</div>
                    <div className="mt-0.5 text-xs text-gray-400">Hace 3 días</div>
                  </div>
                  <div className="px-4 py-2.5 hover:bg-gray-50">
                    <div className="text-xs font-medium text-blue-600">Retenciones sin acumular en feb 2026</div>
                    <div className="mt-0.5 text-xs text-gray-400">Hoy</div>
                  </div>
                </div>
              </div>
            )}
            </div>

            {/* Asistente contable */}
            <BotChat
              compania={compania}
              periodo={`${PERIODO.anio} · ${periodoLabel}`}
              usuario={moduleUser.name}
            />
          </div>
        </header>

        {/* Solo esta zona se desplaza */}
        <main className="fx-contenido min-h-0 flex-1 overflow-auto">
          <RanuraTitulo.Provider value={ranura}>{children}</RanuraTitulo.Provider>
        </main>
      </div>

      {showNotif && (
        <div className="fixed inset-0 z-10" onClick={() => setShowNotif(false)} />
      )}
    </div>
  );
}
