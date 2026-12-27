import { useEffect, useState } from "react";
import { Link } from "react-router";
import BotonFavorito from "../components/BotonFavorito";
import MensajeError from "../components/MensajeError";
import TusFestivales from "../components/TusFestivales";
import { mensajeDeError } from "../services/api";
import { getFestivales } from "../services/festivalesApi";
import type { Festival } from "../types/Festival";
import type { Usuario } from "../types/Usuario";
import { formatearFechas } from "../utils/fechas";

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

  return (
    <>
      <h1 className="mb-8 text-3xl font-bold">Festivales</h1>
      {usuario && <TusFestivales participaciones={usuario.participaciones} />}
      <h2 className="text-xl font-semibold">Publicados</h2>
      <MensajeError texto={error} />
      {cargando && <p className="mt-3">Cargando festivales...</p>}
      {!cargando && !error && festivales.length === 0 && (
        <p className="mt-3 text-slate-700">Todavía no hay festivales publicados.</p>
      )}
      <ul className="mt-3 space-y-4">
        {festivales.map((f) => (
          <li key={f.id} className="rounded-md border border-slate-200 bg-white p-5">
            <div className="flex items-start justify-between gap-3">
              <h3 className="text-lg font-semibold">
                <Link to={`/festivales/${f.id}`} className="text-orange-800 underline">
                  {f.nombre}
                </Link>
              </h3>
              {usuario && (
                <BotonFavorito
                  tipo="festival"
                  id={f.id}
                  nombre={f.nombre}
                  favorito={f.favorito}
                />
              )}
            </div>
            <p className="text-slate-700">
              {formatearFechas(f.fecha_inicio, f.fecha_fin)}, {f.lugar}
            </p>
            <p className="text-slate-700">{f.tipo_musica}</p>
            {f.terminado && <p className="text-slate-700">Ya se ha celebrado</p>}
            {f.descripcion && <p className="mt-2">{f.descripcion}</p>}
          </li>
        ))}
      </ul>
    </>
  );
}

export default InicioPage;
