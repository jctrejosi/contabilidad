/**
 * FortunerSidebar: barra lateral del diseño Fortuner (revisión 3, diciembre 2026).
 *
 *   ┌──────────────┐
 *   │ LOGO         │  bloque de marca (+ nombre del módulo con la pieza de su área)
 *   │ ● Contexto   │  sucursal / compañía / periodo
 *   │ ▣ Inicio     │  navegación: opciones sueltas y grupos en acordeón
 *   │ Grupo      ▾ │
 *   │ [UD] Usuario │  pie: usuario (cerrar sesión) y "Contraer menú"
 *   └──────────────┘
 *
 * Incluye: modo contraído (84 px, solo íconos; los grupos abren un panel flotante),
 * panel deslizable en celular (<768 px) y la franja superior <FortunerMobileBar />.
 *
 * Es solo presentación: recibe los datos de navegación y los callbacks del módulo.
 * No hace llamadas a la API ni toca la sesión.
 *
 * Compatibilidad: React 18/19 y Tailwind v3 o v4 (solo utilidades clásicas y valores
 * arbitrarios entre corchetes). Los iconos llegan como ReactNode (lucide-react u otro).
 *
 * Uso típico en el diseño base del módulo:
 *
 *   <div className="flex h-screen overflow-hidden bg-[#F7F7F7]">
 *     <FortunerSidebar ... mobileOpen={open} onCloseMobile={() => setOpen(false)} />
 *     <div className="flex min-w-0 flex-1 flex-col overflow-y-auto">
 *       <FortunerMobileBar onOpenMenu={() => setOpen(true)} />
 *       <main className="px-4 py-6 sm:px-9">…cabecera de contenido y pantalla…</main>
 *     </div>
 *   </div>
 */
import { useEffect, useRef, useState, type ReactNode } from "react";

// ─── Tipos ──────────────────────────────────────────────────────────────────

export interface NavItem {
  id: string;
  label: string;
  icon?: ReactNode;
}

/** Bloque de opciones dentro de un grupo. `title` es el subtítulo de un subgrupo. */
export interface NavSection {
  title?: string;
  items: NavItem[];
}

export interface NavGroup {
  id: string;
  label: string;
  icon?: ReactNode;
  sections: NavSection[];
}

export type NavEntry =
  | ({ type: "item" } & NavItem)
  | ({ type: "group" } & NavGroup)
  /** Título fijo que separa bloques de opciones sueltas (p. ej. "Herramientas"). */
  | { type: "heading"; label: string };

export interface ContextLine {
  label: string;
  value: string;
}

export interface SidebarUser {
  name: string;
  detail?: string;
}

export interface FortunerSidebarProps {
  /** Nombre del módulo bajo el logo. Omitir en el catálogo de Fortuner. */
  moduleName?: string;
  /** Pieza del área del módulo: ruta a areas/<área>.svg. */
  areaMarkerSrc?: string;
  context?: ContextLine[];
  /** Acción que ya tenga el contexto (p. ej. cambiar compañía). */
  onContextClick?: () => void;
  /** Texto extra del `title` de la tarjeta (acción y datos secundarios). */
  contextTitle?: string;
  entries: NavEntry[];
  /** id de la pantalla actual (de una opción, no de un grupo). */
  activeId: string;
  onNavigate: (id: string) => void;
  user?: SidebarUser;
  onUserClick?: () => void;
  userTitle?: string;
  collapsed: boolean;
  onToggleCollapsed: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  logoSrc?: string;
  isotypeSrc?: string;
}

// ─── Constantes de marca ────────────────────────────────────────────────────

const BASE = (import.meta as unknown as { env?: { BASE_URL?: string } }).env?.BASE_URL ?? "/";
const BRAND_LOGO = `${BASE}fortuner-logo-oscuro.png`;
const BRAND_ISOTYPE = `${BASE}fortuner-isotipo.png`;

export const SIDEBAR_BACKGROUND =
  "radial-gradient(420px 300px at 100% 0%, rgba(31,206,196,.16), transparent 70%), " +
  "radial-gradient(380px 320px at 0% 100%, rgba(15,112,252,.24), transparent 70%), " +
  "linear-gradient(170deg, #003760, #002D49)";

