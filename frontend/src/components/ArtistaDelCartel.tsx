import { useState } from "react";
import type { ArtistaDelCartel as Artista } from "../types/Artista";
import type { Escenario } from "../types/Festival";
import type { ActuacionConRuta } from "../types/Horario";
import { colorDeEscenario } from "../utils/colores";
import { formatearDia } from "../utils/fechas";
import BotonFavorito from "./BotonFavorito";
import BotonRuta from "./BotonRuta";

type ArtistaDelCartelProps = {
  artista: Artista;
  actuaciones: ActuacionConRuta[]; // las suyas en este festival
  escenarios: Escenario[];
  haySesion: boolean;
  onRuta: (id: number, enRuta: boolean) => void;
};

// Un artista del festival: cuándo toca, y arriba a la derecha sus botones
function ArtistaDelCartel({
  artista,
  actuaciones,
  escenarios,
  haySesion,
  onRuta,
}: ArtistaDelCartelProps) {
  const [aviso, setAviso] = useState("");
  // Lo normal es que toque una vez. Si toca más, cada hora lleva su botón al lado.
  const unica = actuaciones.length === 1 ? actuaciones[0] : null;

  return (
    <li className="p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="titular text-2xl">{artista.nombre}</h3>
          <p className="text-slate-700">
            {artista.generos.map((g) => g.nombre).join(", ")}
          </p>
        </div>
        {haySesion && (
          <div className="flex shrink-0 flex-col items-end gap-2 sm:flex-row">
            {unica && (
              <BotonRuta actuacion={unica} onRuta={onRuta} onAviso={setAviso} />
            )}
            <BotonFavorito
              tipo="artista"
              id={artista.id}
              nombre={artista.nombre}
              favorito={artista.favorito}
            />
          </div>
        )}
      </div>
      <ul className="mt-2 space-y-2">
        {actuaciones.map((a) => (
          <li key={a.id} className="flex items-start justify-between gap-3">
            <p>
              {formatearDia(a.dia)}, de {a.hora_inicio} a {a.hora_fin},{" "}
              <span
                className="inline-block px-1.5 font-medium"
                style={{ backgroundColor: colorDeEscenario(escenarios, a.escenario_id) }}
              >
                {escenarios.find((e) => e.id === a.escenario_id)?.nombre}
              </span>
            </p>
            {haySesion && !unica && (
              <BotonRuta actuacion={a} onRuta={onRuta} onAviso={setAviso} />
            )}
          </li>
        ))}
      </ul>
      <p role="status" className="text-red-800">
        {aviso}
      </p>
    </li>
  );
}

export default ArtistaDelCartel;
