import { Link } from "react-router";
import type { Festival } from "../types/Festival";
import { acentoDeFestival } from "../utils/colores";
import { formatearFechas } from "../utils/fechas";
import BotonFavorito from "./BotonFavorito";
import SelloFestival from "./SelloFestival";

type FilaFestivalProps = {
  festival: Festival;
  haySesion: boolean; // hace falta para marcarlo como favorito
  onFavorito?: (favorito: boolean) => void;
};

// Un festival en una lista, cuando no hace falta el cartel entero
function FilaFestival({ festival, haySesion, onFavorito }: FilaFestivalProps) {
  const { id, nombre, fecha_inicio, fecha_fin, lugar, favorito } = festival;
  return (
    <li
      className="group relative flex gap-4 p-4 hover:bg-pastel/25"
      style={acentoDeFestival(id)}
    >
      <div className="hidden sm:block">
        <SelloFestival id={id} />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <h3 className="titular text-2xl">
            <Link
              to={`/festivales/${id}`}
              className="enlace-tarjeta group-hover:underline"
            >
              {nombre}
            </Link>
          </h3>
          {haySesion && (
            <div className="relative z-10">
              <BotonFavorito
                tipo="festival"
                id={id}
                nombre={nombre}
                favorito={favorito}
                onCambio={onFavorito}
              />
            </div>
          )}
        </div>
        <p className="text-slate-700">
          {formatearFechas(fecha_inicio, fecha_fin)}, {lugar}
        </p>
      </div>
    </li>
  );
}

export default FilaFestival;