/** Guarda el estado contraído entre visitas (sin romper si no hay almacenamiento). */
export function useCollapsedPreference(key = "fortuner.sidebar.collapsed"): [boolean, () => void] {
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return window.localStorage.getItem(key) === "1";
    } catch {
      return false;
    }
  });
  const toggle = () =>
    setCollapsed((value) => {
      try {
        window.localStorage.setItem(key, value ? "0" : "1");
      } catch {
        // sin almacenamiento local: solo dura en esta pestaña
      }
      return !value;
    });
  return [collapsed, toggle];
}

function itemsOf(group: NavGroup): NavItem[] {
  return group.sections.flatMap((section) => section.items);
}

function initialsOf(name: string): string {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() || "?"
  );
}

const Chevron = ({ open, className = "" }: { open: boolean; className?: string }) => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={`flex-shrink-0 transition-transform ${open ? "rotate-180" : ""} ${className}`}
  >
    <path d="m6 9 6 6 6-6" />
  </svg>
);

/** Posición del panel flotante: junto al grupo, subiendo lo necesario para que quepa. */
function flyoutBox(anchor: number, group: NavGroup) {
  const wanted = Math.min(itemsOf(group).length * 36 + 60, window.innerHeight * 0.7);
  return { top: Math.max(12, Math.min(anchor, window.innerHeight - wanted - 12)) };
}

// ─── Barra lateral ──────────────────────────────────────────────────────────

