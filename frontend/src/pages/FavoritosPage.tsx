import { useEffect, useState } from "react";
import { Link } from "react-router";
import BotonFavorito from "../components/BotonFavorito";
import MensajeError from "../components/MensajeError";
import { mensajeDeError } from "../services/api";
import { getFavoritos } from "../services/favoritosApi";
import type { Favoritos } from "../types/Favoritos";
import { formatearFechas, formatearMomento } from "../utils/fechas";

// Los festivales y los artistas que ha marcado quien ha iniciado sesión
function FavoritosPage() {
  const [favoritos, setFavoritos] = useState<Favoritos | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    async function cargar(): Promise<void> {
      try {
        setFavoritos(await getFavoritos(controller.signal));
      } catch (e) {
        if (!controller.signal.aborted) setError(mensajeDeError(e));
      }
    }
    cargar();
    return () => controller.abort();
  }, []);

  if (!favoritos) {
    return error ? <MensajeError texto={error} /> : <p>Cargando tus favoritos...</p>;
  }

  // Al quitar uno desaparece de su lista
  function quitar(lista: keyof Favoritos, id: number): void {
    setFavoritos(
      (anteriores) =>
        anteriores && {
          ...anteriores,
          [lista]: anteriores[lista].filter((f) => f.id !== id),
        },
    );
  }

  const { festivales, artistas } = favoritos;
  const tarjeta =
    "flex flex-wrap items-start justify-between gap-3 rounded-md border border-slate-200 bg-white p-4";

  return (
    <>
      <h1 className="text-3xl font-bold">Favoritos</h1>
      <section className="mt-8">
        <h2 className="text-xl font-semibold">Festivales</h2>
        {festivales.length === 0 && (
          <p className="mt-2 text-slate-700">
            Todavía no has marcado ninguno.{" "}
            <Link to="/" className="text-orange-800 underline">
              Ver los festivales
            </Link>
          </p>
        )}
        <ul className="mt-3 space-y-3">
          {festivales.map((f) => (
            <li key={f.id} className={tarjeta}>
              <div>
                <h3 className="font-semibold">
                  <Link to={`/festivales/${f.id}`} className="text-orange-800 underline">
                    {f.nombre}
                  </Link>
                </h3>
                <p className="text-slate-700">
                  {formatearFechas(f.fecha_inicio, f.fecha_fin)}, {f.lugar}
                </p>
                {f.terminado && <p className="text-slate-700">Ya se ha celebrado</p>}
              </div>
              <BotonFavorito
                tipo="festival"
                id={f.id}
                nombre={f.nombre}
                favorito
                onCambio={() => quitar("festivales", f.id)}
              />
            </li>
          ))}
        </ul>
      </section>
      <section className="mt-10">
        <h2 className="text-xl font-semibold">Artistas</h2>
        {artistas.length === 0 && (
          <p className="mt-2 text-slate-700">
            Todavía no has marcado ninguno. Están en la página de cada festival.
          </p>
        )}
        <ul className="mt-3 space-y-3">
          {artistas.map((a) => (
            <li key={a.id} className={tarjeta}>
              <div>
                <h3 className="font-semibold">{a.nombre}</h3>
                <p className="text-slate-700">
                  {a.generos.map((g) => g.nombre).join(", ")}
                </p>
                {a.proximas.length === 0 && (
                  <p className="mt-2">No tiene próximas actuaciones.</p>
                )}
                <ul className="mt-2 space-y-1">
                  {a.proximas.map((p) => (
                    <li key={p.id}>
                      {formatearMomento(p)}, en{" "}
                      <Link
                        to={`/festivales/${p.festival_id}`}
                        className="text-orange-800 underline"
                      >
                        {p.festival}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              <BotonFavorito
                tipo="artista"
                id={a.id}
                nombre={a.nombre}
                favorito
                onCambio={() => quitar("artistas", a.id)}
              />
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

export default FavoritosPage;
