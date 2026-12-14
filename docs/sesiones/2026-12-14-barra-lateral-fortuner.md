# Barra lateral Fortuner (revisión 3 de la guía)

Fecha: 14 de diciembre de 2026. Rama: `master`.
Referencia: `Fortuner27/GUIA_REDISENO_MODULOS.md`, secciones 7.1 a 7.5.
Cambio solo visual: no se tocaron rutas, API, autenticación ni lógica.

## Qué quedó

| Parte | Archivos (`Interface_web/`) | Detalle |
| --- | --- | --- |
| Barra lateral | `src/components/FortunerSidebar.tsx`, `Shell.tsx` | Plantilla de la guía. Logo, "Contabilidad" con la pieza financiera, tarjeta de contexto (compañía y periodo; al pulsarla cambia de compañía), menú en acordeón, usuario y "Contraer menú". |
| Cabecera de contenido | `Shell.tsx`, `TituloPantalla.tsx` | Título a la izquierda; buscador (desde 1280 px), notificaciones y asistente a la derecha. |
| Títulos | 45 pantallas en `src/pages/` | Cada `<h1>` pasó a `<TituloPantalla>`, con la ruta "Grupo / Pantalla" cuando la tenía. El título se escribe en la pantalla y se dibuja en la cabecera. |
| Marca | `public/areas/financiera.svg`, `public/fortuner-favicon.png`, `index.html` | Favicon de la guía. |
| Celular | `src/index.css`, `PlanCuentas.tsx`, `Terceros.tsx` | Franja con ☰, panel de 280 px, rejillas y encabezados que se ajustan al ancho. |

Para agregar una pantalla: añadirla en `NAV_GROUPS` (`Shell.tsx`) y usar
`<TituloPantalla>` para su título.

## Diferencias con la guía o la plantilla

- Orden del menú anterior, sin grupo "Herramientas": Reprocesos, Cierres y
  Consolidación son opciones sueltas y Administración es un grupo.
- El módulo no tiene cerrar sesión ni ayuda, así que no se agregaron; la tarjeta
  de usuario no es pulsable.
- Inicio conserva el nombre de la compañía como título, sin fecha ni saludo.
- En la plantilla: `title` de la tarjeta de contexto con NIT, tarjeta de usuario
  desactivada sin acción y panel flotante que no se sale por abajo. Las medidas,
  colores y letras no cambiaron.

## Verificación

- `npm run build`, `tsc --noEmit`, `test:parametros` (5/5), `git diff --check` y
  `barrido.py` sin hallazgos.
- Navegador con API simulada (casi todas las consultas respondían con error, así
  que las pantallas se vieron sin datos):
  - 1440 px: las 49 opciones del menú navegan, se marcan como activas y muestran un
    solo título.
  - Barra contraída: paneles de grupo dentro de la pantalla, cierre con Escape,
    preferencia guardada.
  - 375 px: panel lateral abre y cierra al elegir; la página no se desplaza en
    horizontal.

## Pendiente

- Probar desde el catálogo de Fortuner con datos reales de Advantage.
- A 375 px, el contenido de Formatos documentales (lienzo de 595 px),
  Reclasificaciones (dos columnas fijas) y Plan de cuentas (tabla) sigue más
  ancho que la pantalla.
- Actualizar el registro de la sección 15 de la guía.
