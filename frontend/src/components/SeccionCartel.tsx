import { Link } from "react-router";
import type { Escenario } from "../types/Festival";
import type { Horario } from "../types/Horario";
import ActuacionDelCartel from "./ActuacionDelCartel";
import BotonFavorito from "./BotonFavorito";

type SeccionCartelProps = {
  horario: Horario;
  escenarios: Escenario[];
  haySesion: boolean; // hace falta para los favoritos y la ruta
  onRuta: (id: number, enRuta: boolean) => void;
};

// Quién toca en el festival y a qué hora
function SeccionCartel({
  horario,
  escenarios,
  haySesion,
  onRuta,
}: SeccionCartelProps) {
  return (
    <section className="mt-10">
      <h2 className="text-xl font-semibold">Artistas</h2>
      {haySesion ? (
        <p className="mt-2 text-slate-700">
          Añade a tu ruta las actuaciones que quieras ver.{" "}
          <Link to="/mi-ruta" className="text-orange-800 underline">
            Ver mi ruta
          </Link>
        </p>
      ) : (
        <p className="mt-2 text-slate-700">
          <Link to="/entrar" className="text-orange-800 underline">
            Entra en tu cuenta
          </Link>{" "}
          para marcar favoritos y montar tu ruta.
        </p>
      )}
      <ul className="mt-4 space-y-3">
        {horario.artistas.map((artista) => (
          <li
            key={artista.id}
            className="rounded-md border border-slate-200 bg-white p-4"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="font-semibold">{artista.nombre}</h3>
                <p className="text-slate-700">
                  {artista.generos.map((g) => g.nombre).join(", ")}
                </p>
              </div>
              {haySesion && (
                <BotonFavorito
                  tipo="artista"
                  id={artista.id}
                  nombre={artista.nombre}
                  favorito={artista.favorito}
                />
              )}
            </div>
            <ul className="mt-3 space-y-3 border-t border-slate-200 pt-3">
              {horario.actuaciones
                .filter((a) => a.artista_id === artista.id)
                .map((a) => (
                  <ActuacionDelCartel
                    key={a.id}
                    actuacion={a}
                    escenario={
                      escenarios.find((e) => e.id === a.escenario_id)?.nombre ?? ""
                    }
                    haySesion={haySesion}
                    onRuta={onRuta}
                  />
                ))}
            </ul>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default SeccionCartel;
