import { createContext, useContext, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

/** Hueco de la cabecera de contenido donde el diseño base recibe el título. */
export const RanuraTitulo = createContext<HTMLElement | null>(null);

/**
 * Título de una pantalla. Dentro del diseño base se dibuja en la cabecera de
 * contenido (guía 7.4); fuera de él queda en su sitio.
 */
export default function TituloPantalla({ children, ruta }: { children: ReactNode; ruta?: ReactNode }) {
  const ranura = useContext(RanuraTitulo);
  const titulo = (
    <div className="min-w-0">
      {ruta && <p className="text-[12px] leading-tight text-[#8A97A3]">{ruta}</p>}
      <h1 className="text-[22px] font-semibold leading-tight text-[#002D49] sm:text-[26px]">{children}</h1>
    </div>
  );
  return ranura ? createPortal(titulo, ranura) : titulo;
}
