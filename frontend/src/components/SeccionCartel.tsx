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
    <section id="artistas" className="mt-12 scroll-mt-6">
      <h2 className="titular text-3xl">Artistas</h2>
      {haySesion ? (
        <p className="mt-2 text-slate-700">
          Añade a tu ruta las actuaciones que quieras ver.{" "}
          <Link to="/mi-ruta" className="enlace">
            Ver mi ruta
          </Link>
        </p>
      ) : (
        <p className="mt-2 text-slate-700">
          <Link to="/entrar" className="enlace">
            Entra en tu cuenta
          </Link>{" "}
          para marcar favoritos y montar tu ruta.
        </p>
      )}
      <ul className="mt-4 divide-y divide-slate-200 bg-white">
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
