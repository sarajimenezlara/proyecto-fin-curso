import type { CSSProperties, ReactNode } from "react";
import type { Festival } from "../types/Festival";
import { coloresDeFestival } from "../utils/colores";
import { formatearFechas } from "../utils/fechas";
import Motivo from "./Motivo";

type PosterFestivalProps = {
  festival: Festival;
  titulo: ReactNode; // el nombre, dentro del h1 o h3 que toque
  accion?: ReactNode; // arriba a la derecha
  children?: ReactNode;
};

// El cartel de un festival: sus fechas y su nombre, con su color y su dibujo
function PosterFestival({ festival, titulo, accion, children }: PosterFestivalProps) {
  const { fondo, claro } = coloresDeFestival(festival.id);
  // Dentro del cartel, los botones van en su tono claro
  const colores = {
    backgroundColor: fondo,
    "--acento": claro,
    "--sobre-acento": fondo,
  } as CSSProperties;
  return (
    <div className="relative overflow-hidden text-white" style={colores}>
      <div className="flex min-h-64 flex-col p-5 sm:w-3/5 sm:p-8">
        {/* En el móvil deja sitio al botón de la esquina */}
        <p
          className={`titular text-xl sm:pr-0 sm:text-2xl ${accion ? "pr-44" : ""}`}
          style={{ color: claro }}
        >
          {formatearFechas(festival.fecha_inicio, festival.fecha_fin)}
        </p>
        <div className="mb-3 mt-auto pt-8">{titulo}</div>
        <p className="font-medium">{festival.lugar}</p>
        <p className="font-medium">{festival.tipo_musica}</p>
        {children}
      </div>
      <div
        className="h-24 sm:absolute sm:inset-y-0 sm:right-0 sm:h-auto sm:w-[36%]"
        style={{ color: claro }}
      >
        <Motivo
          id={festival.id}
          className="size-full origin-bottom-right transition-transform duration-300 group-hover:scale-110 motion-reduce:transition-none"
        />
      </div>
      {/* El borde del color del fondo lo separa del dibujo */}
      {accion && (
        <div
          className="absolute right-3 top-3 z-10 rounded-md p-1"
          style={{ backgroundColor: fondo }}
        >
          {accion}
        </div>
      )}
    </div>
  );
}

export default PosterFestival;
