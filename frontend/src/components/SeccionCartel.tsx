import { Link } from "react-router";
import type { Escenario } from "../types/Festival";
import type { Horario } from "../types/Horario";
import ArtistaDelCartel from "./ArtistaDelCartel";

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
          <ArtistaDelCartel
            key={artista.id}
            artista={artista}
            actuaciones={horario.actuaciones.filter((a) => a.artista_id === artista.id)}
            escenarios={escenarios}
            haySesion={haySesion}
            onRuta={onRuta}
          />
        ))}
      </ul>
    </section>
  );
}

export default SeccionCartel;
