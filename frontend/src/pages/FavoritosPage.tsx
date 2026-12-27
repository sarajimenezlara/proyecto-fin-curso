import { useEffect, useState } from "react";
import { Link } from "react-router";
import BotonFavorito from "../components/BotonFavorito";
import FilaFestival from "../components/FilaFestival";
import MensajeError from "../components/MensajeError";
import { mensajeDeError } from "../services/api";
import { getFavoritos } from "../services/favoritosApi";
import type { Favoritos } from "../types/Favoritos";
import { formatearMomento } from "../utils/fechas";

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
  const lista = "mt-4 divide-y divide-slate-200 bg-white";

  return (
    <>
      <h1 className="titular text-5xl">Favoritos</h1>
      <section className="mt-8">
        <h2 className="titular text-3xl">Festivales</h2>
        {festivales.length === 0 && (
          <p className="mt-2 text-slate-700">
            Todavía no has marcado ninguno.{" "}
            <Link to="/" className="enlace">
              Ver los festivales
            </Link>
          </p>
        )}
        <ul className={lista}>
          {festivales.map((f) => (
            <FilaFestival
              key={f.id}
              festival={f}
              haySesion
              onFavorito={() => quitar("festivales", f.id)}
            />
          ))}
        </ul>
      </section>
      <section className="mt-10">
        <h2 className="titular text-3xl">Artistas</h2>
        {artistas.length === 0 && (
          <p className="mt-2 text-slate-700">
            Todavía no has marcado ninguno. Están en la página de cada festival.
          </p>
        )}
        <ul className={lista}>
          {artistas.map((a) => (
            <li key={a.id} className="p-4">
              <div className="flex items-start justify-between gap-3">
                <h3 className="titular text-2xl">{a.nombre}</h3>
                <BotonFavorito
                  tipo="artista"
                  id={a.id}
                  nombre={a.nombre}
                  favorito
                  onCambio={() => quitar("artistas", a.id)}
                />
              </div>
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
                    <Link to={`/festivales/${p.festival_id}`} className="enlace">
                      {p.festival}
                    </Link>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

export default FavoritosPage;
