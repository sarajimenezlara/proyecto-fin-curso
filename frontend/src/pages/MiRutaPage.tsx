import { useEffect, useState } from "react";
import { Link } from "react-router";
import Boton from "../components/Boton";
import MensajeError from "../components/MensajeError";
import MontarRuta from "../components/MontarRuta";
import { mensajeDeError } from "../services/api";
import { getMiRuta, quitarDeRuta } from "../services/rutaApi";
import type { ActuacionDeRuta } from "../types/Horario";
import { formatearMomento } from "../utils/fechas";

// Las actuaciones que quiere ver quien ha iniciado sesión, por orden de hora
function MiRutaPage() {
  const [ruta, setRuta] = useState<ActuacionDeRuta[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    async function cargar(): Promise<void> {
      try {
        setRuta(await getMiRuta(controller.signal));
      } catch (e) {
        if (!controller.signal.aborted) setError(mensajeDeError(e));
      }
    }
    cargar();
    return () => controller.abort();
  }, []);

  async function recargar(): Promise<void> {
    setRuta(await getMiRuta());
  }

  async function quitar(id: number): Promise<void> {
    setError("");
    try {
      await quitarDeRuta(id);
      // Se vuelve a pedir porque quizá otra ya no coincide con ninguna
      await recargar();
    } catch (e) {
      setError(mensajeDeError(e));
    }
  }

  function pintarActuacion(a: ActuacionDeRuta) {
    return (
      <li
        key={a.id}
        className="flex items-start justify-between gap-3 rounded-md border border-slate-200 bg-white p-4"
      >
        <div className="max-w-lg">
          <p className="font-semibold">{a.artista}</p>
          <p>{formatearMomento(a)}</p>
          <p className="text-slate-700">
            {a.escenario}, en{" "}
            <Link
              to={`/festivales/${a.festival_id}`}
              className="text-orange-800 underline"
            >
              {a.festival}
            </Link>
          </p>
          {a.coincide_con.length > 0 && (
            <p className="mt-2 text-red-800">
              Coincide con {a.coincide_con.join(" y con ")}
            </p>
          )}
        </div>
        <Boton
          estilo="secundario"
          pequeno
          onClick={() => quitar(a.id)}
          aria-label={`Quitar de mi ruta: ${a.artista}`}
        >
          Quitar de mi ruta
        </Boton>
      </li>
    );
  }

  if (!ruta) {
    return error ? <MensajeError texto={error} /> : <p>Cargando tu ruta...</p>;
  }

  const proximas = ruta.filter((a) => !a.terminada);
  const terminadas = ruta.filter((a) => a.terminada);

  return (
    <>
      <h1 className="text-3xl font-bold">Mi ruta</h1>
      <MensajeError texto={error} />
      {proximas.length === 0 && (
        <p className="mt-3 text-slate-700">
          No tienes ninguna actuación pendiente. Abre un{" "}
          <Link to="/" className="text-orange-800 underline">
            festival
          </Link>{" "}
          y añade a tu ruta las que quieras ver.
        </p>
      )}
      <ul className="mt-6 space-y-3">{proximas.map(pintarActuacion)}</ul>
      <MontarRuta onGuardada={recargar} />
      {terminadas.length > 0 && (
        <details className="mt-6">
          <summary className="cursor-pointer text-orange-800 underline">
            Ver las que ya han pasado ({terminadas.length})
          </summary>
          <ul className="mt-3 space-y-3">{terminadas.map(pintarActuacion)}</ul>
        </details>
      )}
    </>
  );
}

export default MiRutaPage;