export default function FortunerSidebar({
  moduleName,
  areaMarkerSrc,
  context = [],
  onContextClick,
  contextTitle,
  entries,
  activeId,
  onNavigate,
  user,
  onUserClick,
  userTitle,
  collapsed,
  onToggleCollapsed,
  mobileOpen,
  onCloseMobile,
  logoSrc = BRAND_LOGO,
  isotypeSrc = BRAND_ISOTYPE,
}: FortunerSidebarProps) {
  const narrow = collapsed && !mobileOpen; // en celular el panel siempre va completo
  const activeGroupId = entries.find(
    (e): e is { type: "group" } & NavGroup => e.type === "group" && itemsOf(e).some((i) => i.id === activeId),
  )?.id;
  const [openGroup, setOpenGroup] = useState<string | undefined>(activeGroupId);
  const [flyout, setFlyout] = useState<{ id: string; top: number } | null>(null);
  const flyoutRef = useRef<HTMLDivElement>(null);

  // Al cambiar de pantalla, el grupo que la contiene queda abierto.
  useEffect(() => {
    if (activeGroupId) setOpenGroup(activeGroupId);
  }, [activeGroupId]);

  // Escape cierra el panel deslizable (celular) o el panel flotante.
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setFlyout(null);
      onCloseMobile();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onCloseMobile]);

  // Clic afuera cierra el panel flotante.
  useEffect(() => {
    if (!flyout) return;
    function onDown(event: MouseEvent) {
      const target = event.target as HTMLElement;
      if (flyoutRef.current?.contains(target) || target.closest(`[data-group-trigger="${flyout?.id}"]`)) return;
      setFlyout(null);
    }
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [flyout]);

  useEffect(() => {
    if (!narrow) setFlyout(null);
  }, [narrow]);

  function go(id: string) {
    setFlyout(null);
    onNavigate(id);
    onCloseMobile();
  }

  const itemClass = (active: boolean, indent = false) =>
    `relative my-px flex w-full items-center gap-[13px] whitespace-nowrap rounded-[10px] text-left transition-colors ${
      narrow ? "justify-center py-[11px]" : indent ? "py-2 pl-[44px] pr-3 text-[13.5px]" : "px-3 py-2.5 text-sm"
    } ${active ? "bg-white/10 font-semibold text-white" : "font-medium text-white/75 hover:bg-white/[.06] hover:text-white"}`;
  const activeBar = <span className="absolute -left-3 bottom-[9px] top-[9px] w-1 rounded-r bg-gradient-to-b from-[#21CC93] to-[#33B1FF]" />;
  const iconBox = (icon: ReactNode, active: boolean) =>
    icon ? <span className={`flex h-[19px] w-[19px] flex-shrink-0 items-center justify-center ${active ? "text-[#21CC93]" : ""}`}>{icon}</span> : null;

  const flyoutGroup = flyout ? (entries.find((e) => e.type === "group" && e.id === flyout.id) as NavGroup | undefined) : undefined;

  return (
    <>
      {mobileOpen && <div aria-hidden="true" onClick={onCloseMobile} className="fixed inset-0 z-30 bg-[#002D49]/[.45] md:hidden" />}
      <aside
        aria-label="Menú principal"
        style={{ background: SIDEBAR_BACKGROUND }}
        className={`fixed inset-y-0 left-0 z-40 flex w-[280px] flex-col overflow-hidden text-white transition-transform duration-200 md:static md:z-auto md:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        } ${narrow ? "md:w-[84px]" : "md:w-[272px]"}`}
      >
        <img src={isotypeSrc} alt="" aria-hidden="true" className="pointer-events-none absolute -right-[70px] bottom-[90px] w-[230px] select-none opacity-[.06]" />

        {/* Marca */}
        <div className={`flex-shrink-0 ${narrow ? "flex h-[84px] items-center justify-center" : "px-[22px] pb-3 pt-6"}`}>
          {narrow ? (
            <img src={isotypeSrc} alt="Fortuner" className="w-[34px]" />
          ) : (
            <>
              <img src={logoSrc} alt="Fortuner Software Empresarial" width={1400} height={264} className="h-auto w-[196px]" />
              {moduleName && (
                <div className="mt-3 flex items-center gap-2 text-[15px] font-semibold">
                  {areaMarkerSrc && <img src={areaMarkerSrc} alt="" className="max-h-[18px] max-w-[18px]" />}
                  {moduleName}
                </div>
              )}
            </>
          )}
        </div>

        {/* Contexto */}
        {context.length > 0 && (
          <button
            type="button"
            onClick={onContextClick}
            disabled={!onContextClick}
            title={[...context.map((c) => `${c.label}: ${c.value}`), contextTitle].filter(Boolean).join("\n")}
            className={`relative mb-3.5 flex flex-shrink-0 items-start gap-2.5 rounded-xl border border-white/10 bg-white/[.07] text-left enabled:hover:bg-white/[.11] ${
              narrow ? "mx-3.5 justify-center py-3" : "mx-4 px-3 py-2.5"
            }`}
          >
            <span className="mt-[5px] h-2 w-2 flex-shrink-0 rounded-full bg-[#21CC93] shadow-[0_0_0_3px_rgba(33,204,147,.25)]" />
            {!narrow && (
              <span className="grid min-w-0 gap-1.5">
                {context.map((c) => (
                  <span key={c.label} className="min-w-0">
                    <span className="block text-[11.5px] text-white/60">{c.label}</span>
                    <span className="block truncate text-[13px] font-semibold">{c.value}</span>
                  </span>
                ))}
              </span>
            )}
          </button>
        )}

        {/* Navegación */}
        <nav className="relative flex-1 overflow-y-auto px-3 pb-3 [scrollbar-width:none]">
          {entries.map((entry, index) => {
            if (entry.type === "heading") {
              return narrow ? (
                <div key={`h${index}`} className="mx-3 my-3 h-px bg-white/10" />
              ) : (
                <h3 key={`h${index}`} className="mx-3 mb-1.5 mt-[18px] text-xs font-medium text-white/50">
                  {entry.label}
                </h3>
              );
            }
            if (entry.type === "item") {
              const active = entry.id === activeId;
              return (
                <button
                  key={entry.id}
                  type="button"
                  title={narrow ? entry.label : undefined}
                  aria-current={active ? "page" : undefined}
                  onClick={() => go(entry.id)}
                  className={itemClass(active)}
                >
                  {active && activeBar}
                  {iconBox(entry.icon, active)}
                  {!narrow && entry.label}
                </button>
              );
            }
            const groupActive = entry.id === activeGroupId;
            const open = !narrow && openGroup === entry.id;
            return (
              <div key={entry.id}>
                <button
                  type="button"
                  data-group-trigger={entry.id}
                  title={narrow ? entry.label : undefined}
                  aria-expanded={narrow ? flyout?.id === entry.id : open}
                  onClick={(event) => {
                    if (narrow) {
                      const top = (event.currentTarget as HTMLElement).getBoundingClientRect().top;
                      setFlyout((f) => (f?.id === entry.id ? null : { id: entry.id, top }));
                    } else {
                      setOpenGroup((g) => (g === entry.id ? undefined : entry.id));
                    }
                  }}
                  className={itemClass(groupActive && narrow)}
                >
                  {groupActive && (narrow || !open) && activeBar}
                  {iconBox(entry.icon, groupActive)}
                  {!narrow && (
                    <>
                      <span className={groupActive ? "font-semibold text-white" : ""}>{entry.label}</span>
                      <Chevron open={open} className="ml-auto text-white/50" />
                    </>
                  )}
                </button>
                {open &&
                  entry.sections.map((section, s) => (
                    <div key={section.title ?? s}>
                      {section.title && <p className="mb-0.5 ml-[44px] mt-2 text-[11.5px] font-medium text-white/45">{section.title}</p>}
                      {section.items.map((item) => {
                        const active = item.id === activeId;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            aria-current={active ? "page" : undefined}
                            onClick={() => go(item.id)}
                            className={itemClass(active, true)}
                          >
                            {active && activeBar}
                            {item.label}
                          </button>
                        );
                      })}
                    </div>
                  ))}
              </div>
            );
          })}
        </nav>

        {/* Pie */}
        <div className="relative grid flex-shrink-0 gap-1.5 border-t border-white/[.08] p-3">
          {user && (
            <button
              type="button"
              onClick={onUserClick}
              disabled={!onUserClick}
              title={userTitle ?? "Cerrar sesión"}
              className={`flex w-full items-center gap-[11px] rounded-xl p-2 text-left transition-colors enabled:hover:bg-white/10 ${narrow ? "justify-center" : "bg-white/[.06]"}`}
            >
              <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-[10px] bg-gradient-to-br from-[#21CC93] to-[#0F70FC] text-[13px] font-semibold">
                {initialsOf(user.name)}
              </span>
              {!narrow && (
                <span className="min-w-0">
                  <span className="block truncate text-[13px] font-semibold">{user.name}</span>
                  {user.detail && <span className="block text-[11.5px] text-white/60">{user.detail}</span>}
                </span>
              )}
            </button>
          )}
          <button
            type="button"
            onClick={onToggleCollapsed}
            aria-label={collapsed ? "Expandir menú" : "Contraer menú"}
            className={`hidden items-center gap-2.5 rounded-[10px] px-3 py-[9px] text-[13px] text-white/60 transition-colors hover:bg-white/[.06] hover:text-white md:flex ${narrow ? "justify-center" : ""}`}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={narrow ? "rotate-180" : ""}>
              <path d="m11 17-5-5 5-5" />
              <path d="m18 17-5-5 5-5" />
            </svg>
            {!narrow && "Contraer menú"}
          </button>
        </div>
      </aside>

      {/* Panel flotante de un grupo con la barra contraída */}
      {flyoutGroup && flyout && (
        <div
          ref={flyoutRef}
          role="menu"
          aria-label={flyoutGroup.label}
          style={{ ...flyoutBox(flyout.top, flyoutGroup), left: 92 }}
          className="fixed z-50 max-h-[70vh] w-[260px] overflow-y-auto rounded-[14px] border border-[#E6E9EC] bg-white p-2.5 text-[#002D49] shadow-[0_20px_40px_-16px_rgba(0,45,73,.45)]"
        >
          <p className="px-2 pb-1.5 pt-1 text-xs font-semibold text-[#8A97A3]">{flyoutGroup.label}</p>
          {flyoutGroup.sections.map((section, s) => (
            <div key={section.title ?? s}>
              {section.title && <p className="px-2 pb-0.5 pt-2 text-[11.5px] font-medium text-[#8A97A3]">{section.title}</p>}
              {section.items.map((item) => {
                const active = item.id === activeId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="menuitem"
                    onClick={() => go(item.id)}
                    className={`flex min-h-9 w-full items-center rounded-lg px-2.5 py-1.5 text-left text-[13.5px] hover:bg-[#F7F7F7] ${
                      active ? "font-semibold text-[#0F70FC]" : "font-medium"
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      )}
    </>
  );
}

/** Franja superior en celular (<768 px): abre la barra lateral como panel. */
export function FortunerMobileBar({ onOpenMenu, logoSrc = BRAND_LOGO, trailing }: { onOpenMenu: () => void; logoSrc?: string; trailing?: ReactNode }) {
  return (
    <div
      style={{ background: "linear-gradient(120deg, #003760, #002D49)" }}
      className="sticky top-0 z-20 flex flex-shrink-0 items-center justify-between px-4 py-3 text-white md:hidden"
    >
      <button type="button" onClick={onOpenMenu} aria-label="Abrir menú" className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-white/10">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <path d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>
      <img src={logoSrc} alt="Fortuner" width={1400} height={264} className="h-auto w-[150px]" />
      {trailing ?? <span className="w-10" />}
    </div>
  );
}
