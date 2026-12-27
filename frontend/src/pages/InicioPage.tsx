import { useEffect, useState } from "react";
import { Link } from "react-router";
import BotonFavorito from "../components/BotonFavorito";
import FilaFestival from "../components/FilaFestival";
import MensajeError from "../components/MensajeError";
import PosterFestival from "../components/PosterFestival";
import TusFestivales from "../components/TusFestivales";
import { mensajeDeError } from "../services/api";
import { getFestivales } from "../services/festivalesApi";
import type { Festival } from "../types/Festival";
import type { Usuario } from "../types/Usuario";

// Página principal: la ve todo el mundo, con cuenta o sin ella
function InicioPage({ usuario }: { usuario: Usuario | null }) {
  const [festivales, setFestivales] = useState<Festival[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    async function cargar(): Promise<void> {
      try {
        setFestivales(await getFestivales(controller.signal));
      } catch (e) {
        if (!controller.signal.aborted) setError(mensajeDeError(e));
      } finally {
        if (!controller.signal.aborted) setCargando(false);
      }
    }
    cargar();
    return () => controller.abort();
  }, []);

  const proximos = festivales.filter((f) => !f.terminado);
  const celebrados = festivales.filter((f) => f.terminado);

  return (
    <>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
        <h1 className="titular text-5xl">Festivales</h1>
        {usuario && (
          <Link
            to="/festivales/nuevo"
            className="rounded-sm bg-acento px-4 py-2 font-semibold text-white hover:brightness-90"
          >
            Crear un festival
          </Link>
        )}
      </div>
      {usuario && <TusFestivales participaciones={usuario.participaciones} />}

      <h2 className="titular text-3xl">Próximos</h2>
      <MensajeError texto={error} />
      {cargando && <p className="mt-3">Cargando festivales...</p>}
      {!cargando && !error && proximos.length === 0 && (
        <p className="mt-3 text-slate-700">No hay ningún festival próximo.</p>
      )}
      <ul className="mt-4 space-y-5">
        {proximos.map((f) => (
          <li key={f.id} className="group">
            <PosterFestival
              festival={f}
              titulo={
                <h3 className="titular text-5xl sm:text-6xl">
                  <Link
                    to={`/festivales/${f.id}`}
                    className="enlace-tarjeta group-hover:underline"
                  >
                    {f.nombre}
                  </Link>
                </h3>
              }
              accion={
                usuario && (
                  <BotonFavorito
                    tipo="festival"
                    id={f.id}
                    nombre={f.nombre}
                    favorito={f.favorito}
                  />
                )
              }
            >
              {f.descripcion && <p className="mt-3 line-clamp-3">{f.descripcion}</p>}
            </PosterFestival>
          </li>
        ))}
      </ul>

      {celebrados.length > 0 && (
        <section className="mt-12">
          <h2 className="titular text-3xl">Ya celebrados</h2>
          <ul className="mt-4 divide-y divide-slate-200 bg-white">
            {celebrados.map((f) => (
              <FilaFestival key={f.id} festival={f} haySesion={usuario !== null} />
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

export default InicioPage;
