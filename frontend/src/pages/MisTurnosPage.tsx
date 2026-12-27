import { useEffect, useState } from "react";
import { Link } from "react-router";
import MensajeError from "../components/MensajeError";
import { mensajeDeError } from "../services/api";
import { getMisTurnos } from "../services/personalApi";
import type { Turno } from "../types/Turno";
import { formatearDiaLargo, formatearHoras } from "../utils/fechas";

// Cuándo y dónde trabaja quien ha iniciado sesión, en todos sus festivales
function MisTurnosPage() {
  const [turnos, setTurnos] = useState<Turno[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    async function cargar(): Promise<void> {
      try {
        setTurnos(await getMisTurnos(controller.signal));
      } catch (e) {
        if (!controller.signal.aborted) setError(mensajeDeError(e));
      }
    }
    cargar();
    return () => controller.abort();
  }, []);

  function pintarTurno(t: Turno) {
    return (
      <li key={t.id} className="rounded-md border border-slate-200 bg-white p-4">
        <p className="font-semibold">
          {formatearDiaLargo(t.fecha)}, {formatearHoras(t.hora_inicio, t.hora_fin)}
        </p>
        <p>
          {t.zona}, en{" "}
          <Link
            to={`/festivales/${t.festival_id}`}
            className="text-orange-800 underline"
          >
            {t.festival}
          </Link>
        </p>
      </li>
    );
  }

  if (error) return <MensajeError texto={error} />;
  if (!turnos) return <p>Cargando tus turnos...</p>;

  const proximos = turnos.filter((t) => !t.terminado);
  const terminados = turnos.filter((t) => t.terminado);

  return (
    <>
      <h1 className="text-3xl font-bold">Mis turnos</h1>
      {proximos.length === 0 && (
        <p className="mt-3 text-slate-700">No tienes ningún turno pendiente.</p>
      )}
      <ul className="mt-6 space-y-3">{proximos.map(pintarTurno)}</ul>
      {terminados.length > 0 && (
        <details className="mt-6">
          <summary className="cursor-pointer text-orange-800 underline">
            Ver los que ya han pasado ({terminados.length})
          </summary>
          <ul className="mt-3 space-y-3">{terminados.map(pintarTurno)}</ul>
        </details>
      )}
    </>
  );
}

export default MisTurnosPage;
