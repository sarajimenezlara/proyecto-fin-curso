import { useEffect, useState } from "react";
import ArtistaForm from "../components/ArtistaForm";
import Boton from "../components/Boton";
import BotonFavorito from "../components/BotonFavorito";
import MensajeError from "../components/MensajeError";
import { useRecordado } from "../hooks/useRecordado";
import { mensajeDeError } from "../services/api";
import { getArtistas, getGeneros, guardarArtista } from "../services/artistasApi";
import type { Artista, DatosArtista, Genero } from "../types/Artista";

// Catálogo de artistas para quien organiza festivales
function ArtistasPage() {
  const [artistas, setArtistas] = useState<Artista[]>([]);
  const [generos, setGeneros] = useState<Genero[]>([]);
  const [busqueda, setBusqueda] = useRecordado("busqueda", "");
  const [editando, setEditando] = useRecordado<number | "nuevo" | null>(
    "artista-abierto",
    null,
  );
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    async function cargar(): Promise<void> {
      try {
        const [listaArtistas, listaGeneros] = await Promise.all([
          getArtistas(controller.signal),
          getGeneros(controller.signal),
        ]);
        setArtistas(listaArtistas);
        setGeneros(listaGeneros);
      } catch (e) {
        if (!controller.signal.aborted) setError(mensajeDeError(e));
      } finally {
        if (!controller.signal.aborted) setCargando(false);
      }
    }
    cargar();
    return () => controller.abort();
  }, []);

  async function guardar(datos: DatosArtista, id?: number): Promise<void> {
    const guardado = await guardarArtista(datos, id);
    setArtistas((anteriores) =>
      [...anteriores.filter((a) => a.id !== guardado.id), guardado].toSorted(
        (a, b) => a.nombre.localeCompare(b.nombre),
      ),
    );
    setEditando(null);
  }

  // Busca por nombre o por género
  const texto = busqueda.trim().toLowerCase();
  const encontrados = artistas.filter(
    (a) =>
      a.nombre.toLowerCase().includes(texto) ||
      a.generos.some((g) => g.nombre.toLowerCase().includes(texto)),
  );

  if (cargando) return <p>Cargando artistas...</p>;
  if (error) return <MensajeError texto={error} />;

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="titular text-5xl">Artistas</h1>
        {editando !== "nuevo" && (
          <Boton onClick={() => setEditando("nuevo")}>Añadir un artista</Boton>
        )}
      </div>
      {editando === "nuevo" && (
        <section className="mt-6 bg-white p-5">
          <h2 className="mb-4 titular text-3xl">Artista nuevo</h2>
          <ArtistaForm
            generos={generos}
            onGuardar={(datos) => guardar(datos)}
            onCancelar={() => setEditando(null)}
          />
        </section>
      )}
      <label htmlFor="buscar" className="mt-6 block font-medium">
        Buscar por nombre o género
      </label>
      <input
        id="buscar"
        type="search"
        value={busqueda}
        onChange={(e) => setBusqueda(e.target.value)}
        className="mt-1 w-full max-w-sm rounded-sm border border-slate-500 bg-white px-3 py-2"
      />
      {encontrados.length === 0 && (
        <p className="mt-4 text-slate-700">No hay artistas con esa búsqueda.</p>
      )}
      <ul className="mt-5 divide-y divide-slate-200 bg-white">
        {encontrados.map((a) => (
          <li key={a.id} className="p-5">
            {editando === a.id ? (
              <ArtistaForm
                artista={a}
                generos={generos}
                onGuardar={(datos) => guardar(datos, a.id)}
                onCancelar={() => setEditando(null)}
              />
            ) : (
              <>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="titular text-2xl">{a.nombre}</h2>
                    <p className="text-slate-700">
                      {a.generos.map((g) => g.nombre).join(", ") || "Sin géneros"}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-2">
                    <BotonFavorito
                      tipo="artista"
                      id={a.id}
                      nombre={a.nombre}
                      favorito={a.favorito}
                    />
                    {a.puede_editar ? (
                      <Boton
                        estilo="secundario"
                        pequeno
                        onClick={() => setEditando(a.id)}
                        aria-label={`Cambiar a ${a.nombre}`}
                      >
                        Cambiar
                      </Boton>
                    ) : (
                      <p className="max-w-32 text-right text-sm text-slate-600">
                        {a.tiene_cuenta
                          ? "Gestiona su propia ficha"
                          : "Ficha de otro organizador"}
                      </p>
                    )}
                  </div>
                </div>
                {a.descripcion && <p className="mt-2 max-w-2xl">{a.descripcion}</p>}
                <p className="mt-2 text-slate-700">
                  Montaje: {a.minutos_montaje} min
                  {a.necesidades_tecnicas && `. Necesita: ${a.necesidades_tecnicas}`}
                </p>
              </>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}

export default ArtistasPage;
